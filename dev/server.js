// Local test server: runs the real backend/Code.gs against an in-memory "Google Sheet"
// and serves the site with a dev sign-in.  Usage:  node dev/server.js . 8787
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ROOT = path.resolve(process.argv[2] || '.');
const PORT = Number(process.argv[3] || 8787);
const CLIENT_ID = 'test-client.apps.googleusercontent.com';

// ── Apps Script stubs ──
function makeSheet(name) {
  const rows = [];
  return {
    name, rows,
    getLastRow: () => rows.length,
    appendRow: (r) => rows.push(r.map((v) => (typeof v === 'string' && v[0] === "'" ? v.slice(1) : v))),
    setFrozenRows: () => {},
    deleteRow: (n) => rows.splice(n - 1, 1),
    getRange: (r, c, nr = 1, nc = 1) => ({
      getValues: () => rows.slice(r - 1, r - 1 + nr).map((row) => { const out = []; for (let j = 0; j < nc; j++) out.push(row[c - 1 + j] === undefined ? '' : row[c - 1 + j]); return out; }),
      setValues: (vals) => vals.forEach((v, i) => { const row = rows[r - 1 + i]; v.forEach((x, j) => { row[c - 1 + j] = typeof x === 'string' && x[0] === "'" ? x.slice(1) : x; }); }),
      setFontWeight: () => ({})
    })
  };
}
const sheets = {};
const ss = { getSheetByName: (n) => sheets[n] || null, insertSheet: (n) => (sheets[n] = makeSheet(n)) };
const cache = new Map();
const IST = 330 * 60000;
const ctx = {
  console,
  SpreadsheetApp: { getActive: () => ss },
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (s) => ({ content: s, setMimeType() { return this; } }) },
  UrlFetchApp: {
    fetch: (url) => {
      const tok = decodeURIComponent(url.split('id_token=')[1]);
      const m = tok.match(/^dev\.([^.]+)\.sig$/);
      if (!m) return { getResponseCode: () => 400, getContentText: () => '{}' };
      const p = JSON.parse(Buffer.from(m[1], 'base64').toString('utf8'));
      return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ aud: CLIENT_ID, email_verified: 'true', email: p.email, name: p.name, exp: String(p.exp) }) };
    }
  },
  CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  Utilities: {
    getUuid: () => crypto.randomUUID(),
    DigestAlgorithm: { SHA_256: 'sha256' },
    computeDigest: (alg, s) => Array.from(crypto.createHash('sha256').update(s).digest()),
    base64EncodeWebSafe: (b) => Buffer.from(b).toString('base64url'),
    formatDate: (d, tz, fmt) => { const s = new Date(d.getTime() + IST).toISOString(); return fmt.indexOf('HH') >= 0 ? s.slice(0, 16) : s.slice(0, 10); },
    parseDate: (s) => { const [d, t] = s.split(' '); return new Date(Date.parse(d + 'T' + t + ':00Z') - IST); }
  }
};
vm.createContext(ctx);
let code = fs.readFileSync(path.join(ROOT, 'backend/Code.gs'), 'utf8').replace("'PASTE_YOUR_CLIENT_ID.apps.googleusercontent.com'", JSON.stringify(CLIENT_ID));
vm.runInContext(code + '\n;globalThis.__api = { doPost, setup };', ctx);
ctx.__api.setup();
if (process.env.EVENT_CLOSE) { // make the seeded event close later today
  const ev = sheets.Events.rows[1]; ev[3] = process.env.EVENT_CLOSE; ev[4] = process.env.EVENT_START || ev[4];
}

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api') {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      const out = ctx.__api.doPost({ postData: { contents: body } });
      res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
      res.end(out.content);
    });
    return;
  }
  if (req.url === '/__dump') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(Object.fromEntries(Object.entries(sheets).map(([k, v]) => [k, v.rows])))); }
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  if (p === '/assets/config.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript' });
    return res.end("window.TREATS_CONFIG = { API_URL: '/api', GOOGLE_CLIENT_ID: 'x', DOMAIN: 'semtitans.com', DEV_LOGIN: true };");
  }
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log('test server on', PORT));
