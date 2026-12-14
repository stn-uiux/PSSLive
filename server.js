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

function normalizeIp(raw) {
  let ip = String(raw || '').trim();
  if (ip.includes(',')) ip = ip.split(',')[0].trim();
  if (ip.startsWith('::ffff:')) ip = ip.slice(7);
  if (ip === '::1') ip = '127.0.0.1';
  return ip || 'unknown';
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  return normalizeIp(xff || (req.socket && req.socket.remoteAddress) || '');
}

function hashIp(ip) {
  return crypto.createHash('sha256').update(ip + '|' + store.salt).digest('hex');
}

function publicSummary(ipHash) {
  const total = ALLOWED_TYPES.reduce((sum, id) => sum + (store.counts[id] || 0), 0);
  const votedType = store.votedByHash[ipHash] || null;
  return {
    mode: 'server-ip',
    counts: { ...store.counts },
    total,
    hasVoted: Boolean(votedType),
    votedType,
    updatedAt: store.updatedAt
  };
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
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
    const ipHash = hashIp(getClientIp(req));
    return sendJson(res, 200, publicSummary(ipHash));
  }

  if (pathname === '/api/votes' && req.method === 'POST') {
    const ipHash = hashIp(getClientIp(req));
    try {
      const body = await readJsonBody(req);
      const typeId = String(body.typeId || '').trim();
      if (!ALLOWED_TYPES.includes(typeId)) {
        return sendJson(res, 400, { error: '유효하지 않은 시안 ID입니다.' });
      }
      if (store.votedByHash[ipHash]) {
        return sendJson(res, 409, {
          error: '이미 이 IP에서 투표를 완료하셨습니다. (IP당 1회 제한)',
          ...publicSummary(ipHash)
        });
      }
      store.counts[typeId] = (store.counts[typeId] || 0) + 1;
      store.votedByHash[ipHash] = typeId;
      saveStore(store);
      return sendJson(res, 200, {
        ok: true,
        message: '익명 투표가 정상 반영되었습니다.',
        ...publicSummary(ipHash)
      });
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
