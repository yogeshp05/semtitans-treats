/**
 * Semtitans Treats – backend (Google Apps Script + Google Sheets)
 *
 * Deploy as a Web app:  Execute as "Me",  Who has access "Anyone".
 * Every request carries a Google sign-in token. The script checks that token
 * with Google, makes sure the email ends in @semtitans.com, and then applies
 * the role permissions below before reading or writing anything.
 *
 * First time: fill in CONFIG, then run setup() once from the editor.
 */

const CONFIG = {
  // From Google Cloud Console → APIs & Services → Credentials → OAuth client ID (Web application)
  GOOGLE_CLIENT_ID: 'PASTE_YOUR_CLIENT_ID.apps.googleusercontent.com',
  ALLOWED_DOMAIN: 'semtitans.com',
  // Fixed Super Admins. Nobody can be promoted to Super Admin from the app.
  SUPER_ADMINS: {
    'yogesh@semtitans.com': 'Yogesh Raghupati',
    'sanjay@semtitans.com': 'Sanjay Yadav',
    'kamini@semtitans.com': 'Kamini Sharma',
    'hr@semtitans.com': 'Lucky Bharti'
  },
  TIMEZONE: 'Asia/Kolkata'
};

const ROLES = ['Member', 'Host', 'Admin'];
const SUPER = 'Super Admin';
const SKIP = 'Skip';

// Permission defaults per role [Member, Host, Admin] and which cells can't be changed.
const PERMS = {
  guest:    { label: 'Add guests to an event', on: [1, 1, 1], lock: [0, 0, 0], group: 'Joining events' },
  board:    { label: 'See everyone’s picks on the party board', on: [1, 1, 1], lock: [0, 0, 0], group: 'Joining events' },
  create:   { label: 'Create new events', on: [0, 1, 1], lock: [0, 0, 0], group: 'Running events' },
  custom:   { label: 'Customize their own event’s dashboard', on: [0, 1, 1], lock: [0, 0, 0], group: 'Running events' },
  menu:     { label: 'Build and edit the food menu for their event', on: [0, 1, 1], lock: [0, 0, 0], group: 'Running events' },
  orders:   { label: 'Close orders, copy the order list, send reminders', on: [0, 1, 1], lock: [0, 0, 0], group: 'Running events' },
  others:   { label: 'Edit or delete other people’s events', on: [0, 0, 1], lock: [0, 0, 0], group: 'Running events' },
  pickfor:  { label: 'Pick for busy team members at their own parties', on: [0, 1, 1], lock: [1, 0, 0], group: 'Running events' },
  editpick: { label: 'Change anyone’s pick at any party', on: [0, 0, 0], lock: [0, 0, 0], group: 'Running events' },
  join:     { label: 'Add new joiners', on: [0, 0, 1], lock: [1, 0, 0], group: 'Managing people' },
  left:     { label: 'Mark people as left or restore them', on: [0, 0, 1], lock: [1, 0, 0], group: 'Managing people' },
  mkhost:   { label: 'Make someone a Host', on: [0, 0, 1], lock: [1, 1, 0], group: 'Managing people' },
  log:      { label: 'See the change log', on: [0, 0, 1], lock: [1, 0, 0], group: 'Managing people' }
};
// Always Super Admin only (shown locked in the matrix)
const SUPER_ONLY = {
  mkadmin: { label: 'Make someone an Admin', group: 'Managing people' },
  perms:   { label: 'Change what each role can do', group: 'Managing people' }
};

const SHEETS = {
  People:    ['email', 'name', 'role', 'status', 'leftAt', 'addedAt'],
  Events:    ['id', 'title', 'headline', 'closeAt', 'startAt', 'vibe', 'menu', 'settings', 'status', 'host', 'createdAt'],
  Responses: ['eventId', 'key', 'name', 'owner', 'picks', 'note', 'updatedAt', 'pickedBy'],
  Settings:  ['key', 'value'],
  Log:       ['time', 'actor', 'action'],
  Scores:    ['eventId', 'email', 'name', 'best', 'updatedAt']
};
const FESTIVE = ['none', 'christmas', 'newyear', 'diwali', 'holi', 'birthday', 'anniversary', 'eid', 'ganesh', 'onam', 'navratri', 'sankranti', 'rakhi', 'national'];

/* ───────────────────────── entry points ───────────────────────── */

function doGet() {
  return json_({ ok: true, app: 'Semtitans Treats API' });
}

let MEMO = {};

function doPost(e) {
  MEMO = {};
  let body;
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return json_({ ok: false, code: 'bad_request', error: 'Could not read the request.' }); }
  try {
    const me = auth_(body.token);
    const fn = API[body.action];
    if (!fn) throw fail_('bad_request', 'Unknown action.');
    const data = fn(me, body);
    return json_({ ok: true, data: data });
  } catch (err) {
    if (err && err.code) return json_({ ok: false, code: err.code, error: err.message });
    console.error(err && err.stack || err);
    return json_({ ok: false, code: 'server', error: 'Something went wrong. Please try again.' });
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function fail_(code, message) { const e = new Error(message); e.code = code; return e; }

/* ───────────────────────── setup ───────────────────────── */

/** Run once from the Apps Script editor. Creates the tabs and the first event. */
function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(SHEETS).forEach((name) => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.appendRow(SHEETS[name]);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, SHEETS[name].length).setFontWeight('bold');
    }
  });
  const now = new Date().toISOString();
  Object.keys(CONFIG.SUPER_ADMINS).forEach((email) => {
    if (!findRow_('People', 'email', email)) {
      append_('People', { email: email, name: CONFIG.SUPER_ADMINS[email], role: SUPER, status: 'active', leftAt: '', addedAt: now });
    }
  });
  if (rows_('Events').length === 0) {
    const today = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd');
    append_('Events', {
      id: newId_(), title: 'Snacks party · Tea People win',
      headline: 'We got our first *ChatGPT Ads* conversion!',
      closeAt: today + 'T16:30', startAt: today + 'T17:30', vibe: 0,
      menu: JSON.stringify([
        { name: 'Snacks', multi: false, items: ['Vada Pav', 'Samosa Pav', 'Kitkat'] },
        { name: 'Drinks', multi: false, items: ['Cutting Chai', 'Coffee', 'Diet Coke'] }
      ]),
      settings: JSON.stringify(defaultSettings_()), status: 'open',
      host: 'yogesh@semtitans.com', createdAt: now
    });
  }
  log_('setup', 'Created the sheets and the first event');
}

function defaultSettings_() { return { festive: 'none', allowGuests: true, guestLimit: 1, guestCap: 0, guestMode: 'everyone', guestAllow: [], showBoard: true, autoClose: true, allowNote: true, fx: true, games: true, scene3d: true, colors: {}, greeting: '' }; }
const isNonEmp_ = (k) => String(k).indexOf('nonemp:') === 0;
/** Who may add a guest at this party, and whether the guest list is full. Hosts and admins always may. */
function guestRules_(me, ev, all) {
  const st = ev.settings, host = canManage_(me, ev, 'orders');
  const active = all.filter((r) => isGuest_(r.key)).length;
  const cap = Number(st.guestCap) || 0;
  const full = cap > 0 && active >= cap;
  const used = all.filter((r) => r.owner === me.email && (isGuest_(r.key) || isRemoved_(r.key))).length;
  const limit = Number(st.guestLimit) || 1;
  let who = host;
  if (!host && st.allowGuests && can_(me, 'guest')) {
    if (st.guestMode === 'host') who = false;
    else if (st.guestMode === 'chosen') who = (st.guestAllow || []).indexOf(me.email) >= 0;
    else who = true;
  }
  return { host: host, allowed: !!st.allowGuests && who, full: full && !host, cap: cap, count: active, used: used, limit: limit, overLimit: !host && used >= limit, mode: st.guestMode || 'everyone' };
}
const isGuest_ = (k) => String(k).indexOf('guest:') === 0;
const isRemoved_ = (k) => String(k).indexOf('removed:') === 0;

/* ───────────────────────── sheet helpers ───────────────────────── */

function sheet_(name) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh && SHEETS[name]) { sh = ss.insertSheet(name); sh.appendRow(SHEETS[name]); sh.setFrozenRows(1); } // tabs added by newer versions
  if (!sh) throw fail_('server', 'The "' + name + '" tab is missing. Run setup() in Apps Script.');
  return sh;
}
function leaderboard_(eventId, me) {
  const rows = rows_('Scores').filter((r) => String(r.eventId) === String(eventId));
  rows.sort((a, b) => Number(b.best) - Number(a.best));
  const mine = rows.find((r) => String(r.email).toLowerCase() === me.email);
  return { leaderboard: rows.slice(0, 5).map((r) => ({ name: r.name, score: Number(r.best) || 0 })), myBest: mine ? Number(mine.best) || 0 : 0 };
}
function rows_(name) {
  if (MEMO[name]) return MEMO[name].map((r) => Object.assign({}, r));
  const sh = sheet_(name);
  const n = sh.getLastRow();
  if (n < 2) return [];
  const cols = SHEETS[name];
  const out = sh.getRange(2, 1, n - 1, cols.length).getValues().map((r, i) => {
    const o = { _row: i + 2 };
    cols.forEach((c, j) => {
      const v = r[j];
      // Sheets turns "2026-12-04T16:30" into a date; read event times back as Indian wall-clock text
      if (v instanceof Date) o[c] = (c === 'closeAt' || c === 'startAt') ? Utilities.formatDate(v, CONFIG.TIMEZONE, "yyyy-MM-dd'T'HH:mm") : v.toISOString();
      else o[c] = v;
    });
    return o;
  });
  MEMO[name] = out;
  return out.map((r) => Object.assign({}, r));
}
function findRow_(name, col, val) {
  const v = String(val).toLowerCase();
  return rows_(name).find((r) => String(r[col]).toLowerCase() === v) || null;
}
const asText_ = (c, v) => ((c === 'closeAt' || c === 'startAt') && v ? "'" + v : v);
function append_(name, obj) {
  delete MEMO[name];
  sheet_(name).appendRow(SHEETS[name].map((c) => (obj[c] === undefined ? '' : asText_(c, obj[c]))));
}
function update_(name, row, obj) {
  delete MEMO[name];
  const cols = SHEETS[name];
  const sh = sheet_(name);
  const cur = sh.getRange(row, 1, 1, cols.length).getValues()[0];
  const next = cols.map((c, j) => (obj[c] === undefined ? cur[j] : asText_(c, obj[c])));
  sh.getRange(row, 1, 1, cols.length).setValues([next]);
}
/** Adds any header cells a newer version introduced (e.g. pickedBy) to an older sheet. */
function ensureHeader_(name) {
  const sh = sheet_(name), cols = SHEETS[name];
  const head = sh.getRange(1, 1, 1, cols.length).getValues()[0];
  cols.forEach((c, j) => { if (!head[j]) sh.getRange(1, j + 1, 1, 1).setValues([[c]]); });
}
const T_first_ = (n) => String(n || '').trim().split(/\s+/)[0];
function deleteRow_(name, row) { delete MEMO[name]; sheet_(name).deleteRow(row); }
function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}
function newId_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 10); }
function log_(actor, action) {
  try { append_('Log', { time: new Date().toISOString(), actor: actor, action: action }); } catch (e) { /* ignore */ }
}
function clean_(s, max) { return String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max || 200); }

/* ───────────────────────── auth ───────────────────────── */

function verifyToken_(token) {
  if (!token) throw fail_('signin', 'Please sign in.');
  const cache = CacheService.getScriptCache();
  const key = 't' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token)).slice(0, 40);
  const hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw fail_('signin', 'Your sign-in has expired. Please sign in again.');
  const p = JSON.parse(res.getContentText());
  if (p.aud !== CONFIG.GOOGLE_CLIENT_ID) throw fail_('signin', 'This sign-in is not for Semtitans Treats.');
  if (!(p.email_verified === true || p.email_verified === 'true')) throw fail_('signin', 'Your Google email is not verified.');
  const email = String(p.email || '').toLowerCase();
  if (!email.endsWith('@' + CONFIG.ALLOWED_DOMAIN)) throw fail_('domain', 'Please sign in with your @' + CONFIG.ALLOWED_DOMAIN + ' account.');
  const exp = Number(p.exp) * 1000;
  if (exp && exp < Date.now()) throw fail_('signin', 'Your sign-in has expired. Please sign in again.');
  const out = { email: email, name: p.name || email.split('@')[0] };
  cache.put(key, JSON.stringify(out), Math.max(30, Math.min(600, Math.floor((exp - Date.now()) / 1000) || 300)));
  return out;
}

function auth_(token) {
  const g = verifyToken_(token);
  const isSuper = !!CONFIG.SUPER_ADMINS[g.email];
  let p = findRow_('People', 'email', g.email);
  if (!p) {
    withLock_(() => {
      if (!findRow_('People', 'email', g.email)) {
        append_('People', { email: g.email, name: CONFIG.SUPER_ADMINS[g.email] || g.name, role: isSuper ? SUPER : 'Member', status: 'active', leftAt: '', addedAt: new Date().toISOString() });
        log_(g.email, 'signed in for the first time');
      }
    });
    p = findRow_('People', 'email', g.email);
  }
  if (!isSuper && p.status === 'left') throw fail_('left', 'Your account is no longer active here. Ask a Super Admin if this is a mistake.');
  const role = isSuper ? SUPER : (ROLES.indexOf(p.role) >= 0 ? p.role : 'Member');
  return { email: g.email, name: p.name || g.name, role: role, isSuper: isSuper };
}

function permTable_() {
  const row = findRow_('Settings', 'key', 'perms');
  let saved = {};
  if (row) { try { saved = JSON.parse(row.value); } catch (e) { saved = {}; } }
  const t = {};
  Object.keys(PERMS).forEach((k) => {
    const def = PERMS[k];
    t[k] = def.on.map((v, i) => (def.lock[i] ? v : (saved[k] && saved[k][i] !== undefined ? saved[k][i] : v)));
  });
  return t;
}
function can_(me, perm, table) {
  if (me.isSuper) return perm !== 'editpick';
  if (SUPER_ONLY[perm]) return false;
  const t = table || permTable_();
  const i = ROLES.indexOf(me.role);
  return !!(t[perm] && t[perm][i < 0 ? 0 : i]);
}
function myPerms_(me) {
  const t = permTable_();
  const out = { pick: true };
  Object.keys(PERMS).concat(Object.keys(SUPER_ONLY)).forEach((k) => { out[k] = can_(me, k, t); });
  return out;
}
function require_(me, perm, msg) { if (!can_(me, perm)) throw fail_('forbidden', msg || 'You don’t have access to do that.'); }

/* ───────────────────────── events ───────────────────────── */

function parseEvent_(r) {
  let menu = [], settings = defaultSettings_();
  try { menu = JSON.parse(r.menu || '[]'); } catch (e) { menu = []; }
  try { settings = Object.assign(defaultSettings_(), JSON.parse(r.settings || '{}')); } catch (e) { /* defaults */ }
  const ev = {
    id: String(r.id), title: r.title, headline: r.headline, closeAt: String(r.closeAt || ''), startAt: String(r.startAt || ''),
    vibe: Number(r.vibe) || 0, menu: menu, settings: settings, status: r.status || 'open', host: String(r.host || '').toLowerCase(), createdAt: r.createdAt, _row: r._row
  };
  ev.closed = ev.status === 'closed' || (ev.settings.autoClose && ev.closeAt && localToDate_(ev.closeAt) < new Date());
  return ev;
}
/** "2026-12-04T16:30" in IST → Date */
function localToDate_(s) {
  const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return new Date(s);
  return Utilities.parseDate(m[1] + '-' + m[2] + '-' + m[3] + ' ' + m[4] + ':' + m[5], CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm');
}
function getEvent_(id) {
  const all = rows_('Events').map(parseEvent_);
  if (id) {
    const ev = all.find((e) => e.id === String(id));
    if (!ev) throw fail_('not_found', 'That event doesn’t exist any more.');
    return ev;
  }
  const open = all.filter((e) => !e.closed);
  const pool = open.length ? open : all;
  pool.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return pool[0] || null;
}
function canManage_(me, ev, perm) {
  if (me.isSuper) return true;
  if (can_(me, 'others')) return true;
  return ev.host === me.email && can_(me, perm);
}
function publicEvent_(ev, me) {
  const out = Object.assign({}, ev);
  delete out._row;
  if (!canManage_(me, ev, 'menu') && !canManage_(me, ev, 'orders')) out.menu = ev.menu.map((sec) => ({ name: sec.name, multi: sec.multi, items: sec.items }));
  const hostRow = findRow_('People', 'email', ev.host);
  out.hostName = hostRow ? hostRow.name : (CONFIG.SUPER_ADMINS[ev.host] || ev.host);
  out.can = {
    custom: canManage_(me, ev, 'custom'), menu: canManage_(me, ev, 'menu'), orders: canManage_(me, ev, 'orders')
  };
  return out;
}
function validMenu_(menu) {
  if (!Array.isArray(menu)) throw fail_('bad_request', 'The menu is not valid.');
  if (menu.length > 20) throw fail_('bad_request', 'A menu can have up to 20 sections.');
  const seen = {};
  return menu.map((s) => {
    const name = clean_(s && s.name, 60) || 'Menu';
    if (seen[name.toLowerCase()]) throw fail_('bad_request', 'Two sections are both called "' + name + '". Please rename one.');
    seen[name.toLowerCase()] = 1;
    const items = [];
    (Array.isArray(s.items) ? s.items : []).forEach((it) => {
      const v = clean_(it, 80);
      if (v && v.toLowerCase() !== SKIP.toLowerCase() && items.indexOf(v) < 0) items.push(v);
    });
    if (items.length > 40) throw fail_('bad_request', 'A section can have up to 40 items.');
    const prices = {};
    if (s.prices && typeof s.prices === 'object') items.forEach((it) => {
      const n = Number(s.prices[it]);
      if (s.prices[it] !== '' && s.prices[it] != null && isFinite(n) && n >= 0 && n <= 100000) prices[it] = Math.round(n * 100) / 100;
    });
    return { name: name, multi: !!s.multi, items: items, prices: prices };
  });
}
function cleanPicks_(menu, picks) {
  const out = {};
  menu.forEach((sec) => {
    const raw = picks && Array.isArray(picks[sec.name]) ? picks[sec.name] : [];
    if (raw.indexOf(SKIP) >= 0) { out[sec.name] = [SKIP]; return; }
    let chosen = raw.filter((x) => sec.items.indexOf(x) >= 0);
    chosen = chosen.filter((x, i) => chosen.indexOf(x) === i);
    if (!sec.multi) chosen = chosen.slice(0, 1);
    if (chosen.length) out[sec.name] = chosen;
  });
  return out;
}
function responses_(eventId) {
  return rows_('Responses').filter((r) => String(r.eventId) === String(eventId)).map((r) => {
    let picks = null;
    try { picks = r.picks ? JSON.parse(r.picks) : null; } catch (e) { picks = null; }
    return { key: String(r.key), name: r.name, owner: String(r.owner).toLowerCase(), picks: picks, note: r.note || '', updatedAt: r.updatedAt, pickedBy: String(r.pickedBy || '').toLowerCase(), _row: r._row };
  });
}

/* ───────────────────────── API ───────────────────────── */

const API = {

  me: function (me) {
    return { user: me, perms: myPerms_(me) };
  },

  /** Everything the team page and host dashboard need for one event. */
  event: function (me, b) {
    const ev = getEvent_(b.eventId);
    const perms = myPerms_(me);
    if (!ev) return { user: me, perms: perms, event: null };
    const all = responses_(ev.id);
    // guests the host removed never show; when guests are off, none show or count
    const resp = all.filter((r) => !isRemoved_(r.key) && (ev.settings.allowGuests || !isGuest_(r.key)));
    const myGuestsUsed = all.filter((r) => r.owner === me.email && (isGuest_(r.key) || isRemoved_(r.key))).length;
    const people = rows_('People').filter((p) => p.status !== 'left');
    const nameOf = {};
    people.forEach((p) => { nameOf[String(p.email).toLowerCase()] = p.name; });
    const menu = ev.menu;
    // counts per item, filtered to what's on the menu now
    const counts = {};
    let answered = 0, skipping = 0;
    const cleaned = resp.map((r) => {
      const picks = r.picks ? cleanPicks_(menu, r.picks) : null;
      if (picks) {
        answered++;
        const items = [];
        Object.keys(picks).forEach((s) => picks[s].forEach((x) => { if (x !== SKIP) { items.push(x); counts[s + '|' + x] = (counts[s + '|' + x] || 0) + 1; } }));
        if (!items.length) skipping++;
      }
      return Object.assign({}, r, { picks: picks });
    });
    const answeredKeys = {};
    cleaned.forEach((r) => { if (r.picks) answeredKeys[r.key.toLowerCase()] = 1; });
    const guests = cleaned.filter((r) => r.key.indexOf('guest:') === 0);
    // the chat reminder only names people who can read it (not those without a company account)
    const pending = people.filter((p) => !isNonEmp_(p.email) && !answeredKeys[String(p.email).toLowerCase()]).map((p) => p.name || p.email)
      .concat(guests.filter((g) => !g.picks).map((g) => g.name + ' (guest)'));
    const pub = publicEvent_(ev, me);
    const pickFor = canManage_(me, ev, 'pickfor');
    const canEdit = (k, owner) => pickFor || (!ev.closed && (k === me.email || (isGuest_(k) && owner === me.email) || perms.editpick));
    const showAll = (ev.settings.showBoard && perms.board) || pub.can.orders;
    const visible = cleaned.filter((r) => showAll || r.key === me.email || r.owner === me.email).map((r) => ({
      key: r.key, name: r.name, picks: r.picks, note: (pub.can.orders || r.key === me.email || r.owner === me.email) ? r.note : '',
      guest: r.key.indexOf('guest:') === 0, noAccount: isNonEmp_(r.key), owner: r.owner,
      addedBy: isGuest_(r.key) && pub.can.orders ? (nameOf[r.owner] || r.owner) : '',
      mine: r.key === me.email || (r.key.indexOf('guest:') === 0 && r.owner === me.email),
      editable: canEdit(r.key, r.owner),
      pickedBy: r.picks && r.pickedBy && r.pickedBy !== r.key ? (r.pickedBy === me.email ? 'you' : T_first_(nameOf[r.pickedBy] || CONFIG.SUPER_ADMINS[r.pickedBy] || r.pickedBy)) : ''
    }));
    // people who haven't answered still show on the board (as "still deciding")
    if (showAll) {
      people.forEach((p) => {
        const k = String(p.email).toLowerCase();
        if (!visible.some((v) => v.key.toLowerCase() === k)) {
          visible.push({ key: k, name: p.name || k, picks: null, note: '', guest: false, noAccount: isNonEmp_(k), owner: k, mine: k === me.email, editable: canEdit(k, k), pickedBy: '' });
        }
      });
    }
    return {
      user: me, perms: perms, event: pub,
      counts: counts, answered: answered, total: people.length + guests.length, skipping: skipping,
      pending: (pub.can.orders || showAll) ? pending : [],
      pendingPeople: pickFor ? people.filter((p) => !answeredKeys[String(p.email).toLowerCase()]).map((p) => ({ key: String(p.email).toLowerCase(), name: p.name || p.email })) : [],
      canPickFor: pickFor,
      responses: visible,
      guests: guestRules_(me, ev, all),
      leaderboard: leaderboard_(ev.id, me).leaderboard, myBest: leaderboard_(ev.id, me).myBest
    };
  },

  events: function (me) {
    const all = rows_('Events').map(parseEvent_);
    const list = all.filter((e) => me.isSuper || can_(me, 'others') || e.host === me.email || !e.closed);
    list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return list.map((e) => { const p = publicEvent_(e, me); return { id: p.id, title: p.title, closed: p.closed, hostName: p.hostName, host: p.host, closeAt: p.closeAt, startAt: p.startAt, can: p.can }; });
  },

  savePick: function (me, b) {
    return withLock_(() => {
      const ev = getEvent_(b.eventId);
      const pickFor = canManage_(me, ev, 'pickfor');
      if (ev.closed && !pickFor) throw fail_('closed', 'Orders are closed for this event.');
      const key = String(b.key || me.email).toLowerCase();
      if (isRemoved_(key)) throw fail_('not_found', 'That guest was removed.');
      const resp = responses_(ev.id);
      const existing = resp.find((r) => r.key.toLowerCase() === key);
      const isGuest = key.indexOf('guest:') === 0;
      const ownGuest = isGuest && existing && existing.owner === me.email;
      const allowed = key === me.email || ownGuest || pickFor || can_(me, 'editpick');
      if (!allowed) throw fail_('forbidden', 'You can only change your own pick.');
      const picks = cleanPicks_(ev.menu, b.picks || {});
      if (!Object.keys(picks).length) throw fail_('bad_request', 'Pick at least one thing (or Skip).');
      const note = ev.settings.allowNote ? clean_(b.note, 160) : '';
      const now = new Date().toISOString();
      const pickedBy = key === me.email || ownGuest ? '' : me.email;
      ensureHeader_('Responses');
      if (existing) {
        update_('Responses', existing._row, { picks: JSON.stringify(picks), note: note, updatedAt: now, pickedBy: pickedBy });
      } else {
        if (isGuest) throw fail_('not_found', 'That guest was removed.');
        let name = me.name;
        if (key !== me.email) { const p = findRow_('People', 'email', key); if (!p || p.status === 'left') throw fail_('not_found', 'That person isn’t on the team list.'); name = p.name; }
        append_('Responses', { eventId: ev.id, key: key, name: name, owner: key, picks: JSON.stringify(picks), note: note, updatedAt: now, pickedBy: pickedBy });
      }
      if (pickedBy) log_(me.email, (existing && existing.picks ? 'changed ' : 'picked for ') + (existing ? existing.name : key) + ' in “' + ev.title + '”');
      return { saved: true, picks: picks, note: note };
    });
  },

  /** Best "Catch the treats" score per person per party. */
  saveScore: function (me, b) {
    return withLock_(() => {
      const ev = getEvent_(b.eventId);
      const score = Math.max(0, Math.min(300, Math.floor(Number(b.score) || 0))); // a 20-second round can't honestly go higher
      const row = rows_('Scores').find((r) => String(r.eventId) === ev.id && String(r.email).toLowerCase() === me.email);
      let newBest = false;
      if (!row) { append_('Scores', { eventId: ev.id, email: me.email, name: me.name, best: score, updatedAt: new Date().toISOString() }); newBest = true; }
      else if (score > Number(row.best)) { update_('Scores', row._row, { best: score, name: me.name, updatedAt: new Date().toISOString() }); newBest = true; }
      return Object.assign({ newBest: newBest }, leaderboard_(ev.id, me));
    });
  },

  addGuest: function (me, b) {
    return withLock_(() => {
      const ev = getEvent_(b.eventId);
      if (ev.closed) throw fail_('closed', 'Orders are closed for this event.');
      if (!ev.settings.allowGuests) throw fail_('forbidden', 'The host turned off guests for this event.');
      const name = clean_(b.name, 60);
      if (!name) throw fail_('bad_request', 'Type your guest’s name.');
      const g = guestRules_(me, ev, responses_(ev.id));
      if (!g.allowed) throw fail_('forbidden', g.mode === 'host' ? 'Only the host can add guests to this party.' : 'Only people the host chose can add guests to this party.');
      if (g.full) throw fail_('full', 'The guest list for this party is full.');
      if (g.overLimit) throw fail_('limit', g.limit === 1 ? 'You’ve already added your guest for this party.' : 'You’ve already added ' + g.limit + ' guests for this party.');
      const key = 'guest:' + newId_();
      append_('Responses', { eventId: ev.id, key: key, name: name, owner: me.email, picks: '', note: '', updatedAt: new Date().toISOString() });
      return { key: key, name: name };
    });
  },

  removeGuest: function (me, b) {
    return withLock_(() => {
      const ev = getEvent_(b.eventId);
      const r = responses_(ev.id).find((x) => x.key === String(b.key));
      if (!r || r.key.indexOf('guest:') !== 0) throw fail_('not_found', 'That guest isn’t on the list.');
      if (r.owner !== me.email && !canManage_(me, ev, 'orders')) throw fail_('forbidden', 'Only the host or the person who added this guest can remove them.');
      // keep the row (marked removed) so it still counts toward that person's guest limit
      update_('Responses', r._row, { key: 'removed:' + r.key.slice(6) });
      if (r.owner !== me.email) log_(me.email, 'removed guest “' + r.name + '” (added by ' + r.owner + ') from “' + ev.title + '”');
      return { removed: true };
    });
  },

  removeAllGuests: function (me, b) {
    return withLock_(() => {
      const ev = getEvent_(b.eventId);
      if (!canManage_(me, ev, 'orders')) throw fail_('forbidden', 'Only the host can remove all guests.');
      const gs = responses_(ev.id).filter((r) => isGuest_(r.key));
      gs.forEach((r) => update_('Responses', r._row, { key: 'removed:' + r.key.slice(6) }));
      if (gs.length) log_(me.email, 'removed all ' + gs.length + ' guests from “' + ev.title + '”');
      return { removed: gs.length };
    });
  },

  createEvent: function (me, b) {
    require_(me, 'create', 'You need host access to create events.');
    return withLock_(() => {
      const e = b.event || {};
      const id = newId_();
      append_('Events', {
        id: id, title: clean_(e.title, 80) || 'New party', headline: clean_(e.headline, 140) || 'Party time!',
        closeAt: clean_(e.closeAt, 16), startAt: clean_(e.startAt, 16), vibe: Number(e.vibe) || 0,
        menu: JSON.stringify(validMenu_(e.menu || [])), settings: JSON.stringify(Object.assign(defaultSettings_(), pickSettings_(e.settings))),
        status: 'open', host: me.email, createdAt: new Date().toISOString()
      });
      log_(me.email, 'created the event “' + (clean_(e.title, 80) || 'New party') + '”');
      return { id: id };
    });
  },

  updateEvent: function (me, b) {
    return withLock_(() => {
      const ev = getEvent_(b.eventId);
      const p = b.patch || {};
      const set = {};
      if (['title', 'headline', 'closeAt', 'startAt', 'vibe', 'settings'].some((k) => p[k] !== undefined)) {
        if (!canManage_(me, ev, 'custom')) throw fail_('forbidden', 'Only the host can customize this event.');
        if (p.title !== undefined) set.title = clean_(p.title, 80) || ev.title;
        if (p.headline !== undefined) set.headline = clean_(p.headline, 140) || ev.headline;
        if (p.closeAt !== undefined) set.closeAt = clean_(p.closeAt, 16);
        if (p.startAt !== undefined) set.startAt = clean_(p.startAt, 16);
        if (p.vibe !== undefined) set.vibe = Math.max(0, Math.min(3, Number(p.vibe) || 0));
        if (p.settings !== undefined) set.settings = JSON.stringify(Object.assign(ev.settings, pickSettings_(p.settings)));
      }
      if (p.menu !== undefined) {
        if (!canManage_(me, ev, 'menu')) throw fail_('forbidden', 'Only the host can change the menu.');
        set.menu = JSON.stringify(validMenu_(p.menu));
      }
      if (p.prices !== undefined) {
        // { "Snacks": { "Vada Pav": 20 } }: only prices change, the items stay as they are
        if (!canManage_(me, ev, 'menu')) throw fail_('forbidden', 'Only the host can set prices.');
        const base = set.menu ? JSON.parse(set.menu) : ev.menu;
        set.menu = JSON.stringify(validMenu_(base.map((sec) => Object.assign({}, sec, { prices: Object.assign({}, sec.prices || {}, (p.prices || {})[sec.name] || {}) }))));
      }
      if (p.status !== undefined) {
        if (!canManage_(me, ev, 'orders')) throw fail_('forbidden', 'Only the host can open or close orders.');
        set.status = p.status === 'closed' ? 'closed' : 'open';
        // reopening an event whose closing time has passed: stop auto-closing it
        if (set.status === 'open' && ev.settings.autoClose && ev.closeAt && localToDate_(ev.closeAt) < new Date()) {
          set.settings = JSON.stringify(Object.assign(ev.settings, { autoClose: false }));
        }
      }
      update_('Events', ev._row, set);
      if (set.status) log_(me.email, (set.status === 'closed' ? 'closed' : 'reopened') + ' orders for “' + ev.title + '”');
      if (set.menu) log_(me.email, (p.menu === undefined ? 'updated prices' : 'updated the menu') + ' for “' + ev.title + '”');
      return publicEvent_(getEvent_(ev.id), me);
    });
  },

  deleteEvent: function (me, b) {
    return withLock_(() => {
      const ev = getEvent_(b.eventId);
      if (!(me.isSuper || can_(me, 'others') || (ev.host === me.email && can_(me, 'custom')))) throw fail_('forbidden', 'You can’t delete this event.');
      responses_(ev.id).map((r) => r._row).sort((a, c) => c - a).forEach((row) => deleteRow_('Responses', row));
      deleteRow_('Events', getEvent_(ev.id)._row);
      log_(me.email, 'deleted the event “' + ev.title + '”');
      return { deleted: true };
    });
  },

  /* ── people & access ── */

  people: function (me) {
    const perms = myPerms_(me);
    if (!(perms.join || perms.left || perms.mkhost || perms.mkadmin || perms.perms)) throw fail_('forbidden', 'You don’t have access to the team list.');
    const t = permTable_();
    const matrix = Object.keys(PERMS).map((k) => ({ id: k, label: PERMS[k].label, group: PERMS[k].group, on: t[k], lock: PERMS[k].lock, superOn: k !== 'editpick' }))
      .concat(Object.keys(SUPER_ONLY).map((k) => ({ id: k, label: SUPER_ONLY[k].label, group: SUPER_ONLY[k].group, on: [0, 0, 0], lock: [1, 1, 1], superOn: true })));
    const people = rows_('People').map((p) => ({
      email: String(p.email).toLowerCase(), name: p.name, role: CONFIG.SUPER_ADMINS[String(p.email).toLowerCase()] ? SUPER : (ROLES.indexOf(p.role) >= 0 ? p.role : 'Member'),
      status: p.status === 'left' ? 'left' : 'active', leftAt: p.leftAt, noAccount: isNonEmp_(p.email), note: isNonEmp_(p.email) ? (p.addedAt && String(p.addedAt).indexOf('|') > 0 ? String(p.addedAt).split('|')[1] : '') : ''
    }));
    Object.keys(CONFIG.SUPER_ADMINS).forEach((e) => { if (!people.some((p) => p.email === e)) people.push({ email: e, name: CONFIG.SUPER_ADMINS[e], role: SUPER, status: 'active', leftAt: '' }); });
    const log = perms.log ? rows_('Log').slice(-40).reverse().map((l) => ({ time: l.time, actor: l.actor, action: l.action })) : [];
    return { user: me, perms: perms, people: people, matrix: matrix, log: log };
  },

  addPeople: function (me, b) {
    require_(me, 'join', 'You can’t add people.');
    return withLock_(() => {
      const list = Array.isArray(b.people) ? b.people.slice(0, 100) : [];
      const added = [], skipped = [];
      list.forEach((x) => {
        const email = clean_(x.email, 120).toLowerCase();
        const name = clean_(x.name, 60);
        if (!name || !/^[^@\s]+@[^@\s]+$/.test(email) || !email.endsWith('@' + CONFIG.ALLOWED_DOMAIN)) { skipped.push((name || email) + ' (needs a name and an @' + CONFIG.ALLOWED_DOMAIN + ' email)'); return; }
        const ex = findRow_('People', 'email', email);
        if (ex) { skipped.push(name + ' (already on the list)'); return; }
        append_('People', { email: email, name: name, role: 'Member', status: 'active', leftAt: '', addedAt: new Date().toISOString() });
        added.push(name);
      });
      if (added.length) log_(me.email, 'added ' + added.join(', ') + ' as ' + (added.length > 1 ? 'Members' : 'a Member'));
      return { added: added, skipped: skipped };
    });
  },

  /** People without a company account (no employee ID). They can't sign in; hosts pick for them. */
  addNonEmployee: function (me, b) {
    require_(me, 'join', 'You can’t add people.');
    return withLock_(() => {
      const name = clean_(b.name, 60);
      const note = clean_(b.note, 60).replace(/\|/g, '/');
      if (!name) throw fail_('bad_request', 'Type their name.');
      if (rows_('People').some((p) => isNonEmp_(p.email) && p.status !== 'left' && String(p.name).toLowerCase() === name.toLowerCase())) throw fail_('bad_request', name + ' is already on the list.');
      const key = 'nonemp:' + newId_();
      append_('People', { email: key, name: name, role: 'Member', status: 'active', leftAt: '', addedAt: new Date().toISOString() + (note ? '|' + note : '') });
      log_(me.email, 'added ' + name + ' (no company account)' + (note ? ', ' + note : ''));
      return { key: key, name: name };
    });
  },

  setRole: function (me, b) {
    return withLock_(() => {
      const email = String(b.email || '').toLowerCase();
      if (isNonEmp_(email)) throw fail_('bad_request', 'People without a company account can’t sign in, so they don’t have a role.');
      const role = String(b.role || '');
      if (CONFIG.SUPER_ADMINS[email]) throw fail_('forbidden', 'Super Admins can’t be changed here.');
      if (ROLES.indexOf(role) < 0) throw fail_('bad_request', 'Pick Member, Host or Admin.');
      const p = findRow_('People', 'email', email);
      if (!p) throw fail_('not_found', 'That person isn’t on the team list.');
      const from = ROLES.indexOf(p.role) >= 0 ? p.role : 'Member';
      if (from === role) return { role: role };
      if (role === 'Admin' || from === 'Admin') { if (!can_(me, 'mkadmin')) throw fail_('forbidden', 'Only Super Admins can give or take away Admin access.'); }
      else if (!can_(me, 'mkhost')) throw fail_('forbidden', 'You can’t change who is a Host.');
      if (email === me.email) throw fail_('forbidden', 'You can’t change your own role.');
      update_('People', p._row, { role: role });
      log_(me.email, 'made ' + p.name + ' ' + (role === 'Admin' ? 'an ' : 'a ') + role);
      return { role: role };
    });
  },

  setStatus: function (me, b) {
    require_(me, 'left', 'You can’t mark people as left.');
    return withLock_(() => {
      const email = String(b.email || '').toLowerCase();
      if (CONFIG.SUPER_ADMINS[email]) throw fail_('forbidden', 'Super Admins can’t be marked as left.');
      if (email === me.email) throw fail_('forbidden', 'You can’t mark yourself as left.');
      const p = findRow_('People', 'email', email);
      if (!p) throw fail_('not_found', 'That person isn’t on the team list.');
      const left = b.status === 'left';
      if (!left && p.role === 'Admin' && !me.isSuper) throw fail_('forbidden', 'Only Super Admins can restore an Admin.');
      update_('People', p._row, left ? { status: 'left', leftAt: new Date().toISOString() } : { status: 'active', leftAt: '', role: 'Member' });
      log_(me.email, (left ? (isNonEmp_(email) ? 'removed ' + p.name + ' (no company account)' : 'marked ' + p.name + ' as left') : 'restored ' + p.name + (isNonEmp_(email) ? '' : ' as a Member')));
      return { status: left ? 'left' : 'active' };
    });
  },

  setPerm: function (me, b) {
    if (!me.isSuper) throw fail_('forbidden', 'Only Super Admins can change what each role can do.');
    return withLock_(() => {
      const k = String(b.perm), i = Number(b.roleIndex);
      if (!PERMS[k] || !(i >= 0 && i <= 2)) throw fail_('bad_request', 'Unknown permission.');
      if (PERMS[k].lock[i]) throw fail_('forbidden', 'That permission is locked.');
      const t = permTable_();
      t[k][i] = b.value ? 1 : 0;
      const row = findRow_('Settings', 'key', 'perms');
      if (row) update_('Settings', row._row, { value: JSON.stringify(t) });
      else append_('Settings', { key: 'perms', value: JSON.stringify(t) });
      log_(me.email, (b.value ? 'allowed ' : 'removed ') + ROLES[i] + 's: ' + PERMS[k].label.toLowerCase());
      return { perm: k, roleIndex: i, value: t[k][i] };
    });
  }
};

function pickSettings_(s) {
  const out = {};
  if (s && typeof s === 'object') ['allowGuests', 'showBoard', 'autoClose', 'allowNote'].forEach((k) => { if (s[k] !== undefined) out[k] = !!s[k]; });
  if (s && s.guestLimit !== undefined) out.guestLimit = Math.max(1, Math.min(5, Number(s.guestLimit) || 1));
  if (s && s.guestCap !== undefined) out.guestCap = Math.max(0, Math.min(500, Math.floor(Number(s.guestCap) || 0)));
  if (s && s.festive !== undefined) out.festive = FESTIVE.indexOf(s.festive) >= 0 ? s.festive : 'none';
  if (s && s.guestMode !== undefined) out.guestMode = ['everyone', 'chosen', 'host'].indexOf(s.guestMode) >= 0 ? s.guestMode : 'everyone';
  if (s && s.fx !== undefined) out.fx = s.fx !== false;
  if (s && s.games !== undefined) out.games = s.games !== false;
  if (s && s.scene3d !== undefined) out.scene3d = s.scene3d !== false;
  if (s && s.greeting !== undefined) out.greeting = String(s.greeting).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 60);
  if (s && s.colors && typeof s.colors === 'object') {
    // host's own colours: only #rrggbb values are kept
    out.colors = {};
    ['c1', 'c2', 'bg', 'fg', 'c1ink', 'c2ink'].forEach((k) => { const v = String(s.colors[k] || ''); if (/^#[0-9a-fA-F]{6}$/.test(v)) out.colors[k] = v; });
  }
  if (s && Array.isArray(s.guestAllow)) out.guestAllow = s.guestAllow.map((e) => String(e).toLowerCase().trim()).filter((e) => e.endsWith('@' + CONFIG.ALLOWED_DOMAIN)).slice(0, 200);
  return out;
}
