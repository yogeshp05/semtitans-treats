/* Semtitans Treats – shared helpers (sign-in, API, header, confetti, formatting) */
(function () {
  const C = window.TREATS_CONFIG || {};
  const T = (window.T = {});
  const TOKEN_KEY = 'treats_token';

  /* ── tiny DOM helpers ── */
  T.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  T.$ = (sel, root) => (root || document).querySelector(sel);
  T.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  T.param = (k) => new URLSearchParams(location.search).get(k);
  T.firstName = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  T.initials = (n) => String(n || '?').replace(/\(.*?\)/g, '').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  T.avatarColors = ['#9DCC2F', '#FF7AA8', '#FFD23F', '#7FD3E8'];
  T.avatarColor = (s) => { let h = 0; String(s).split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return T.avatarColors[h % 4]; };

  /* ── party vibes ── */
  T.vibes = [['Lime party', '#9DCC2F', '#FFD23F'], ['Bubblegum', '#FF7AA8', '#7FD3E8'], ['Sunshine', '#FFD23F', '#FF7AA8'], ['Pool party', '#7FD3E8', '#9DCC2F']];
  /* contrast helpers: text on any colour stays readable */
  const lum = (hex) => {
    const m = String(hex || '').replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
    if (!m) return 0;
    return [1, 2, 3].map((k) => { const v = parseInt(m[k], 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
      .reduce((a, v, k) => a + v * [0.2126, 0.7152, 0.0722][k], 0);
  };
  T.contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  T.inkOn = (bg) => (T.contrast(bg, '#FFFFFF') >= T.contrast(bg, '#1A353C') ? '#FFFFFF' : '#1A353C');
  T.isHex = (v) => /^#[0-9a-f]{6}$/i.test(String(v || ''));
  const mixBlack = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.substr(i, 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('').toUpperCase();
  /** Text colour for a coloured pill or button, and the fill to put behind it.
   *  Mid-tone colours (red, green, pink…) get white text on a slightly deeper shade so it reads clearly. */
  T.inkPair = (c, forced) => {
    if (T.isHex(forced)) return { ink: forced, fill: c };
    if (T.contrast(c, '#FFFFFF') >= 2.6) {
      let f = c, k = 0;
      while (T.contrast(f, '#FFFFFF') < 4.5 && k < 0.6) { k += 0.04; f = mixBlack(c, k); }
      return { ink: '#FFFFFF', fill: f };
    }
    return { ink: '#1A353C', fill: c };
  };
  /** Sets every colour the pages use. Missing values fall back to the brand defaults. */
  T.applyColors = (c) => {
    const r = document.documentElement.style;
    const c1 = T.isHex(c.c1) ? c.c1 : '#9DCC2F', c2 = T.isHex(c.c2) ? c.c2 : '#FFD23F';
    const bg = T.isHex(c.bg) ? c.bg : '#1A353C';
    const fg = T.isHex(c.fg) ? c.fg : T.inkOn(bg);
    r.setProperty('--c1', c1); r.setProperty('--c2', c2);
    const p1 = T.inkPair(c1, c.c1ink), p2 = T.inkPair(c2, c.c2ink);
    r.setProperty('--c1-ink', p1.ink); r.setProperty('--c1-fill', p1.fill);
    r.setProperty('--c2-ink', p2.ink); r.setProperty('--c2-fill', p2.fill);
    r.setProperty('--page-bg', bg); r.setProperty('--page-fg', fg);
    r.setProperty('--page-muted', fg === '#FFFFFF' || T.contrast(fg, '#FFFFFF') < 1.5 ? 'rgba(255,255,255,.82)' : 'rgba(26,53,60,.78)');
    // highlighted words: use the accent only where it is readable on the background
    r.setProperty('--hl', T.contrast(c1, bg) >= 3 ? c1 : T.contrast(c2, bg) >= 3 ? c2 : fg);
    r.setProperty('--hl2', T.contrast(c2, bg) >= 3 ? c2 : T.contrast(c1, bg) >= 3 ? c1 : fg);
  };
  T.applyVibe = (i) => {
    const v = T.vibes[Number(i) || 0] || T.vibes[0];
    T.applyColors({ c1: v[1], c2: v[2] });
  };

  /* ── menu starter lists for each kind of party ── */
  T.templates = {
    snacks: { label: 'Evening snacks', sections: [
      { name: 'Snacks', multi: false, items: ['Vada Pav', 'Samosa Pav', 'Kitkat'] },
      { name: 'Starters', multi: true, items: ['Veg Cutlet', 'Paneer Pakoda'] },
      { name: 'Drinks', multi: false, items: ['Cutting Chai', 'Coffee', 'Diet Coke'] }] },
    breakfast: { label: 'Breakfast', sections: [
      { name: 'Breakfast', multi: false, items: ['Sandwich', 'Poha', 'Idli-Vada', 'Medu Vada', 'Paratha'] },
      { name: 'Drinks', multi: false, items: ['Tea', 'Coffee', 'Juice'] }] },
    lunch: { label: 'Lunch', sections: [
      { name: 'Starters', multi: false, items: ['Veg', 'Non Veg'] },
      { name: 'Main course', multi: false, items: ['Chicken Triple Rice', 'Veg Triple Rice', 'Chicken Burnt Garlic Rice & Chilly Gravy', 'Veg Hakka Noodles & Manchurian Gravy'] },
      { name: 'Dessert', multi: false, items: ['Rasgulla', 'Amul Rabri', 'Gulab Jamun'] },
      { name: 'Drinks', multi: false, items: ['Buttermilk', 'Soft drink'] }] },
    evening: { label: 'Evening party', sections: [
      { name: 'Starters', multi: true, items: ['Veg Platter', 'Chicken Platter'] },
      { name: 'Dinner', multi: false, items: ['Veg Biryani', 'Chicken Biryani'] },
      { name: 'Drinks', multi: true, items: ['Mocktail', 'Soft drink'] },
      { name: 'Ice cream', multi: false, items: ['Vanilla', 'Chocolate', 'Butter Scotch'] }] }
  };

  const cloneMenu = (m) => m.map((s) => ({ name: s.name, multi: !!s.multi, items: s.items.slice(), prices: Object.assign({}, s.prices || {}) }));
  T.money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  /** Add a party type's starter items into a menu (sections with the same name merge). */
  T.addTemplate = (menu, key) => {
    const out = cloneMenu(menu);
    T.templates[key].sections.forEach((ts) => {
      const sec = out.find((x) => x.name.toLowerCase() === ts.name.toLowerCase());
      if (!sec) out.push({ name: ts.name, multi: ts.multi, items: ts.items.slice() });
      else ts.items.forEach((it) => { if (sec.items.indexOf(it) < 0) sec.items.push(it); });
    });
    return out;
  };
  /** Remove a party type's starter items, keeping ones other selected types (or the host) added. */
  T.removeTemplate = (menu, key, stillOn) => {
    const keep = {};
    stillOn.forEach((t) => T.templates[t].sections.forEach((ts) => ts.items.forEach((it) => { keep[ts.name.toLowerCase() + '|' + it] = 1; })));
    let out = cloneMenu(menu);
    T.templates[key].sections.forEach((ts) => {
      const sec = out.find((x) => x.name.toLowerCase() === ts.name.toLowerCase());
      if (sec) sec.items = sec.items.filter((it) => ts.items.indexOf(it) < 0 || keep[ts.name.toLowerCase() + '|' + it]);
    });
    out = out.filter((x) => x.items.length || !T.templates[key].sections.some((ts) => ts.name.toLowerCase() === x.name.toLowerCase()));
    return out;
  };
  /** Which party types are fully present in a menu (to pre-tick them). */
  T.detectTemplates = (menu) => Object.keys(T.templates).filter((k) => T.templates[k].sections.every((ts) => {
    const sec = menu.find((x) => x.name.toLowerCase() === ts.name.toLowerCase());
    return sec && ts.items.every((it) => sec.items.indexOf(it) >= 0);
  }));

  /* ── time formatting (event times are Indian wall-clock "YYYY-MM-DDTHH:mm") ── */
  const todayIST = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  T.fmtTime = (s) => {
    const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (!m) return '';
    let h = Number(m[4]); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
    const t = h + ':' + m[5] + ' ' + ap;
    if (m[1] + '-' + m[2] + '-' + m[3] === todayIST()) return t;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }) + ', ' + t;
  };
  T.todayAt = (hhmm) => todayIST() + 'T' + hhmm;

  /* ── toasts, copy ── */
  T.toast = (msg, isErr) => {
    let box = T.$('.toasts');
    if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    const el = document.createElement('div');
    el.className = 'toast' + (isErr ? ' err' : '');
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), isErr ? 5000 : 2600);
  };
  T.copy = async (text) => {
    try { await navigator.clipboard.writeText(text); T.toast('Copied!'); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); T.toast('Copied!'); } catch (e2) { T.toast('Couldn’t copy. Select the text and copy it yourself.', true); }
      ta.remove();
    }
  };

  /* ── confetti ── */
  T.confetti = (n) => {
    if (T.$('.confetti')) return;
    const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
    const cols = ['var(--c1)', 'var(--pink)', 'var(--sun)', 'var(--sky)', '#fff'];
    for (let i = 0; i < (n || 30); i++) {
      const p = document.createElement('i');
      p.style.left = ((i * 37) % 100) + '%';
      p.style.width = (6 + (i % 3) * 3) + 'px';
      p.style.height = (10 + (i % 4) * 3) + 'px';
      p.style.background = cols[i % 5];
      p.style.borderRadius = i % 3 === 0 ? '50%' : '2px';
      p.style.animationDuration = (7 + (i % 5) * 1.7) + 's';
      p.style.animationDelay = (-(i * 0.9)) + 's';
      box.appendChild(p);
    }
    document.body.prepend(box);
  };
  T.burst = () => {
    const box = document.createElement('div'); box.className = 'burst'; box.setAttribute('aria-hidden', 'true');
    const cols = ['#9DCC2F', '#FF7AA8', '#FFD23F', '#7FD3E8', '#ffffff'];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement('i');
      const a = Math.random() * Math.PI * 2, d = 180 + Math.random() * 420;
      p.style.setProperty('--dx', Math.cos(a) * d + 'px');
      p.style.setProperty('--dy', (Math.sin(a) * d + 200) + 'px');
      p.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
      p.style.background = cols[i % 5];
      p.style.borderRadius = i % 2 ? '50%' : '2px';
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 1500);
  };

  /* ── sign-in ── */
  const decode = (jwt) => {
    try {
      const part = jwt.split('.')[1];
      return JSON.parse(decodeURIComponent(escape(atob(part.replace(/-/g, '+').replace(/_/g, '/')))));
    } catch (e) { return null; }
  };
  T.token = () => {
    try {
      const s = JSON.parse(sessionStorage.getItem(TOKEN_KEY) || 'null');
      if (s && s.exp * 1000 > Date.now() + 60000) return s.t;
    } catch (e) { /* none */ }
    return null;
  };
  T.setToken = (t) => {
    const p = decode(t) || {};
    sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ t: t, exp: p.exp || Math.floor(Date.now() / 1000) + 3600 }));
  };
  T.signOut = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    try { if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); } catch (e) { /* ignore */ }
    location.reload();
  };
  T.configured = () => C.API_URL && !/PASTE/.test(C.API_URL) && (C.DEV_LOGIN || (C.GOOGLE_CLIENT_ID && !/PASTE/.test(C.GOOGLE_CLIENT_ID)));

  let gisLoading = null;
  const loadGis = () => gisLoading || (gisLoading = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = res; s.onerror = () => rej(new Error('Could not load Google sign-in. Check your internet connection.'));
    document.head.appendChild(s);
  }));

  /** Shows a sign-in button in `el`; calls onDone() once signed in. */
  T.renderSignIn = async (el, onDone) => {
    if (!T.configured()) {
      el.innerHTML = '<p class="muted" style="margin:0">This site isn’t connected yet. Fill in <code>assets/config.js</code> (see the README).</p>';
      return;
    }
    if (C.DEV_LOGIN) {
      el.innerHTML = '<form class="row" id="dev-login"><label class="sr" for="dev-email">Email</label><input class="input" id="dev-email" style="max-width:280px" placeholder="you@' + T.esc(C.DOMAIN) + '" required><button class="btn btn-ink">Dev sign in</button></form>';
      T.$('#dev-login', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const email = T.$('#dev-email', el).value.trim().toLowerCase();
        const name = email.split('@')[0].replace(/^\w/, (c) => c.toUpperCase());
        const payload = btoa(JSON.stringify({ email: email, name: name, exp: Math.floor(Date.now() / 1000) + 3600 })).replace(/=+$/, '');
        T.setToken('dev.' + payload + '.sig');
        onDone();
      });
      return;
    }
    el.innerHTML = '<div class="row"><div class="gbtn"></div><span class="muted" style="font-size:13px">Use your @' + T.esc(C.DOMAIN) + ' Google account</span></div>';
    try {
      await loadGis();
      google.accounts.id.initialize({
        client_id: C.GOOGLE_CLIENT_ID,
        callback: (r) => { T.setToken(r.credential); onDone(); },
        auto_select: true,
        hd: C.DOMAIN,
        use_fedcm_for_prompt: true
      });
      google.accounts.id.renderButton(T.$('.gbtn', el), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'continue_with' });
      google.accounts.id.prompt();
    } catch (e) { el.innerHTML = '<p style="margin:0;color:#8E2B2B">' + T.esc(e.message) + '</p>'; }
  };

  /* ── API ── */
  T.api = async (action, data) => {
    const token = T.token();
    if (!token) { const e = new Error('Please sign in.'); e.code = 'signin'; throw e; }
    let res;
    try {
      res = await fetch(C.API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ action: action, token: token }, data || {})), redirect: 'follow' });
    } catch (e) { throw new Error('Couldn’t reach the server. Check your connection and try again.'); }
    let out;
    try { out = await res.json(); } catch (e) { throw new Error('The server sent something unexpected. Please try again.'); }
    if (!out.ok) {
      const err = new Error(out.error || 'Something went wrong.'); err.code = out.code;
      if (out.code === 'signin' || out.code === 'domain' || out.code === 'left') {
        sessionStorage.removeItem(TOKEN_KEY);
        if (T.onAuthError) T.onAuthError(err);
      }
      throw err;
    }
    return out.data;
  };

  /* ── header ── */
  T.header = (opts) => {
    const o = opts || {};
    const p = o.perms || {};
    const u = o.user;
    const isHost = p.create || p.custom || p.menu || p.orders;
    const isAdmin = p.join || p.left || p.mkhost || p.mkadmin || p.perms;
    const tagCls = { team: 'tag-pink', host: 'tag-sun', menu: 'tag-sun', admin: 'tag-sky' }[o.page] || 'tag-pink';
    const tagTxt = { team: 'Treats', host: 'Host', menu: 'Host', admin: u && u.isSuper ? 'Super Admin' : 'Team admin' }[o.page] || 'Treats';
    const link = (href, label, page) => '<a href="' + href + '"' + (o.page === page ? ' aria-current="page"' : '') + '>' + label + '</a>';
    T.$('#top').innerHTML =
      '<div class="wrap"><a class="brand" href="index.html" aria-label="Semtitans Treats home"><img class="brand-logo" src="assets/brand/logo-horizontal-light.png" alt="SEMTITANS" width="175" height="40"><img class="brand-icon" src="assets/brand/icon-64.png" alt="SEMTITANS" width="38" height="38"><span class="tag ' + tagCls + '">' + tagTxt + '</span></a>' +
      '<nav class="nav" aria-label="Main">' +
      (u ? '<span class="who">Signed in as <strong>' + T.esc(u.name) + '</strong></span>' : '') +
      (u ? link('index.html', 'Team page', 'team') : '') +
      (u && isHost ? link('host.html', 'Host view', 'host') : '') +
      (u && isAdmin ? link('admin.html', u.isSuper ? 'Super Admin' : 'Team admin', 'admin') : '') +
      (u ? '<button type="button" id="signout">Sign out</button>' : '') +
      '</nav></div>';
    const so = T.$('#signout'); if (so) so.addEventListener('click', T.signOut);
  };

  T.loading = (el, msg) => { el.innerHTML = '<div class="loading"><span class="spin"></span>' + T.esc(msg || 'Loading…') + '</div>'; };
  T.errorBox = (el, err) => { el.innerHTML = '<div class="card"><h2>Hmm, that didn’t work</h2><p class="muted">' + T.esc(err.message || err) + '</p><button class="btn btn-ink" onclick="location.reload()">Try again</button></div>'; };

  /** For pages that need sign-in: shows a sign-in card in `el` until signed in, then runs start(). */
  T.requireSignIn = (el, start, intro) => {
    T.onAuthError = (err) => { T.toast(err.message, true); T.requireSignIn(el, start, intro); };
    if (T.token()) return start();
    T.header({});
    el.innerHTML = '<div class="card pop stack" style="max-width:640px;margin:40px auto"><h2>' + T.esc((intro && intro.title) || 'Please sign in') + '</h2><p class="muted" style="margin:0">' + T.esc((intro && intro.text) || 'Sign in with your Semtitans account to continue.') + '</p><div class="signin"></div></div>';
    T.renderSignIn(T.$('.signin', el), start);
  };
})();
