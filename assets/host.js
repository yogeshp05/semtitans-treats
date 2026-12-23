/* Host dashboard: totals, order list, reminders, customize, new events */
(function () {
  const app = T.$('#app');
  const S = { events: [], data: null, form: null, vibe: 0, newTypes: ['snacks'] };
  const SKIP = 'Skip';
  const siteUrl = (id) => location.href.replace(/host\.html.*$/, '') + 'index.html?event=' + encodeURIComponent(id);

  T.requireSignIn(app, start, { title: 'Host sign-in', text: 'Sign in with your Semtitans account to run your party.' });

  async function start() {
    T.loading(app, 'Loading your parties…');
    try {
      const events = await T.api('events');
      S.events = events;
      const wantNew = T.param('new') === '1';
      let id = T.param('event');
      if (!id) { const mine = events.find((e) => e.can.orders && !e.closed) || events.find((e) => e.can.orders); id = mine && mine.id; }
      if (wantNew || !id) {
        const me = await T.api('me');
        T.header({ page: 'host', user: me.user, perms: me.perms });
        S.data = { user: me.user, perms: me.perms };
        return me.perms.create ? renderNew() : noAccess(me);
      }
      await loadEvent(id);
    } catch (err) { if (err.code !== 'signin') T.errorBox(app, err); }
  }

  async function loadEvent(id, quiet) {
    if (!quiet) T.loading(app, 'Loading the party…');
    const d = await T.api('event', { eventId: id });
    S.data = d;
    T.header({ page: 'host', user: d.user, perms: d.perms });
    if (!d.event) return noAccess(d);
    if (!(d.event.can.orders || d.event.can.custom || d.event.can.menu)) return noAccess(d);
    S.vibe = d.event.vibe;
    S.fest = d.event.settings.festive || 'none';
    S.colors = Object.assign({}, d.event.settings.colors || {});
    T.applyTheme(S.fest, S.vibe, S.colors);
    T.fxStart(S.fest, 0.3, d.event.settings.fx !== false);
    history.replaceState(null, '', 'host.html?event=' + encodeURIComponent(d.event.id));
    render();
  }

  function noAccess(d) {
    app.innerHTML = '<div class="card stack" style="max-width:640px;margin:20px auto"><h2>You’re not hosting anything</h2><p class="muted" style="margin:0">Only hosts can see this page. ' +
      (d.perms && d.perms.create ? 'You can plan a new party.' : 'Ask a Super Admin for host access if you’d like to throw a party.') + '</p><div class="row">' +
      (d.perms && d.perms.create ? '<a class="btn btn-lime" href="host.html?new=1">Plan a party</a>' : '') + '<a class="btn btn-soft" href="index.html">Go to the team page</a></div></div>';
  }

  /* ───── new party ───── */
  function renderNew() {
    const types = Object.keys(T.templates);
    app.innerHTML =
      '<div class="stack" style="max-width:820px;margin:0 auto;gap:24px">' +
      '<div class="stack" style="gap:6px"><span class="muted" style="font-weight:600">New party</span><h1 style="font-size:clamp(32px,4vw,46px)">Let’s plan a party!</h1></div>' +
      '<form class="card stack" id="new-form" style="box-shadow:0 10px 0 #FFF1BF">' +
      '<div class="field"><label for="n-title">Party name</label><input class="input" id="n-title" required maxlength="80" placeholder="e.g. Diwali lunch, Friday snacks"></div>' +
      '<div class="field"><label for="n-head">Headline on the team page</label><input class="input" id="n-head" maxlength="140" placeholder="e.g. We hit our *Q3 target*!"><span class="muted" style="font-size:13px">Put *stars* around words to make them pop in colour.</span></div>' +
      '<div class="row" style="align-items:flex-start"><div class="field" style="flex:1 1 220px"><label for="n-close">Orders close</label><input class="input" type="datetime-local" id="n-close" value="' + T.todayAt('16:30') + '"></div>' +
      '<div class="field" style="flex:1 1 220px"><label for="n-start">Party starts</label><input class="input" type="datetime-local" id="n-start" value="' + T.todayAt('17:30') + '"></div></div>' +
      '<div class="field"><label for="n-fest">Festive theme <span class="muted" style="font-weight:400">(optional)</span></label><select class="input" id="n-fest">' + T.festiveOptions('none') + '</select></div>' +
      '<div class="stack" style="gap:10px"><span class="label">What kind of party is it? <span class="muted" style="font-weight:400">Pick as many as you like.</span></span><div class="row" id="n-types">' +
      types.map((k) => '<button type="button" class="type-chip" data-k="' + k + '" aria-pressed="' + (S.newTypes.indexOf(k) >= 0) + '"><span class="tick" aria-hidden="true">✓</span>' + T.esc(T.templates[k].label) + '</button>').join('') +
      '</div><span class="muted" style="font-size:13px">This gives you a starter menu. You can change everything on the next screen.</span></div>' +
      '<div class="row"><button class="btn btn-lime btn-big">Create & build the menu</button>' + (S.events.some((e) => e.can.orders) ? '<a class="btn btn-soft" href="host.html">Cancel</a>' : '') + '</div>' +
      '</form></div>';
    T.$$('#n-types .type-chip').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k, i = S.newTypes.indexOf(k);
      if (i >= 0) S.newTypes.splice(i, 1); else S.newTypes.push(k);
      b.setAttribute('aria-pressed', String(i < 0));
    }));
    T.$('#new-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = T.$('#new-form .btn-lime'); btn.disabled = true; btn.textContent = 'Creating…';
      let menu = [];
      S.newTypes.forEach((k) => { menu = T.addTemplate(menu, k); });
      try {
        const r = await T.api('createEvent', { event: {
          title: T.$('#n-title').value, headline: T.$('#n-head').value || T.$('#n-title').value,
          closeAt: T.$('#n-close').value, startAt: T.$('#n-start').value, vibe: 0, menu: menu, settings: { festive: T.$('#n-fest').value }
        } });
        location.href = 'menu.html?event=' + encodeURIComponent(r.id) + '&fresh=1';
      } catch (err) { T.toast(err.message, true); btn.disabled = false; btn.textContent = 'Create & build the menu'; }
    });
  }

  /* ───── dashboard ───── */
  function tallies() {
    const d = S.data, ev = d.event;
    const lines = [], max = Math.max(1, ...Object.values(d.counts || {}));
    ev.menu.forEach((sec) => { sec.items.forEach((it) => { lines.push({ sec: sec.name, it: it, n: d.counts[sec.name + '|' + it] || 0 }); }); });
    return { lines: lines, max: max };
  }

  function orderText() {
    const d = S.data, ev = d.event;
    let out = 'Order for ' + ev.title + '\n';
    ev.menu.forEach((sec) => {
      const got = sec.items.map((it) => [it, d.counts[sec.name + '|' + it] || 0]).filter((x) => x[1] > 0);
      if (got.length) out += '\n' + sec.name + '\n' + got.map((x) => x[0] + ' × ' + x[1]).join('\n') + '\n';
    });
    const notes = d.responses.filter((r) => r.note && r.picks);
    if (notes.length) out += '\nNotes\n' + notes.map((r) => T.firstName(r.name) + ': ' + r.note).join('\n') + '\n';
    return out.trim();
  }

  function nudgeText() {
    const p = S.data.pending;
    if (!p.length) return '';
    return p.map((n) => '@' + T.firstName(n)).join(' ') + ', the menu for ' + S.data.event.title + ' is waiting for you! Pick yours' +
      (S.data.event.closeAt ? ' before ' + T.fmtTime(S.data.event.closeAt) : '') + ': ' + siteUrl(S.data.event.id);
  }

  function render() {
    const d = S.data, ev = d.event, can = ev.can;
    const tl = tallies();
    const colors = ['#9DCC2F', '#FF7AA8', '#FFD23F', '#7FD3E8'];
    const others = S.events.filter((e) => e.can.orders || e.can.custom || e.can.menu);
    let bars = '';
    ev.menu.forEach((sec, si) => {
      if (!sec.items.length) return;
      bars += '<h3 style="font-size:17px;font-weight:600;color:var(--teal);padding-top:6px">' + T.esc(sec.name) + '</h3>';
      sec.items.forEach((it) => {
        const n = d.counts[sec.name + '|' + it] || 0;
        bars += '<div class="bar-row"><span class="lbl">' + T.esc(it) + '</span><div class="bar" role="img" aria-label="' + T.esc(it) + ': ' + n + '"><div style="width:' + Math.max(6, Math.round(n / tl.max * 100)) + '%;background:' + colors[si % 4] + '">' + n + '</div></div></div>';
      });
    });
    bars += '<div class="bar-row"><span class="lbl">Skipping all</span><div class="bar"><div style="width:' + Math.max(6, Math.round(d.skipping / tl.max * 100)) + '%;background:#C9D8DC">' + d.skipping + '</div></div></div>';

    const respRows = d.responses.filter((r) => r.picks).sort((a, b) => String(a.name).localeCompare(String(b.name))).map((r) => {
      const items = []; Object.keys(r.picks).forEach((s) => r.picks[s].forEach((x) => { if (x !== SKIP) items.push(x); }));
      return '<div class="person"><div class="who"><span class="avatar" style="background:' + T.avatarColor(r.key) + '">' + T.esc(T.initials(r.name)) + '</span><div class="stack" style="gap:0"><strong style="font-size:14px">' + T.esc(r.name) + (r.guest ? ' (guest)' : '') + '</strong>' +
        (r.note ? '<span class="muted" style="font-size:12px">“' + T.esc(r.note) + '”</span>' : '') + (r.pickedBy ? '<span class="muted" style="font-size:12px">Picked by ' + T.esc(r.pickedBy) + '</span>' : '') + '</div></div><span class="row" style="gap:10px;flex-wrap:nowrap"><span style="font-size:13px;font-weight:600">' + T.esc(items.length ? items.join(' · ') : 'Skipping') + '</span>' +
        (d.canPickFor && !r.guest ? '<a class="btn btn-soft btn-sm" href="index.html?event=' + encodeURIComponent(ev.id) + '&for=' + encodeURIComponent(r.key) + '">Change</a>' : '') + '</span></div>';
    }).join('');

    app.innerHTML =
      '<div class="stack" style="gap:24px">' +
      '<div class="row between" style="align-items:flex-end">' +
        '<div class="stack" style="gap:6px">' +
          (others.length > 1 ? '<label class="sr" for="ev-pick">Choose a party</label><select class="input" id="ev-pick" style="height:40px;max-width:360px;font-weight:600">' + others.map((e) => '<option value="' + T.esc(e.id) + '"' + (e.id === ev.id ? ' selected' : '') + '>' + T.esc(e.title) + (e.closed ? ' (closed)' : '') + '</option>').join('') + '</select>' : '<span class="muted" style="font-weight:600">' + T.esc(ev.title) + ' · hosted by ' + T.esc(ev.hostName) + '</span>') +
          '<h1 style="font-size:clamp(32px,4vw,46px)">Your party at a glance</h1>' +
        '</div>' +
        '<div class="row">' +
          '<span class="pill ' + (ev.closed ? 'pill-closed' : 'pill-open') + '">' + (ev.closed ? 'Orders closed' : 'Taking orders' + (ev.closeAt && ev.settings.autoClose ? ' until ' + T.esc(T.fmtTime(ev.closeAt)) : '')) + '</span>' +
          (can.orders ? '<button class="btn btn-ink" id="toggle-status">' + (ev.closed ? 'Reopen orders' : 'Close orders now') + '</button>' : '') +
          (d.perms.create ? '<a class="btn btn-soft" href="host.html?new=1">+ New party</a>' : '') +
        '</div>' +
      '</div>' +
      '<div class="cols">' +
        '<div class="col-main">' +
          '<div class="card stack" style="box-shadow:0 10px 0 #E9F5CF;gap:12px">' +
            '<div class="row between"><h2>What people are craving</h2><div class="row"><span class="muted" style="font-size:14px">' + d.answered + ' of ' + d.total + ' answered</span>' + (can.menu ? '<a class="btn btn-sun btn-sm" href="menu.html?event=' + encodeURIComponent(ev.id) + '">Edit menu</a>' : '') + '</div></div>' +
            (ev.menu.some((s) => s.items.length) ? bars : '<p class="muted">The menu is empty. ' + (can.menu ? '<a href="menu.html?event=' + encodeURIComponent(ev.id) + '">Build it now</a>.' : '') + '</p>') +
          '</div>' +
          budgetHtml() +
          '<div class="grid-auto" style="--min:290px;gap:20px">' +
            '<div class="card-ink stack" style="gap:12px"><div class="row between"><h2 style="font-size:22px">Order list</h2><button class="btn btn-lime btn-sm" id="copy-order">Copy</button></div>' +
              '<div class="order-box" id="order-text"></div><span style="font-size:13px;color:var(--mist)">Paste it into WhatsApp for the vendor.</span></div>' +
            '<div class="card stack" style="background:#FFF1BF;gap:12px"><div class="row between"><h2 style="font-size:22px">Still deciding</h2>' + (d.pending.length ? '<button class="btn btn-ghost btn-sm" id="copy-nudge">Copy reminder</button>' : '') + '</div>' +
              (d.pending.length || (d.pendingPeople || []).length ? '<div class="row" style="gap:6px">' + (d.canPickFor && d.pendingPeople.length
                ? d.pendingPeople.map((p) => '<a class="pill" style="background:#fff;text-decoration:none" href="index.html?event=' + encodeURIComponent(ev.id) + '&for=' + encodeURIComponent(p.key) + '" title="Pick for ' + T.esc(p.name) + '">' + T.esc(p.name) + ' <span aria-hidden="true">→</span></a>').join('') + d.pending.filter((n) => / \(guest\)$/.test(n)).map((n) => '<span class="pill" style="background:#fff">' + T.esc(n) + '</span>').join('')
                : d.pending.map((n) => '<span class="pill" style="background:#fff">' + T.esc(n) + '</span>').join('')) + '</div>' + (d.canPickFor ? '<span class="muted" style="font-size:13px">Busy? Tap a name to pick for them.</span>' : '') + '<div style="background:rgba(255,255,255,.7);border-radius:14px;padding:14px;font-size:14px;line-height:1.6;word-break:break-word" id="nudge-text"></div><span class="muted" style="font-size:13px">Paste it into Google Chat.</span>' : '<p style="margin:0;font-weight:600">Everyone has answered!</p>') +
            '</div>' +
          '</div>' +
          guestsHtml() +
          '<div class="card stack" style="gap:10px"><div class="row between"><h2 style="font-size:22px">All picks</h2><button class="btn btn-soft btn-sm" id="csv">Download CSV</button></div>' + (respRows || '<p class="muted" style="margin:0">No picks yet.</p>') + '</div>' +
        '</div>' +
        '<aside class="col-side">' + (can.custom ? customizeHtml() : '') + '</aside>' +
      '</div></div>';

    T.$('#order-text').textContent = orderText();
    const nt = T.$('#nudge-text'); if (nt) nt.textContent = nudgeText();
    T.$('#copy-order').onclick = () => T.copy(orderText());
    const cn = T.$('#copy-nudge'); if (cn) cn.onclick = () => T.copy(nudgeText());
    T.$('#csv').onclick = downloadCsv;
    const sel = T.$('#ev-pick'); if (sel) sel.onchange = () => loadEvent(sel.value).catch((e) => T.toast(e.message, true));
    const ts = T.$('#toggle-status'); if (ts) ts.onclick = async () => {
      ts.disabled = true;
      try { await T.api('updateEvent', { eventId: ev.id, patch: { status: ev.closed ? 'open' : 'closed' } }); T.toast(ev.closed ? 'Orders reopened' : 'Orders closed'); await loadEvent(ev.id, true); }
      catch (e) { T.toast(e.message, true); ts.disabled = false; }
    };
    if (can.custom) bindCustomize();
    bindGuests();
    bindBudget();
  }

  /* ───── budget ───── */
  function budgetHtml() {
    const d = S.data, ev = d.event;
    if (!(ev.can.menu || ev.can.orders)) return '';
    const edit = ev.can.menu;
    let rows = '';
    ev.menu.forEach((sec, si) => {
      if (!sec.items.length) return;
      rows += '<div style="padding:10px 0 4px;font-family:var(--display);font-weight:600;font-size:16px;color:var(--teal)">' + T.esc(sec.name) + '</div>';
      sec.items.forEach((it, ii) => {
        const n = d.counts[sec.name + '|' + it] || 0;
        const pr = sec.prices && sec.prices[it] != null ? sec.prices[it] : '';
        rows += '<div class="budget-row" data-qty="' + n + '" data-price="' + pr + '" style="display:grid;grid-template-columns:minmax(0,1fr) 56px 120px 96px;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid #F0F4F6;font-size:14px">' +
          '<span style="font-weight:600">' + T.esc(it) + '</span><span class="muted" style="text-align:right">× ' + n + '</span>' +
          (edit ? '<span style="display:flex;align-items:center;gap:4px"><span class="muted">₹</span><label class="sr" for="bp-' + si + '-' + ii + '">Price of ' + T.esc(it) + '</label><input class="input bp" id="bp-' + si + '-' + ii + '" data-sec="' + T.esc(sec.name) + '" data-item="' + T.esc(it) + '" type="number" min="0" step="1" inputmode="decimal" placeholder="price" value="' + pr + '" style="height:38px;padding:0 10px"></span>'
                : '<span style="text-align:right">' + (pr === '' ? '<span class="muted">no price</span>' : T.money(pr)) + '</span>') +
          '<strong class="sub" style="text-align:right">–</strong></div>';
      });
    });
    return '<div class="card stack" id="budget" style="gap:6px;box-shadow:0 10px 0 #FFF1BF">' +
      '<div class="row between"><div class="stack" style="gap:2px"><h2 style="font-size:22px">Budget</h2><span class="muted" style="font-size:13px">Price × how many people picked it. Only hosts see prices.</span></div>' +
      '<div class="stack" style="gap:0;align-items:flex-end"><span class="muted" style="font-size:13px;font-weight:600">Estimated total</span><span id="b-total" style="font-family:var(--display);font-weight:700;font-size:34px;line-height:1">₹0</span></div></div>' +
      '<div style="display:grid;grid-template-columns:minmax(0,1fr) 56px 120px 96px;gap:10px;font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;padding-top:8px"><span>Item</span><span style="text-align:right">Qty</span><span>Price each</span><span style="text-align:right">Cost</span></div>' +
      rows +
      '<div class="row between" style="padding-top:10px"><span class="muted" style="font-size:13px" id="b-meta"></span>' +
      (edit ? '<button class="btn btn-lime btn-sm" id="save-prices" disabled>Save prices</button>' : '') + '</div></div>';
  }

  function recalcBudget() {
    let total = 0, missing = 0;
    T.$$('#budget .budget-row').forEach((row) => {
      const qty = Number(row.dataset.qty);
      const inp = T.$('.bp', row);
      const raw = inp ? inp.value : row.dataset.price;
      const price = raw === '' || raw == null ? null : Number(raw);
      const sub = T.$('.sub', row);
      if (price == null) { sub.textContent = qty ? '–' : ''; if (qty) missing++; }
      else { sub.textContent = T.money(price * qty); total += price * qty; }
    });
    T.$('#b-total').textContent = T.money(total);
    const eating = Math.max(0, S.data.answered - S.data.skipping);
    T.$('#b-meta').textContent = (eating ? 'About ' + T.money(Math.round(total / eating)) + ' per person (' + eating + ' eating)' : 'No picks yet') + (missing ? ' · ' + missing + ' picked item' + (missing === 1 ? ' has' : 's have') + ' no price yet' : '');
  }

  function bindBudget() {
    if (!T.$('#budget')) return;
    recalcBudget();
    const save = T.$('#save-prices');
    T.$$('#budget .bp').forEach((inp) => inp.addEventListener('input', () => { recalcBudget(); S.dirty = true; if (save) save.disabled = false; }));
    if (save) save.onclick = async () => {
      const prices = {};
      T.$$('#budget .bp').forEach((inp) => { (prices[inp.dataset.sec] = prices[inp.dataset.sec] || {})[inp.dataset.item] = inp.value === '' ? '' : Number(inp.value); });
      save.disabled = true; save.textContent = 'Saving…';
      try { await T.api('updateEvent', { eventId: S.data.event.id, patch: { prices: prices } }); S.dirty = false; T.toast('Prices saved'); await loadEvent(S.data.event.id, true); }
      catch (err) { T.toast(err.message, true); save.disabled = false; save.textContent = 'Save prices'; }
    };
  }

  function teamForGuests() {
    return S.data.responses.filter((r) => !r.guest && !r.noAccount && r.key.indexOf('@') > 0).map((r) => ({ key: r.key, name: r.name })).sort((a, b) => a.name.localeCompare(b.name));
  }

  /* ───── guests ───── */
  function guestsHtml() {
    const d = S.data, ev = d.event;
    if (!ev.can.orders) return '';
    const gs = d.responses.filter((r) => r.guest);
    const head = '<div class="row between"><div class="stack" style="gap:2px"><h2 style="font-size:22px">Guests</h2><span class="muted" style="font-size:13px">' +
      (ev.settings.allowGuests ? ({ everyone: 'Everyone', chosen: 'Only ' + ((ev.settings.guestAllow || []).length) + ' chosen people', host: 'Only hosts' }[ev.settings.guestMode || 'everyone']) + ' can add guests' + (ev.settings.guestMode === 'host' ? '' : ' (' + (ev.settings.guestLimit > 1 ? 'up to ' + ev.settings.guestLimit : 'one') + ' each)') + '. ' + (Number(ev.settings.guestCap) > 0 ? gs.length + ' of ' + ev.settings.guestCap + ' guest spots used. ' : 'No total limit. ') + 'Change this in Customize.' : 'Guests are turned off for this party, so they’re hidden and not in the order. Turn them back on in Customize.') + '</span></div>' +
      (gs.length && ev.settings.allowGuests ? '<button class="btn btn-danger btn-sm" id="rm-all-guests">Remove all guests</button>' : '') + '</div>';
    if (!ev.settings.allowGuests) return '<div class="card stack" style="gap:10px">' + head + '</div>';
    const rows = gs.map((r) => {
      const items = []; if (r.picks) Object.keys(r.picks).forEach((k) => r.picks[k].forEach((x) => { if (x !== SKIP) items.push(x); }));
      return '<div class="person"><div class="who"><span class="avatar" style="background:' + T.avatarColor(r.key) + '">' + T.esc(T.initials(r.name)) + '</span><div class="stack" style="gap:0"><strong style="font-size:14px">' + T.esc(r.name) + '</strong><span class="muted" style="font-size:12px">Added by ' + T.esc(r.addedBy || 'someone') + ' · ' + T.esc(r.picks ? (items.length ? items.join(' · ') : 'Skipping') : 'No pick yet') + '</span></div></div>' +
        '<button class="btn btn-danger btn-sm" data-rm-guest="' + T.esc(r.key) + '" data-name="' + T.esc(r.name) + '">Remove</button></div>';
    }).join('');
    return '<div class="card stack" style="gap:10px">' + head + (rows || '<p class="muted" style="margin:0">No guests yet.</p>') + '</div>';
  }

  function bindGuests() {
    const ev = S.data.event;
    T.$$('[data-rm-guest]').forEach((b) => b.onclick = async () => {
      if (!window.confirm('Remove ' + b.dataset.name + ' from this party? Their pick comes off the order.')) return;
      b.disabled = true;
      try { await T.api('removeGuest', { eventId: ev.id, key: b.dataset.rmGuest }); T.toast(b.dataset.name + ' removed'); await loadEvent(ev.id, true); }
      catch (err) { T.toast(err.message, true); b.disabled = false; }
    });
    const all = T.$('#rm-all-guests'); if (all) all.onclick = async () => {
      if (!window.confirm('Remove every guest from this party? Their picks come off the order.')) return;
      all.disabled = true;
      try { const r = await T.api('removeAllGuests', { eventId: ev.id }); T.toast(r.removed + ' guest' + (r.removed === 1 ? '' : 's') + ' removed'); await loadEvent(ev.id, true); }
      catch (err) { T.toast(err.message, true); all.disabled = false; }
    };
  }

  /* ───── customize ───── */
  function customizeHtml() {
    const ev = S.data.event, st = ev.settings;
    const tog = (k, label) => '<button type="button" class="toggle" role="switch" data-k="' + k + '" aria-checked="' + (k === 'fx' || k === 'games' || k === 'scene3d' ? st[k] !== false : !!st[k]) + '"><span>' + label + '</span><span class="switch" aria-hidden="true"></span></button>';
    const base = T.themeColors(S.fest, S.vibe), col = (k) => (T.isHex(S.colors[k]) ? S.colors[k] : null);
    const inkRow = (k, label) => '<label class="row between" style="flex-wrap:nowrap;min-height:44px;font-size:14px"><span>' + label + '</span><select class="input" data-ink="' + k + '" style="width:150px;height:40px">' +
      [['', 'Automatic'], ['#FFFFFF', 'White'], ['#1A353C', 'Dark teal'], ['#000000', 'Black']].map((o) => '<option value="' + o[0] + '"' + ((S.colors[k] || '') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></label>';
    const colorRow = (k, label, val) => '<label class="row between" style="flex-wrap:nowrap;min-height:44px;font-size:14px"><span>' + label + '</span><input type="color" data-col="' + k + '" value="' + val + '" style="width:52px;height:36px;border:1.5px solid var(--line);border-radius:10px;padding:2px;background:#fff;cursor:pointer"></label>';
    return '<form class="card stack" id="cust" style="box-shadow:0 10px 0 #FFE3EE;gap:16px">' +
      '<div class="stack" style="gap:4px"><h2 style="font-size:22px">Customize this party</h2><span class="muted" style="font-size:13px">Changes show on the team page after you save.</span></div>' +
      '<div class="field"><label for="c-title">Party name</label><input class="input" id="c-title" maxlength="80" value="' + T.esc(ev.title) + '"></div>' +
      '<div class="field"><label for="c-head">Headline</label><input class="input" id="c-head" maxlength="140" value="' + T.esc(ev.headline) + '"><span class="muted" style="font-size:12px">Put *stars* around words to make them pop.</span></div>' +
      '<div class="field"><label for="c-close">Orders close</label><input class="input" type="datetime-local" id="c-close" value="' + T.esc(ev.closeAt) + '"></div>' +
      '<div class="field"><label for="c-start">Party starts</label><input class="input" type="datetime-local" id="c-start" value="' + T.esc(ev.startAt) + '"></div>' +
      '<div class="stack" style="gap:8px"><div class="row between"><span class="label">Festive theme</span><span class="muted" style="font-size:13px;font-weight:600" id="fest-name">' + T.esc(T.festiveOf(S.fest).label) + '</span></div>' +
      '<label class="sr" for="c-fest">Festive theme</label><select class="input" id="c-fest" style="height:46px">' + T.festiveOptions(S.fest) + '</select>' +
      '<div class="field" style="margin-top:6px"><label for="c-greet">Greeting <span class="muted" style="font-weight:400">(shown at the top of the team page)</span></label><input class="input" id="c-greet" maxlength="60" value="' + T.esc(st.greeting || '') + '" placeholder="' + T.esc(T.greetingFor(S.fest)) + '"><span class="muted" style="font-size:12px">Leave empty to use the festival’s greeting. Example: Happy 5 years, Siddharth! 🏆</span></div>' +
      '<span class="muted" style="font-size:12px">Adds the festival’s colours, animations, greeting and game to the team page.</span>' +
      tog('fx', 'Festive animations') + tog('scene3d', '3D festive corner') + tog('games', 'Games (spin, catch, scratch card)') + '</div>' +
      '<div class="stack" style="gap:8px" id="vibe-wrap"' + (S.fest !== 'none' ? ' hidden' : '') + '><div class="row between"><span class="label">Party vibe</span><span class="muted" style="font-size:13px;font-weight:600" id="vibe-name">' + T.esc(T.vibes[S.vibe][0]) + '</span></div>' +
      '<div class="swatches">' + T.vibes.map((v, i) => '<button type="button" class="swatch" data-v="' + i + '" aria-label="' + T.esc(v[0]) + '" aria-pressed="' + (i === S.vibe) + '" style="background:' + v[1] + '"></button>').join('') + '</div></div>' +
      '<details id="colors" class="stack"' + (Object.keys(S.colors).length ? ' open' : '') + ' style="border-top:1px solid #F0F4F6;padding-top:8px"><summary style="cursor:pointer;font-weight:600;font-size:14px;min-height:36px;display:flex;align-items:center">Colours <span class="muted" style="font-weight:400;margin-left:6px">(optional)</span></summary>' +
        colorRow('c1', 'Buttons and highlights', col('c1') || base.c1) + colorRow('c2', 'Second accent', col('c2') || base.c2) + colorRow('bg', 'Page background', col('bg') || '#1A353C') + colorRow('fg', 'Page text', col('fg') || '#FFFFFF') +
        inkRow('c1ink', 'Text on buttons') + inkRow('c2ink', 'Text on greeting sticker') +
        '<p id="col-warn" class="pill" style="margin:4px 0 0;background:#FFF4D6;color:#6B4E00" hidden></p>' +
        '<button type="button" class="btn btn-soft btn-sm" id="col-reset" style="align-self:flex-start;margin-top:6px">Reset to theme colours</button>' +
        '<span class="muted" style="font-size:12px">Text on buttons switches between white and dark automatically so it stays readable.</span></details>' +
      '<div class="stack" style="gap:8px"><span class="muted" style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;margin-top:6px">Preview of the team page</span>' +
      '<div class="vibe-preview"><span aria-hidden="true" style="position:absolute;top:10px;right:16px;width:10px;height:14px;background:var(--c1);transform:rotate(25deg)"></span><span aria-hidden="true" style="position:absolute;top:34px;right:46px;width:8px;height:8px;border-radius:50%;background:var(--c2)"></span>' +
      '<span id="prev-sticker" style="align-self:flex-start;background:var(--c2-fill);color:var(--c2-ink);font-family:var(--display);font-weight:600;font-size:11px;padding:3px 10px;border-radius:999px;transform:rotate(-2deg)">' + T.esc((st.greeting || '').trim() || T.greetingFor(S.fest)) + '</span><span id="prev-icon" aria-hidden="true" style="position:absolute;bottom:12px;right:16px;font-size:34px">' + T.esc(S.fest !== 'none' ? T.festiveOf(S.fest).icon : '') + '</span>' +
      '<span style="font-family:var(--display);font-weight:700;font-size:19px;line-height:1.15;max-width:230px" id="prev-head"></span>' +
      '<span style="align-self:flex-start;background:var(--c1-fill);color:var(--c1-ink);font-family:var(--display);font-weight:600;font-size:13px;padding:7px 14px;border-radius:999px">Count me in!</span></div></div>' +
      '<div class="stack" style="gap:0">' + tog('allowGuests', 'Let people add guests') +
      '<div class="stack" id="guest-opts" style="gap:10px;padding:6px 0 10px;border-bottom:1px solid #F0F4F6">' +
        '<div class="field"><label for="c-gmode" style="font-size:14px;font-weight:400">Who can add guests</label><select class="input" id="c-gmode" style="height:42px">' +
          [['everyone', 'Everyone'], ['chosen', 'Only people I choose'], ['host', 'Only hosts']].map((o) => '<option value="' + o[0] + '"' + ((st.guestMode || 'everyone') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div>' +
        '<div class="stack" id="c-gallow-wrap" style="gap:6px"' + (st.guestMode === 'chosen' ? '' : ' hidden') + '><span style="font-size:13px" class="muted">Tap people who may add a guest:</span><div class="row" id="c-gallow" style="gap:6px;max-height:180px;overflow:auto">' +
          teamForGuests().map((p) => '<button type="button" class="pill" data-allow="' + T.esc(p.key) + '" aria-pressed="' + ((st.guestAllow || []).indexOf(p.key) >= 0) + '" style="border:1.5px solid var(--line);cursor:pointer">' + T.esc(p.name) + '</button>').join('') + '</div></div>' +
        '<div class="row between" style="flex-wrap:nowrap"><label for="c-gcap" style="font-size:14px">Total guests for this party <span class="muted" style="font-size:12px">(blank = no limit)</span></label><input class="input" id="c-gcap" type="number" min="0" max="500" inputmode="numeric" placeholder="∞" value="' + (Number(st.guestCap) > 0 ? Number(st.guestCap) : '') + '" style="width:80px;height:40px"></div>' +
        '<div class="row between" style="flex-wrap:nowrap"><label for="c-glimit" style="font-size:14px">Guests each person can add</label><select class="input" id="c-glimit" style="width:80px;height:40px">' + [1, 2, 3, 4, 5].map((n) => '<option' + (Number(st.guestLimit || 1) === n ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div>' +
        '<span class="muted" style="font-size:12px">Hosts and admins can always add a guest.</span>' +
      '</div>' + tog('showBoard', 'Show the party board to everyone') + tog('autoClose', 'Close orders automatically at closing time') + tog('allowNote', 'Let people add a short note') + '</div>' +
      '<button class="btn btn-lime">Save changes</button>' +
      '<button type="button" class="btn btn-danger btn-sm" id="del-ev" style="align-self:flex-start">Delete this party</button>' +
      '</form>';
  }

  function bindCustomize() {
    const ev = S.data.event;
    S.dirty = false;
    T.$('#cust').addEventListener('input', () => { S.dirty = true; });
    T.$('#cust').addEventListener('click', (e) => { if (e.target.closest('.swatch, .toggle')) S.dirty = true; });
    const prev = () => { T.$('#prev-head').innerHTML = T.esc(T.$('#c-head').value || ev.title).replace(/\*(.+?)\*/g, '<span style="color:var(--c1)">$1</span>'); };
    prev();
    T.$('#c-head').addEventListener('input', prev);
    T.$$('#cust .swatch').forEach((b) => b.addEventListener('click', () => {
      S.vibe = Number(b.dataset.v); T.applyTheme(S.fest, S.vibe, S.colors);
      T.$$('#cust .swatch').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      T.$('#vibe-name').textContent = T.vibes[S.vibe][0];
    }));
    T.$('#c-fest').addEventListener('change', (e) => {
      S.fest = e.target.value; S.dirty = true;
      const f = T.festiveOf(S.fest);
      T.$('#fest-name').textContent = f.label;
      T.$('#vibe-wrap').hidden = S.fest !== 'none';
      T.$('#c-greet').placeholder = T.greetingFor(S.fest);
      T.$('#prev-sticker').textContent = T.$('#c-greet').value.trim() || T.greetingFor(S.fest);
      T.$('#prev-icon').textContent = S.fest !== 'none' ? f.icon : '';
      // pickers follow the new theme unless the host chose their own colours
      const b2 = T.themeColors(S.fest, S.vibe);
      if (!T.isHex(S.colors.c1)) T.$('[data-col="c1"]').value = b2.c1;
      if (!T.isHex(S.colors.c2)) T.$('[data-col="c2"]').value = b2.c2;
      T.applyTheme(S.fest, S.vibe, S.colors); T.fxStart(S.fest, 0.3, T.$('[data-k="fx"]').getAttribute('aria-checked') === 'true');
    });
    T.$('#c-greet').addEventListener('input', (e) => { S.dirty = true; T.$('#prev-sticker').textContent = e.target.value.trim() || T.greetingFor(S.fest); });
    const checkColors = () => {
      const bg = T.$('[data-col="bg"]').value, fg = T.$('[data-col="fg"]').value, w = T.$('#col-warn');
      const ratio = T.contrast(bg, fg);
      w.hidden = ratio >= 4.5;
      w.textContent = 'Page text is hard to read on this background (contrast ' + ratio.toFixed(1) + ':1). Pick a lighter text or darker background.';
    };
    T.$$('[data-col]').forEach((inp) => inp.addEventListener('input', () => {
      S.colors[inp.dataset.col] = inp.value; S.dirty = true;
      T.applyTheme(S.fest, S.vibe, S.colors); checkColors();
    }));
    T.$$('[data-ink]').forEach((sel) => sel.addEventListener('change', () => {
      if (sel.value) S.colors[sel.dataset.ink] = sel.value; else delete S.colors[sel.dataset.ink];
      S.dirty = true; T.applyTheme(S.fest, S.vibe, S.colors);
    }));
    checkColors();
    T.$('#col-reset').addEventListener('click', () => {
      S.colors = {}; S.dirty = true;
      const b2 = T.themeColors(S.fest, S.vibe);
      T.$('[data-col="c1"]').value = b2.c1; T.$('[data-col="c2"]').value = b2.c2; T.$('[data-col="bg"]').value = '#1A353C'; T.$('[data-col="fg"]').value = '#FFFFFF'; T.$$('[data-ink]').forEach((x) => { x.value = ''; });
      T.applyTheme(S.fest, S.vibe, S.colors); checkColors();
    });
    T.$$('#cust .toggle').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-checked', String(b.getAttribute('aria-checked') !== 'true'))));
    const gm = T.$('#c-gmode'); gm.addEventListener('change', () => { T.$('#c-gallow-wrap').hidden = gm.value !== 'chosen'; });
    T.$$('#c-gallow [data-allow]').forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); S.dirty = true; }));
    T.$('#cust').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = T.$('#cust .btn-lime'); btn.disabled = true; btn.textContent = 'Saving…';
      const settings = {}; T.$$('#cust .toggle').forEach((b) => { settings[b.dataset.k] = b.getAttribute('aria-checked') === 'true'; });
      settings.guestLimit = Number(T.$('#c-glimit').value);
      settings.festive = S.fest;
      settings.colors = S.colors;
      settings.greeting = T.$('#c-greet').value.trim();
      if (T.contrast(T.$('[data-col="bg"]').value, T.$('[data-col="fg"]').value) < 3 && !window.confirm('The page text will be hard to read with these colours. Save anyway?')) { btn.disabled = false; btn.textContent = 'Save changes'; return; }
      settings.guestCap = T.$('#c-gcap').value === '' ? 0 : Number(T.$('#c-gcap').value);
      settings.guestMode = T.$('#c-gmode').value;
      settings.guestAllow = T.$$('#c-gallow [data-allow]').filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.allow);
      if (settings.guestMode === 'chosen' && !settings.guestAllow.length) { T.toast('Pick at least one person who can add guests, or choose another option.', true); btn.disabled = false; btn.textContent = 'Save changes'; return; }
      try {
        await T.api('updateEvent', { eventId: ev.id, patch: { title: T.$('#c-title').value, headline: T.$('#c-head').value, closeAt: T.$('#c-close').value, startAt: T.$('#c-start').value, vibe: S.vibe, settings: settings } });
        T.toast('Saved! The team page is updated.');
        S.events = await T.api('events');
        await loadEvent(ev.id, true);
      } catch (err) { T.toast(err.message, true); btn.disabled = false; btn.textContent = 'Save changes'; }
    });
    T.$('#del-ev').addEventListener('click', async () => {
      if (!window.confirm('Delete “' + ev.title + '” and everyone’s picks? This can’t be undone.')) return;
      try { await T.api('deleteEvent', { eventId: ev.id }); location.href = 'host.html'; }
      catch (err) { T.toast(err.message, true); }
    });
  }

  function downloadCsv() {
    const d = S.data, ev = d.event;
    const q = (s) => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
    const head = ['Name', 'Guest'].concat(ev.menu.map((s) => s.name)).concat(['Note']);
    const rows = d.responses.map((r) => [r.name, r.guest ? 'Yes' : ''].concat(ev.menu.map((s) => (r.picks && r.picks[s.name] ? r.picks[s.name].join(', ') : (r.picks ? '' : 'Still deciding')))).concat([r.note]));
    const csv = [head].concat(rows).map((r) => r.map(q).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }));
    a.download = ev.title.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '-picks.csv';
    a.click();
  }

  setInterval(() => { if (S.data && S.data.event && !document.hidden && !S.dirty) loadEvent(S.data.event.id, true).catch(() => {}); }, 30000);
})();
