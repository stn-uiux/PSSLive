/**
 * Vercel Serverless Function — Anonymous 1-Vote-Per-IP API (/api/votes)
 * Zero npm dependencies (uses Node.js built-in fetch + crypto).
 *
 * Persistent Storage (Recommended on Vercel):
 *   Connect Upstash Redis from Vercel Dashboard -> Storage -> Create Database -> Upstash Redis.
 *   Automatically detects either:
 *     - UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 *     - KV_REST_API_URL + KV_REST_API_TOKEN
 *   Optional:
 *     - VOTE_SALT (random secret string for SHA-256 IP hashing)
 *
 * Privacy:
 *   Raw client IP addresses are NEVER stored or returned; only SHA-256(ip|salt) is recorded.
 */
'use strict';

const crypto = require('crypto');

const ALLOWED_TYPES = ['type2', 'type4', 'type5', 'type6', 'type7', 'type8'];
const REDIS_COUNTS_KEY = 'pss_live:votes:counts:v1';
const REDIS_IPS_KEY = 'pss_live:votes:ips:v1';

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

function getClientIp(req) {
  const hdr =
    req.headers['x-forwarded-for'] ||
    req.headers['x-real-ip'] ||
    (req.socket && req.socket.remoteAddress) ||
    '';
  let ip = String(Array.isArray(hdr) ? hdr[0] : hdr).trim();
  if (ip.includes(',')) ip = ip.split(',')[0].trim();
  if (ip.startsWith('::ffff:')) ip = ip.slice(7);
  if (ip === '::1') ip = '127.0.0.1';
  return ip || 'unknown';
}

function hashIp(ip) {
  const salt = process.env.VOTE_SALT || 'pss-live-showcase-anon-salt-v1';
  return crypto.createHash('sha256').update(ip + '|' + salt).digest('hex');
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
    mode: 'vercel-ip',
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

module.exports = async function handler(req, res) {
  const method = (req.method || 'GET').toUpperCase();
  const ipHash = hashIp(getClientIp(req));
  const redisCfg = getRedisConfig();

  try {
    if (method === 'GET') {
      if (redisCfg) {
        const results = await redisPipeline(redisCfg, [
          ['HGETALL', REDIS_COUNTS_KEY],
          ['HGET', REDIS_IPS_KEY, ipHash]
        ]);
        const counts = parseHgetAll(results[0] && results[0].result);
        const votedType = (results[1] && results[1].result) || null;
        return sendJson(res, 200, buildSummary(counts, votedType, 'redis'));
      }
      return sendJson(res, 200, buildSummary({ ...memStore.counts }, memStore.votedByHash[ipHash] || null, 'memory-temp'));
    }

    if (method === 'POST') {
      const body = await readJsonBody(req);
      const typeId = String(body.typeId || '').trim();
      if (!ALLOWED_TYPES.includes(typeId)) {
        return sendJson(res, 400, { error: '유효하지 않은 시안 ID입니다.' });
      }

      if (redisCfg) {
        // Atomic HSETNX guarantees strict 1 vote per IP even under concurrent clicks
        const lockRes = await redisPipeline(redisCfg, [
          ['HSETNX', REDIS_IPS_KEY, ipHash, typeId]
        ]);
        const inserted = Number(lockRes[0] && lockRes[0].result) === 1;

        if (!inserted) {
          const cur = await redisPipeline(redisCfg, [
            ['HGETALL', REDIS_COUNTS_KEY],
            ['HGET', REDIS_IPS_KEY, ipHash]
          ]);
          const counts = parseHgetAll(cur[0] && cur[0].result);
          const votedType = (cur[1] && cur[1].result) || null;
          return sendJson(res, 409, {
            error: '이미 이 IP에서 투표를 완료하셨습니다. (IP당 1회 제한)',
            ...buildSummary(counts, votedType, 'redis')
          });
        }

        const incRes = await redisPipeline(redisCfg, [
          ['HINCRBY', REDIS_COUNTS_KEY, typeId, 1],
          ['HGETALL', REDIS_COUNTS_KEY]
        ]);
        const counts = parseHgetAll(incRes[1] && incRes[1].result);
        return sendJson(res, 200, {
          ok: true,
          message: '익명 투표가 정상 반영되었습니다.',
          ...buildSummary(counts, typeId, 'redis')
        });
      }

      // Ephemeral memory fallback (when Redis is not yet connected)
      if (memStore.votedByHash[ipHash]) {
        return sendJson(res, 409, {
          error: '이미 이 IP에서 투표를 완료하셨습니다. (IP당 1회 제한)',
          ...buildSummary({ ...memStore.counts }, memStore.votedByHash[ipHash], 'memory-temp')
        });
      }
      memStore.counts[typeId] = (memStore.counts[typeId] || 0) + 1;
      memStore.votedByHash[ipHash] = typeId;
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
