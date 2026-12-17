/**
 * Vercel Serverless Function — Anonymous 1-Vote-Per-Browser API (/api/votes)
 * Office-NAT friendly: multiple colleagues sharing the same corporate public IP
 * can each cast 1 anonymous vote independently.
 * Zero npm dependencies (uses Node.js built-in fetch + crypto).
 *
 * Persistent Storage (Recommended on Vercel for 1-week+ voting):
 *   Connect Upstash Redis from Vercel Dashboard -> Storage -> Create Database -> Upstash Redis.
 *   Automatically detects either:
 *     - UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 *     - KV_REST_API_URL + KV_REST_API_TOKEN
 *   Optional:
 *     - VOTE_SALT (random secret string for SHA-256 voter-ID hashing)
 *
 * Privacy & Fairness:
 *   - Uses a dual anonymous lock: server-issued HttpOnly cookie (pss_vid, 30 days)
 *     + browser localStorage token (X-Voter-Token).
 *   - Only SHA-256(token|salt) hashes are stored — no personal info or raw IP is recorded.
 *   - Atomic Redis HSETNX prevents double counting on rapid double-clicks.
 */
'use strict';

const crypto = require('crypto');

const ALLOWED_TYPES = ['type2', 'type4', 'type5', 'type6', 'type7', 'type8'];
const VOTING_CLOSED = true;
const FINAL_COUNTS = {
  type2: 0,
  type4: 3, // 4 - 1 (사용자 실수 표 제외)
  type5: 2,
  type6: 3,
  type7: 1,
  type8: 1
};
const CLOSED_AT = '2026-12-17T00:46:00.000Z';
const REDIS_COUNTS_KEY = 'pss_live:votes:counts:v1';
const REDIS_VOTERS_KEY = 'pss_live:votes:voters:v1';
const COOKIE_NAME = 'pss_vid';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const TOKEN_RE = /^[a-zA-Z0-9_-]{16,80}$/;

// Warm-instance fallback when Redis env vars are not yet connected on Vercel
const memStore = {
  counts: Object.fromEntries(ALLOWED_TYPES.map((id) => [id, 0])),
  votedByHash: Object.create(null),
  updatedAt: new Date().toISOString()
};

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  if (url && token) {
    return { url: url.replace(/\/+$/, ''), token };
  }
  return null;
}

function parseCookies(header) {
  const out = Object.create(null);
  const raw = String(header || '');
  if (!raw) return out;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) {
      try { out[k] = decodeURIComponent(v); }
      catch (_) { out[k] = v; }
    }
  }
  return out;
}

function sanitizeToken(val) {
  const s = String(val || '').trim();
  return TOKEN_RE.test(s) ? s : '';
}

function newVoterId() {
  return typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : crypto.randomBytes(16).toString('hex');
}

function hashVoter(id) {
  const salt = process.env.VOTE_SALT || 'pss-live-showcase-anon-salt-v1';
  return crypto.createHash('sha256').update(id + '|' + salt).digest('hex');
}

function isHttpsReq(req) {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  return proto === 'https' || Boolean(process.env.VERCEL);
}

function setVoterCookie(req, res, voterId) {
  const parts = [
    COOKIE_NAME + '=' + encodeURIComponent(voterId),
    'Path=/',
    'Max-Age=' + COOKIE_MAX_AGE,
    'HttpOnly',
    'SameSite=Lax'
  ];
  if (isHttpsReq(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

async function redisPipeline(cfg, commands) {
  const res = await fetch(cfg.url + '/pipeline', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + cfg.token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(commands)
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error('Redis REST HTTP ' + res.status + ': ' + txt.slice(0, 120));
  }
  return res.json();
}

function parseHgetAll(raw) {
  const counts = Object.fromEntries(ALLOWED_TYPES.map((id) => [id, 0]));
  if (Array.isArray(raw)) {
    for (let i = 0; i < raw.length - 1; i += 2) {
      const k = String(raw[i]);
      if (ALLOWED_TYPES.includes(k)) counts[k] = Math.max(0, Number(raw[i + 1]) || 0);
    }
  } else if (raw && typeof raw === 'object') {
    for (const k of ALLOWED_TYPES) {
      counts[k] = Math.max(0, Number(raw[k]) || 0);
    }
  }
  return counts;
}

function buildSummary(counts, votedType, storage) {
  const total = ALLOWED_TYPES.reduce((sum, id) => sum + (counts[id] || 0), 0);
  return {
    mode: 'vercel-anon',
    storage,
    counts,
    total,
    hasVoted: Boolean(votedType),
    votedType: votedType || null,
    updatedAt: new Date().toISOString()
  };
}

function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  if (typeof req.body === 'string') {
    try { return Promise.resolve(JSON.parse(req.body)); }
    catch (_) { return Promise.reject(new Error('Invalid JSON')); }
  }
  return new Promise((resolve, reject) => {
    let buf = '';
    req.on('data', (chunk) => {
      buf += chunk;
      if (buf.length > 16 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try { resolve(buf ? JSON.parse(buf) : {}); }
      catch (_) { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.end(JSON.stringify(data));
}

function extractVoterContext(req, bodyToken) {
  const cookies = parseCookies(req.headers.cookie);
  let cookieId = sanitizeToken(cookies[COOKIE_NAME]);
  const clientToken = sanitizeToken(bodyToken || req.headers['x-voter-token']);
  const issuedNewCookie = !cookieId;
  if (!cookieId) cookieId = newVoterId();

  const hashes = [hashVoter('c:' + cookieId)];
  if (clientToken) {
    const ch = hashVoter('b:' + clientToken);
    if (!hashes.includes(ch)) hashes.push(ch);
  }
  return { cookieId, issuedNewCookie, hashes };
}

function findVotedInArray(arr) {
  if (!Array.isArray(arr)) return null;
  for (const v of arr) {
    if (v && ALLOWED_TYPES.includes(String(v))) return String(v);
  }
  return null;
}

module.exports = async function handler(req, res) {
  const method = (req.method || 'GET').toUpperCase();

  if (VOTING_CLOSED) {
    const counts = { ...FINAL_COUNTS };
    const total = ALLOWED_TYPES.reduce((sum, id) => sum + (counts[id] || 0), 0);
    const closedPayload = {
      mode: 'vercel-anon',
      storage: 'closed',
      closed: true,
      counts,
      total,
      hasVoted: false,
      votedType: null,
      updatedAt: CLOSED_AT
    };
    if (method === 'GET') {
      return sendJson(res, 200, closedPayload);
    }
    if (method === 'POST') {
      return sendJson(res, 403, {
        error: '투표가 종료되었습니다. 최종 집계 결과를 확인해 주세요.',
        ...closedPayload
      });
    }
    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'Method Not Allowed' });
  }

  const redisCfg = getRedisConfig();

  try {
    if (method === 'GET') {
      const ctx = extractVoterContext(req, '');
      if (ctx.issuedNewCookie) setVoterCookie(req, res, ctx.cookieId);

      if (redisCfg) {
        const results = await redisPipeline(redisCfg, [
          ['HGETALL', REDIS_COUNTS_KEY],
          ['HMGET', REDIS_VOTERS_KEY, ...ctx.hashes]
        ]);
        const counts = parseHgetAll(results[0] && results[0].result);
        const votedArr = (results[1] && results[1].result) || [];
        const votedType = findVotedInArray(votedArr);
        // Auto-heal: if one identifier (e.g., localStorage/IndexedDB or Cookie) survived
        // while the other was newly issued after partial browser cleanup, mirror it in Redis!
        if (votedType && Array.isArray(votedArr) && votedArr.some((v) => !v)) {
          const healCmds = ctx.hashes
            .filter((_, i) => !votedArr[i])
            .map((h) => ['HSETNX', REDIS_VOTERS_KEY, h, votedType]);
          if (healCmds.length) {
            await redisPipeline(redisCfg, healCmds).catch(() => {});
          }
        }
        return sendJson(res, 200, buildSummary(counts, votedType, 'redis'));
      }

      const memVoted = ctx.hashes.map((h) => memStore.votedByHash[h]).find(Boolean) || null;
      return sendJson(res, 200, buildSummary({ ...memStore.counts }, memVoted, 'memory-temp'));
    }

    if (method === 'POST') {
      const body = await readJsonBody(req);
      const typeId = String(body.typeId || '').trim();
      if (!ALLOWED_TYPES.includes(typeId)) {
        return sendJson(res, 400, { error: '유효하지 않은 시안 ID입니다.' });
      }

      const ctx = extractVoterContext(req, body.voterToken);
      setVoterCookie(req, res, ctx.cookieId);
      const primaryHash = ctx.hashes[0];
      const secondaryHash = ctx.hashes[1] || null;

      if (redisCfg) {
        // Check if either cookie hash or browser token hash already voted
        const preCheck = await redisPipeline(redisCfg, [
          ['HMGET', REDIS_VOTERS_KEY, ...ctx.hashes],
          ['HGETALL', REDIS_COUNTS_KEY]
        ]);
        const existingVoted = findVotedInArray(preCheck[0] && preCheck[0].result);
        if (existingVoted) {
          // Sync both hashes so clearing one alone doesn't reset state
          const syncCmds = ctx.hashes.map((h) => ['HSETNX', REDIS_VOTERS_KEY, h, existingVoted]);
          await redisPipeline(redisCfg, syncCmds).catch(() => {});
          const counts = parseHgetAll(preCheck[1] && preCheck[1].result);
          return sendJson(res, 409, {
            error: '이미 투표를 완료하셨습니다. (1인 1표 제한)',
            ...buildSummary(counts, existingVoted, 'redis')
          });
        }

        // Atomic HSETNX on primary hash prevents concurrent double-click race conditions
        const lockRes = await redisPipeline(redisCfg, [
          ['HSETNX', REDIS_VOTERS_KEY, primaryHash, typeId]
        ]);
        const inserted = Number(lockRes[0] && lockRes[0].result) === 1;
        if (!inserted) {
          const cur = await redisPipeline(redisCfg, [
            ['HGETALL', REDIS_COUNTS_KEY],
            ['HGET', REDIS_VOTERS_KEY, primaryHash]
          ]);
          const counts = parseHgetAll(cur[0] && cur[0].result);
          const votedType = (cur[1] && cur[1].result) || null;
          return sendJson(res, 409, {
            error: '이미 투표를 완료하셨습니다. (1인 1표 제한)',
            ...buildSummary(counts, votedType, 'redis')
          });
        }

        const commitCmds = [['HINCRBY', REDIS_COUNTS_KEY, typeId, 1]];
        if (secondaryHash) commitCmds.push(['HSET', REDIS_VOTERS_KEY, secondaryHash, typeId]);
        commitCmds.push(['HGETALL', REDIS_COUNTS_KEY]);

        const incRes = await redisPipeline(redisCfg, commitCmds);
        const counts = parseHgetAll(incRes[incRes.length - 1] && incRes[incRes.length - 1].result);
        return sendJson(res, 200, {
          ok: true,
          message: '익명 투표가 정상 반영되었습니다.',
          ...buildSummary(counts, typeId, 'redis')
        });
      }

      // Ephemeral memory fallback (when Redis is not yet connected)
      const memExisting = ctx.hashes.map((h) => memStore.votedByHash[h]).find(Boolean) || null;
      if (memExisting) {
        for (const h of ctx.hashes) memStore.votedByHash[h] = memExisting;
        return sendJson(res, 409, {
          error: '이미 투표를 완료하셨습니다. (1인 1표 제한)',
          ...buildSummary({ ...memStore.counts }, memExisting, 'memory-temp')
        });
      }
      memStore.counts[typeId] = (memStore.counts[typeId] || 0) + 1;
      for (const h of ctx.hashes) memStore.votedByHash[h] = typeId;
      memStore.updatedAt = new Date().toISOString();
      return sendJson(res, 200, {
        ok: true,
        message: '익명 투표가 반영되었습니다. (Upstash Redis 연동 시 영구 저장)',
        ...buildSummary({ ...memStore.counts }, typeId, 'memory-temp')
      });
    }

    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'Method Not Allowed' });
  } catch (err) {
    console.error('[api/votes] error:', err);
    return sendJson(res, 500, { error: '투표 서버 처리 중 오류가 발생했습니다.' });
  }
};
