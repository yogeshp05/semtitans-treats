/* Team page: sign in, pick from the host's menu, see the party board */
(function () {
  const S = { data: null, editKey: null, sel: {}, note: '', mode: 'pick', busy: false };
  const card = T.$('#main-card');
  const SKIP = 'Skip';

  T.applyVibe(0);
  T.fxStart('none');

  /** "We got our *first* win" → highlighted words between asterisks */
  const headlineHtml = (h) => T.esc(h || 'Party time!').replace(/\*(.+?)\*/g, '<span class="hl">$1</span>');

  const summary = (picks) => {
    if (!picks) return null;
    const items = [];
    Object.keys(picks).forEach((s) => picks[s].forEach((x) => { if (x !== SKIP) items.push(x); }));
    return items.length ? items.join(' · ') : 'Skipping';
  };
  const me = () => S.data && S.data.user;
  const rowFor = (key) => S.data.responses.find((r) => r.key === key);

  /* ───── welcome (signed out) ───── */
  function welcome() {
    T.header({ page: 'team' });
    card.innerHTML =
      '<div class="row between pop" style="gap:24px">' +
      '<div class="stack" style="gap:8px;flex:1 1 360px"><h2 style="font-size:32px">Hey there, snack lover!</h2>' +
      '<p class="muted" style="margin:0;font-size:16px;line-height:1.5">Sign in with your Semtitans account so we know it’s you. Only you can change your own pick.</p></div>' +
      '<div class="signin"></div></div>';
    T.renderSignIn(T.$('.signin', card), load);
  }
  T.onAuthError = (err) => { T.toast(err.message, true); S.data = null; welcome(); };

  /* ───── data ───── */
  async function load(quiet) {
    if (!quiet) T.loading(card, 'Fetching the party…');
    try {
      const data = await T.api('event', { eventId: T.param('event') || undefined });
      S.data = data;
      if (!S.editKey) S.editKey = data.user.email;
      T.header({ page: 'team', user: data.user, perms: data.perms });
      if (!data.event) return noEvent();
      const st = data.event.settings, fk = st.festive || 'none';
      T.applyTheme(fk, data.event.vibe, st.colors);
      const fxSig = fk + '|' + (st.fx !== false);
      if (S.fxKey !== fxSig) { S.fxKey = fxSig; T.fxStart(fk, 1, st.fx !== false); }
      S.games = st.games !== false;
      // 3D festive corner
      const sc = st.scene3d !== false && T.scene3dFor(fk);
      T.$('#corner').hidden = !sc;
      if (sc) { T.$('#corner-title').textContent = sc.title; T.$('#corner-sub').textContent = sc.sub; T.scene3d(T.$('#corner-stage'), fk); } else T.scene3dStop();
      renderFun();
      renderHero();
      const forKey = !quiet && T.param('for');
      if (forKey && data.responses.some((r) => r.key === forKey && r.editable)) { S.editKey = forKey; history.replaceState(null, '', 'index.html?event=' + encodeURIComponent(data.event.id)); startEdit(forKey); }
      else if (!quiet || (data.event.closed && S.mode === 'pick')) startEdit(S.editKey, true);
      else if (S.mode === 'done') {
        // only redraw the "done" card if the pick changed, so a half-scratched card isn't reset
        const r = rowFor(S.editKey), sig = JSON.stringify([r && r.picks, r && r.note, r && r.pickedBy, data.event.closed]);
        if (sig !== S.doneSig) renderCard();
      }
      renderBoard();
    } catch (err) {
      if (err.code === 'signin' || err.code === 'domain' || err.code === 'left') return;
      if (!quiet) T.errorBox(card, err);
    }
  }

  function noEvent() {
    T.$('#headline').innerHTML = 'No party <span class="hl">right now</span>';
    T.$('#subline').textContent = 'When someone plans the next one, it will show up here.';
    T.$('#badge-wrap').hidden = true;
    T.$('#board-wrap').hidden = true;
    const p = S.data.perms;
    card.innerHTML = '<div class="stack pop"><h2 style="font-size:30px">Nothing on the menu yet</h2><p class="muted" style="margin:0">Check back soon.</p>' +
      (p.create ? '<a class="btn btn-lime" style="align-self:flex-start" href="host.html?new=1">Plan a party</a>' : '') + '</div>';
  }

  function renderHero() {
    const d = S.data, ev = d.event;
    T.$('#headline').innerHTML = headlineHtml(ev.headline);
    const host = T.firstName(ev.hostName);
    const close = T.fmtTime(ev.closeAt), start = T.fmtTime(ev.startAt);
    T.$('#subline').innerHTML = ev.closed
      ? T.esc(host) + ' is hosting <strong>' + T.esc(ev.title) + '</strong>. Orders are closed now' + (start ? '. See you at <strong>' + T.esc(start) + '</strong>!' : '.')
      : T.esc(host) + ' is hosting <strong>' + T.esc(ev.title) + '</strong>. Pick from the menu' + (close ? ' before <strong>' + T.esc(close) + '</strong>' : '') + '.' + (start ? ' We eat at <strong>' + T.esc(start) + '</strong>.' : '');
    const ft = T.festiveOf(ev.settings.festive);
    const greet = (ev.settings.greeting || '').trim() || T.greetingFor(ev.settings.festive);
    const stk = T.$('#sticker');
    if (stk.textContent !== greet) { stk.textContent = greet; stk.classList.remove('greet-in'); void stk.offsetWidth; stk.classList.add('greet-in'); }
    T.$('#status-pill').hidden = !ev.closed;
    T.$('#badge-deco').textContent = ft.badge || '';
    T.$('#badge-wrap').hidden = false;
    T.$('#answered').textContent = d.answered;
    T.$('#answered-of').innerHTML = 'of ' + d.total + ' snackers<br>are in';
    document.title = ev.title + ' – Semtitans Treats';
  }

  /* ───── pick / done ───── */
  function startEdit(key, fromLoad) {
    const r = rowFor(key);
    S.editKey = key;
    S.sel = {};
    S.note = r ? r.note || '' : '';
    S.touched = false;
    if (r && r.picks) Object.keys(r.picks).forEach((k) => { S.sel[k] = r.picks[k].slice(); });
    const answered = r && r.picks;
    S.mode = (answered && fromLoad) || (S.data.event.closed && !(r && r.editable)) ? 'done' : 'pick';
    renderCard();
    if (!fromLoad) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderCard() {
    const d = S.data, ev = d.event, u = me();
    const r = rowFor(S.editKey);
    const isGuest = S.editKey.indexOf('guest:') === 0;
    const other = S.editKey !== u.email;
    const who = isGuest ? (r ? r.name : 'your guest') : (S.editKey === u.email ? u.name : (r ? r.name : S.editKey));
    if (S.mode === 'done') {
      const sum = r && r.picks ? summary(r.picks) : null;
      card.innerHTML = '<div class="stack pop" style="align-items:center;text-align:center;gap:12px;padding:8px 0">' +
        '<div class="row" aria-hidden="true" style="gap:8px"><span style="width:14px;height:14px;border-radius:50%;background:var(--pink)"></span><span style="width:14px;height:14px;background:var(--sun);transform:rotate(45deg)"></span><span style="width:14px;height:14px;border-radius:50%;background:var(--c1)"></span></div>' +
        (sum
          ? '<h2 style="font-size:42px">' + (other ? T.esc(T.firstName(who)) + ' is all set!' : 'Woohoo, ' + T.esc(T.firstName(who)) + '!') + '</h2>' +
            '<p class="muted" style="margin:0;font-size:18px;max-width:520px;line-height:1.5">' + (sum === 'Skipping' ? 'Skipping this one. See you at the party anyway!' : 'Locked in: <strong style="color:var(--ink)">' + T.esc(sum) + '</strong>' + (r.note ? ', plus “' + T.esc(r.note) + '”' : '') + '. See you at the party!') + '</p>'
          : '<h2 style="font-size:36px">' + (other ? T.esc(T.firstName(who)) + ' hasn’t picked yet' : 'Orders are closed') + '</h2><p class="muted" style="margin:0;font-size:17px">You didn’t pick anything this time. Ask ' + T.esc(T.firstName(ev.hostName)) + ' if you still want something.</p>') +
        (sum && r.pickedBy && !other ? '<p class="pill" style="margin:0;background:#FFF1BF">' + T.esc(r.pickedBy === 'you' ? 'You' : r.pickedBy) + ' picked this for you' + (r.editable ? '. You can change it.' : '.') + '</p>' : '') +
        (sum && r.pickedBy && other ? '<p class="pill" style="margin:0;background:#FFF1BF">Picked by ' + T.esc(r.pickedBy) + '</p>' : '') +
        (S.games && sum && !other ? '<div id="scratch-wrap" class="stack" style="gap:6px;align-items:center;width:100%"></div>' : '') +
        '<div class="row" style="justify-content:center">' +
        (r && r.editable ? '<button class="btn btn-ghost" id="change">' + (sum ? 'Change ' + (other ? 'their' : 'my') + ' pick' : 'Pick for ' + T.esc(T.firstName(who))) + '</button>' : '') +
        (S.editKey !== u.email ? '<button class="btn btn-soft" id="back-me">Back to my pick</button>' : '') +
        '</div></div>';
      S.doneSig = JSON.stringify([r && r.picks, r && r.note, r && r.pickedBy, ev.closed]);
      const sw = T.$('#scratch-wrap'); if (sw) T.scratchCard(sw, ev.settings.festive, u.name, ev.id);
      const c = T.$('#change'); if (c) c.onclick = () => { S.mode = 'pick'; renderCard(); };
      const b = T.$('#back-me'); if (b) b.onclick = () => startEdit(u.email);
      return;
    }
    const counts = d.counts || {};
    let html = '<div class="stack pop" style="gap:24px"><div class="stack" style="gap:4px">' +
      '<h2 style="font-size:32px">' + (isGuest ? 'What would ' + T.esc(who) + ' like?' : S.editKey === u.email ? 'Hi ' + T.esc(T.firstName(u.name)) + '! What are you craving?' : 'Picking for ' + T.esc(who)) + '</h2>' +
      '<span class="muted" style="font-size:15px">Here’s the menu ' + T.esc(T.firstName(ev.hostName)) + ' set' + (isGuest && r && r.owner === u.email ? '. You added this guest, so you choose for them.' : other ? '. You’re picking on their behalf, and they’ll see it was you.' : '.') + '</span></div>';
    if (!ev.menu.length || !ev.menu.some((s) => s.items.length)) html += '<p class="muted">The host hasn’t added anything to the menu yet. Check back soon.</p>';
    ev.menu.forEach((sec, si) => {
      if (!sec.items.length) return;
      const chosen = S.sel[sec.name] || [];
      html += '<fieldset class="stack" style="gap:10px;border:none;padding:0;margin:0"><legend class="sec-head" style="padding:0;margin-bottom:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="display:inline">' + T.esc(sec.name) + '</h3> <span class="pill">' + (sec.multi ? 'Pick any' : 'Pick one') + '</span>' +
        (S.games && sec.items.length > 1 ? '<button type="button" class="spin-btn" data-spin="' + si + '" aria-label="Spin the wheel for ' + T.esc(sec.name) + '">🎡 Can’t decide? Spin</button>' : '') + '</legend><div class="items">';
      sec.items.concat([SKIP]).forEach((it) => {
        const n = counts[sec.name + '|' + it] || 0;
        html += '<button type="button" class="item' + (it === SKIP ? ' skip' : '') + '" aria-pressed="' + (chosen.indexOf(it) >= 0) + '" data-s="' + si + '" data-i="' + T.esc(it) + '"><strong>' + T.esc(it) + '</strong><small>' + (it === SKIP ? 'Not for me' : n + ' picked so far') + '</small></button>';
      });
      html += '</div></fieldset>';
    });
    if (ev.settings.allowNote) {
      html += '<div class="field"><label for="note">Anything to add? <span class="muted" style="font-weight:400">(optional)</span></label><input class="input" id="note" maxlength="160" placeholder="Less spicy, no onion, extra chutney…" value="' + T.esc(S.note) + '"></div>';
    }
    html += '<div class="row"><button class="btn btn-lime btn-big" id="submit">Count me in!</button>' +
      (r && r.picks ? '<button class="btn btn-soft" id="cancel">Cancel</button>' : '') +
      (isGuest ? '<button class="btn btn-danger btn-sm" id="rm-guest">Remove this guest</button>' : '') +
      '<span class="muted" style="font-size:14px">You can change it until orders close.</span></div></div>';
    card.innerHTML = html;

    T.$$('.item', card).forEach((b) => b.addEventListener('click', () => {
      const sec = ev.menu[Number(b.dataset.s)], it = b.dataset.i;
      let cur = (S.sel[sec.name] || []).slice();
      if (it === SKIP) cur = cur[0] === SKIP ? [] : [SKIP];
      else if (sec.multi) { cur = cur.filter((x) => x !== SKIP); const i = cur.indexOf(it); if (i >= 0) cur.splice(i, 1); else cur.push(it); }
      else cur = cur[0] === it ? [] : [it];
      S.sel[sec.name] = cur; S.touched = true;
      T.$$('.item[data-s="' + b.dataset.s + '"]', card).forEach((x) => x.setAttribute('aria-pressed', String(cur.indexOf(x.dataset.i) >= 0)));
    }));
    T.$$('[data-spin]', card).forEach((b) => b.addEventListener('click', () => {
      const si = Number(b.dataset.spin), sec = ev.menu[si];
      T.spinWheel(sec.name, sec.items, (it) => {
        let cur = (S.sel[sec.name] || []).filter((x) => x !== SKIP);
        if (sec.multi) { if (cur.indexOf(it) < 0) cur.push(it); } else cur = [it];
        S.sel[sec.name] = cur; S.touched = true;
        T.$$('.item[data-s="' + si + '"]', card).forEach((x) => x.setAttribute('aria-pressed', String(cur.indexOf(x.dataset.i) >= 0)));
        T.toast('The wheel picked ' + it + '!');
      });
    }));
    const note = T.$('#note'); if (note) note.addEventListener('input', () => { S.note = note.value; S.touched = true; });
    const cancel = T.$('#cancel'); if (cancel) cancel.onclick = () => { S.mode = 'done'; renderCard(); };
    const rg = T.$('#rm-guest'); if (rg) rg.onclick = async () => {
      if (!window.confirm('Remove ' + who + ' from this party? You won’t be able to add another guest.')) return;
      try { await T.api('removeGuest', { eventId: ev.id, key: S.editKey }); T.toast(who + ' removed'); S.editKey = u.email; await load(true); startEdit(u.email, true); }
      catch (err) { T.toast(err.message, true); }
    };
    T.$('#submit').addEventListener('click', submit);
  }

  async function submit() {
    if (S.busy) return;
    const any = Object.keys(S.sel).some((k) => S.sel[k].length);
    if (!any) return T.toast('Tap something on the menu first (or Skip).', true);
    S.busy = true;
    const btn = T.$('#submit'); btn.disabled = true; btn.textContent = 'Saving…';
    try {
      await T.api('savePick', { eventId: S.data.event.id, key: S.editKey, picks: S.sel, note: S.note });
      T.fxBurst();
      S.touched = false;
      await load(true);
      S.mode = 'done'; renderCard();
    } catch (err) {
      T.toast(err.message, true);
      btn.disabled = false; btn.textContent = 'Count me in!';
    } finally { S.busy = false; }
  }

  /* ───── games ───── */
  function renderFun() {
    const d = S.data, fun = T.$('#fun');
    fun.hidden = !d || !d.event || !S.games;
    if (fun.hidden) return;
    const gm = T.festiveOf(d.event.settings.festive).game || T.festive.none.game;
    T.$('#catch-title').textContent = gm.title.replace(/!$/, '');
    const lb = d.leaderboard || [];
    T.$('#leaderboard').innerHTML = lb.length
      ? lb.map((x, i) => '<div class="lb-row"><span class="rk">' + (['🥇', '🥈', '🥉'][i] || (i + 1)) + '</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + T.esc(x.name) + '</span><strong>' + x.score + '</strong></div>').join('')
      : '<p style="margin:0;color:var(--mist);font-size:14px">No scores yet. Be the first!</p>';
    T.$('#my-best').textContent = d.myBest ? 'Your best: ' + d.myBest : '';
  }
  T.$('#play-catch').addEventListener('click', () => {
    if (!S.data || !S.data.event) return;
    T.catchGame(S.data.event.settings.festive, async (score) => {
      try {
        const r = await T.api('saveScore', { eventId: S.data.event.id, score: score });
        S.data.leaderboard = r.leaderboard; S.data.myBest = r.myBest; renderFun();
        if (r.newBest && score > 0) T.toast('New personal best: ' + score + '!');
      } catch (err) { T.toast(err.message, true); }
    });
  });

  /* ───── party board ───── */
  function renderBoard() {
    const d = S.data, ev = d.event, u = me();
    const wrap = T.$('#board-wrap');
    const list = d.responses.slice().sort((a, b) => (b.mine - a.mine) || String(a.name).localeCompare(String(b.name)));
    wrap.hidden = list.length === 0;
    const gf = T.$('#guest-form');
    const g = d.guests || { allowed: false, used: 0, limit: 1 };
    const canAdd = g.allowed && !ev.closed;
    gf.hidden = !(canAdd && !g.full && !g.overLimit);
    const gn = T.$('#guest-note');
    gn.hidden = !(canAdd && (g.full || g.overLimit));
    gn.textContent = g.full ? 'The guest list for this party is full.' : g.limit === 1 ? 'You’ve added your guest for this party.' : 'You’ve added your ' + g.limit + ' guests for this party.';
    T.$('#guest-hint').textContent = 'Only for real guests joining us. ' + (g.host ? 'As host, you can add guests any time.' : (g.limit === 1 ? 'One guest per person.' : 'Up to ' + g.limit + ' guests per person.') + (g.cap ? ' ' + Math.max(0, g.cap - g.count) + ' of ' + g.cap + ' guest spots left.' : '') + ' The host can remove guests.');
    T.$('#board').innerHTML = list.map((r) => {
      const sum = summary(r.picks);
      const cls = sum ? (sum === 'Skipping' ? 'p skip' : 'p') : 'p wait';
      const tag = r.key === u.email ? 'You' : r.guest && r.owner === u.email ? 'Your guest' : '';
      const inner = '<span class="avatar" style="background:' + T.avatarColor(r.key) + '">' + T.esc(T.initials(r.name)) + '</span>' +
        '<span class="t"><span class="n">' + T.esc(r.name) + (r.guest ? ' (guest)' : r.noAccount ? ' (no company account)' : '') + '</span><span class="' + cls + '">' + T.esc(sum || 'Still deciding…') + (sum && r.pickedBy ? ' · by ' + T.esc(r.pickedBy) : '') + '</span></span>' +
        (tag ? '<span class="youtag">' + tag + '</span>' : (r.editable ? '<span class="youtag" style="background:var(--sun)">' + (sum ? 'Edit' : 'Pick') + '</span>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8FA8AE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Locked"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'));
      return r.editable
        ? '<button type="button" class="bcard' + (r.mine ? ' mine' : '') + '" data-key="' + T.esc(r.key) + '" aria-label="Change ' + T.esc(r.name) + '’s pick">' + inner + '</button>'
        : '<div class="bcard' + (r.mine ? ' mine' : '') + '">' + inner + '</div>';
    }).join('');
    T.$$('#board button.bcard').forEach((b) => b.addEventListener('click', () => startEdit(b.dataset.key)));
  }

  T.$('#guest-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = T.$('#guest-name');
    const name = input.value.trim();
    if (!name) return T.toast('Type your guest’s name first.', true);
    try {
      const g = await T.api('addGuest', { eventId: S.data.event.id, name: name });
      input.value = '';
      T.toast(name + ' added. Now pick for them!');
      await load(true);
      startEdit(g.key);
    } catch (err) { T.toast(err.message, true); }
  });

  // keep the board fresh while the page is open
  setInterval(() => { if (S.data && S.data.event && !document.hidden && !S.busy) load(true); }, 20000);

  if (T.token()) load(); else welcome();
})();
