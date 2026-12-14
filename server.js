/**
 * PSS Live Showcase & Anonymous 1-Vote-Per-IP Server (Zero npm dependencies)
 *
 * Usage:
 *   node server.js               (defaults to port 5500, binds 0.0.0.0 for LAN team voting)
 *   PORT=8080 node server.js     (custom port)
 *
 * Privacy & Fairness:
 *   - Client IP is hashed with a local random salt (SHA-256) before storage in votes.json.
 *   - Raw IP addresses are NEVER written to disk or returned by any endpoint.
 *   - Strictly enforces 1 anonymous vote per IP across the entire network.
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 5500;
const HOST = process.env.HOST || '0.0.0.0';
const VOTES_FILE = path.join(ROOT, 'votes.json');
const ALLOWED_TYPES = ['type2', 'type4', 'type5', 'type6', 'type7', 'type8'];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8',
  '.woff2': 'font/woff2'
};

function createEmptyStore() {
  const counts = {};
  for (const id of ALLOWED_TYPES) counts[id] = 0;
  return {
    salt: crypto.randomBytes(24).toString('hex'),
    counts,
    votedByHash: {}, // sha256(ip|salt) -> typeId (no raw IP stored)
    updatedAt: new Date().toISOString()
  };
}

function loadStore() {
  try {
    if (fs.existsSync(VOTES_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(VOTES_FILE, 'utf8'));
      const base = createEmptyStore();
      if (parsed && typeof parsed === 'object') {
        base.salt = typeof parsed.salt === 'string' && parsed.salt.length >= 16 ? parsed.salt : base.salt;
        if (parsed.counts && typeof parsed.counts === 'object') {
          for (const id of ALLOWED_TYPES) {
            base.counts[id] = Math.max(0, Number(parsed.counts[id]) || 0);
          }
        }
        if (parsed.votedByHash && typeof parsed.votedByHash === 'object') {
          base.votedByHash = parsed.votedByHash;
        }
        if (parsed.updatedAt) base.updatedAt = parsed.updatedAt;
      }
      return base;
    }
  } catch (err) {
    console.warn('[votes] Failed to load votes.json, starting fresh:', err.message);
  }
  const fresh = createEmptyStore();
  saveStore(fresh);
  return fresh;
}

function saveStore(store) {
  store.updatedAt = new Date().toISOString();
  const tmp = VOTES_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmp, VOTES_FILE);
}

let store = loadStore();

const COOKIE_NAME = 'pss_vid';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;
const TOKEN_RE = /^[a-zA-Z0-9_-]{16,80}$/;

function parseCookies(header) {
  const out = Object.create(null);
  const raw = String(header || '');
  if (!raw) return out;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function sanitizeToken(val) {
  const s = String(val || '').trim();
  return TOKEN_RE.test(s) ? s : '';
}

function hashVoter(id) {
  return crypto.createHash('sha256').update(id + '|' + store.salt).digest('hex');
}

function extractVoterContext(req, bodyToken) {
  const cookies = parseCookies(req.headers.cookie);
  let cookieId = sanitizeToken(cookies[COOKIE_NAME]);
  const clientToken = sanitizeToken(bodyToken || req.headers['x-voter-token']);
  const issuedNewCookie = !cookieId;
  if (!cookieId) {
    cookieId = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex');
  }
  const hashes = [hashVoter('c:' + cookieId)];
  if (clientToken) {
    const ch = hashVoter('b:' + clientToken);
    if (!hashes.includes(ch)) hashes.push(ch);
  }
  return { cookieId, issuedNewCookie, hashes };
}

function publicSummary(hashes) {
  const total = ALLOWED_TYPES.reduce((sum, id) => sum + (store.counts[id] || 0), 0);
  const votedType = hashes.map((h) => store.votedByHash[h]).find(Boolean) || null;
  return {
    mode: 'server-anon',
    storage: 'file',
    counts: { ...store.counts },
    total,
    hasVoted: Boolean(votedType),
    votedType,
    updatedAt: store.updatedAt
  };
}

function sendJson(res, status, data, extraHeaders) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(extraHeaders || {})
  });
  res.end(body);
}

function readJsonBody(req) {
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
      try {
        resolve(buf ? JSON.parse(buf) : {});
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res, urlPath) {
  let rel = decodeURIComponent(urlPath || '/');
  if (rel === '/') rel = '/showcase.html';
  const safePath = path.normalize(path.join(ROOT, rel));
  if (!safePath.startsWith(ROOT)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  let target = safePath;
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, 'index.html');
  }
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  // Never expose votes.json or server.js directly over static HTTP
  const baseName = path.basename(target).toLowerCase();
  if (baseName === 'votes.json' || baseName === 'server.js') {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const ext = path.extname(target).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-cache'
  });
  fs.createReadStream(target).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || '/', 'http://localhost');
  const pathname = parsedUrl.pathname;

  if (pathname === '/api/votes' && req.method === 'GET') {
    const ctx = extractVoterContext(req, '');
    const hdrs = ctx.issuedNewCookie
      ? { 'Set-Cookie': `${COOKIE_NAME}=${encodeURIComponent(ctx.cookieId)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; HttpOnly; SameSite=Lax` }
      : {};
    return sendJson(res, 200, publicSummary(ctx.hashes), hdrs);
  }

  if (pathname === '/api/votes' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const typeId = String(body.typeId || '').trim();
      if (!ALLOWED_TYPES.includes(typeId)) {
        return sendJson(res, 400, { error: '유효하지 않은 시안 ID입니다.' });
      }
      const ctx = extractVoterContext(req, body.voterToken);
      const cookieHdr = {
        'Set-Cookie': `${COOKIE_NAME}=${encodeURIComponent(ctx.cookieId)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; HttpOnly; SameSite=Lax`
      };
      const existing = ctx.hashes.map((h) => store.votedByHash[h]).find(Boolean) || null;
      if (existing) {
        for (const h of ctx.hashes) store.votedByHash[h] = existing;
        saveStore(store);
        return sendJson(res, 409, {
          error: '이미 투표를 완료하셨습니다. (1인 1표 제한)',
          ...publicSummary(ctx.hashes)
        }, cookieHdr);
      }
      store.counts[typeId] = (store.counts[typeId] || 0) + 1;
      for (const h of ctx.hashes) store.votedByHash[h] = typeId;
      saveStore(store);
      return sendJson(res, 200, {
        ok: true,
        message: '익명 투표가 정상 반영되었습니다.',
        ...publicSummary(ctx.hashes)
      }, cookieHdr);
    } catch (err) {
      return sendJson(res, 400, { error: err.message || '요청 처리 오류' });
    }
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return serveStatic(req, res, pathname);
  }

  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Method Not Allowed');
});

function getLanIps() {
  const nets = os.networkInterfaces();
  const out = [];
  for (const name of Object.keys(nets)) {
    for (const ni of nets[name] || []) {
      if (ni.family === 'IPv4' && !ni.internal) out.push(ni.address);
    }
  }
  return out;
}

server.listen(PORT, HOST, () => {
  console.log('\n============================================================');
  console.log('  PSS Live Showcase & IP 익명 투표 서버 실행 중');
  console.log('============================================================');
  console.log(`  Local : http://127.0.0.1:${PORT}/showcase.html`);
  for (const ip of getLanIps()) {
    console.log(`  LAN   : http://${ip}:${PORT}/showcase.html`);
  }
  console.log('  API   : GET / POST /api/votes (SHA-256 IP 해시 1인 1표)');
  console.log('============================================================\n');
});
