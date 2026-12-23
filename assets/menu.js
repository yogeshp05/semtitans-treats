/* Menu builder: the host decides what guests can pick */
(function () {
  const app = T.$('#app');
  const S = { ev: null, menu: [], types: [], dirty: false, saving: false };
  const colors = ['#9DCC2F', '#FF7AA8', '#FFD23F', '#7FD3E8'];
  const tints = ['#E9F5CF', '#FFE3EE', '#FFF1BF', '#DDF1F7'];
  const hints = ['Masala Chai', 'Brownie', 'Cold Coffee', 'Spring Roll'];

  T.requireSignIn(app, start, { title: 'Host sign-in', text: 'Sign in to build your party menu.' });

  window.addEventListener('beforeunload', (e) => { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });

  async function start() {
    T.loading(app, 'Opening the menu…');
    try {
      const id = T.param('event');
      if (!id) { location.href = 'host.html'; return; }
      const d = await T.api('event', { eventId: id });
      T.header({ page: 'menu', user: d.user, perms: d.perms });
      if (!d.event || !d.event.can.menu) {
        app.innerHTML = '<div class="card stack" style="max-width:640px;margin:20px auto"><h2>Only the host can change this menu</h2><p class="muted" style="margin:0">Ask the host or a Super Admin if something needs to change.</p><a class="btn btn-soft" style="align-self:flex-start" href="index.html">Go to the team page</a></div>';
        return;
      }
      S.ev = d.event;
      S.menu = d.event.menu.length ? d.event.menu.map((s) => ({ name: s.name, multi: s.multi, items: s.items.slice(), prices: Object.assign({}, s.prices || {}) })) : [{ name: 'Menu', multi: false, items: [] }];
      S.types = T.detectTemplates(S.menu);
      T.applyTheme(d.event.settings.festive, d.event.vibe, d.event.settings.colors);
      render();
      if (T.param('fresh')) T.toast('Party created! Now shape the menu.');
    } catch (err) { if (err.code !== 'signin') T.errorBox(app, err); }
  }

  const change = (fn) => { fn(); S.dirty = true; render(); };

  function render() {
    const ev = S.ev;
    const focusId = document.activeElement && document.activeElement.id;
    const total = S.menu.reduce((n, s) => n + s.items.length, 0);
    let secs = '';
    S.menu.forEach((sec, i) => {
      secs += '<div class="card stack sec-card" style="--sec:' + colors[i % 4] + ';gap:14px">' +
        '<div class="row between">' +
          '<div class="field" style="flex:1 1 220px"><label for="sn-' + i + '" style="font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em">Section name</label>' +
          '<input class="input" id="sn-' + i + '" data-i="' + i + '" value="' + T.esc(sec.name) + '" maxlength="60" style="font-family:var(--display);font-size:20px;font-weight:600"></div>' +
          '<div class="row" style="gap:8px"><div class="seg" role="group" aria-label="How many can a guest pick in ' + T.esc(sec.name) + '">' +
            '<button type="button" data-multi="0" data-i="' + i + '" aria-pressed="' + !sec.multi + '">Pick one</button><button type="button" data-multi="1" data-i="' + i + '" aria-pressed="' + !!sec.multi + '">Pick any</button></div>' +
          '<button type="button" class="btn btn-danger btn-sm" data-delsec="' + i + '" aria-label="Remove section ' + T.esc(sec.name) + '">Remove</button></div>' +
        '</div>' +
        '<div class="row" style="gap:8px">' +
          (sec.items.length ? sec.items.map((it, j) => '<span class="chip-x" style="--tint:' + tints[i % 4] + '">' + T.esc(it) +
            '<label class="sr" for="pr-' + i + '-' + j + '">Price of ' + T.esc(it) + '</label><span style="font-size:13px;font-weight:600;margin-left:6px;opacity:.7">₹</span><input id="pr-' + i + '-' + j + '" data-price="' + i + ':' + j + '" type="number" min="0" step="1" inputmode="decimal" placeholder="price" value="' + (sec.prices && sec.prices[it] != null ? sec.prices[it] : '') + '" style="width:64px;height:30px;border:none;border-radius:8px;background:rgba(255,255,255,.7);padding:0 6px;font-size:13px;font-weight:600">' +
            '<button type="button" data-del="' + i + ':' + j + '" aria-label="Remove ' + T.esc(it) + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1A353C" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></span>').join('')
            : '<span class="muted" style="font-size:14px">No items yet. Add the first one below.</span>') +
        '</div>' +
        '<form class="row" data-add="' + i + '" style="gap:8px"><label class="sr" for="add-' + i + '">New item for ' + T.esc(sec.name) + '</label>' +
          '<input class="input" id="add-' + i + '" maxlength="80" placeholder="Add an item, e.g. ' + hints[i % 4] + '" style="flex:1 1 220px;border-style:dashed;border-radius:999px">' +
          '<button class="btn btn-ink">+ Add item</button></form>' +
        '</div>';
    });

    let preview = '';
    S.menu.forEach((sec) => {
      if (!sec.items.length) return;
      preview += '<div class="stack" style="gap:8px"><div class="row between" style="gap:6px"><strong style="font-size:14px">' + T.esc(sec.name) + '</strong><span class="muted" style="font-size:11px">' + (sec.multi ? 'pick any' : 'pick one') + '</span></div><div class="row" style="gap:6px">' +
        sec.items.map((it) => '<span class="mini-chip">' + T.esc(it) + '</span>').join('') + '<span class="mini-chip" style="background:#F0F4F6;border-color:#F0F4F6;color:var(--muted)">Skip</span></div></div>';
    });

    app.innerHTML =
      '<div class="stack" style="gap:24px">' +
      '<div class="row between" style="align-items:flex-end">' +
        '<div class="stack" style="gap:6px"><a href="host.html?event=' + encodeURIComponent(ev.id) + '" class="muted" style="font-weight:600;font-size:14px">← ' + T.esc(ev.title) + '</a>' +
        '<h1 style="font-size:clamp(32px,4vw,46px)">Build your party menu</h1>' +
        '<p class="muted" style="margin:0;max-width:620px;line-height:1.5">Pick the kind of party to start from a ready-made list, then add or remove anything. Add a price to each item to see your budget in Host view. Guests only see the items, never the prices.</p></div>' +
        '<button class="btn btn-lime btn-big" id="save"' + (S.saving ? ' disabled' : '') + '>' + (S.saving ? 'Saving…' : S.dirty ? 'Publish menu' : 'Menu is live') + '</button>' +
      '</div>' +
      '<div class="card stack" style="box-shadow:0 10px 0 #FFF1BF;gap:12px">' +
        '<div class="row" style="gap:10px;align-items:baseline"><h2 style="font-size:22px">What kind of party is it?</h2><span class="muted" style="font-size:14px">Pick as many as you like.</span></div>' +
        '<div class="row" style="gap:10px">' + Object.keys(T.templates).map((k) => '<button type="button" class="type-chip" data-type="' + k + '" aria-pressed="' + (S.types.indexOf(k) >= 0) + '"><span class="tick" aria-hidden="true">✓</span>' + T.esc(T.templates[k].label) + '</button>').join('') +
        '<button type="button" class="type-chip" id="clear" style="border-style:dashed">Start from an empty menu</button></div>' +
        '<span class="muted" style="font-size:13px">Each type adds its starter items. Sections with the same name are merged, and items you add yourself always stay.</span>' +
      '</div>' +
      '<div class="cols" style="gap:24px">' +
        '<div class="col-main" style="gap:16px">' + secs +
          '<button type="button" class="btn btn-soft" id="add-sec" style="min-height:60px;border:2px dashed #9DB1B6;font-family:var(--display);font-size:18px">+ Add a section (starters, desserts, drinks…)</button>' +
        '</div>' +
        '<aside class="col-side" style="align-items:center;gap:10px"><span class="muted" style="font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase">What guests will see</span>' +
          '<div class="phone"><div class="phone-screen"><div class="stack" style="gap:2px"><span style="font-family:var(--display);font-weight:700;font-size:22px">Hi there! What are you craving?</span><span class="muted" style="font-size:12px">' + total + ' item' + (total === 1 ? '' : 's') + ' on the menu</span></div>' +
          (preview || '<span class="muted" style="font-size:13px">Add some items and they’ll show up here.</span>') +
          (ev.settings.allowNote ? '<div style="height:38px;border-radius:12px;border:1.5px solid var(--line);font-size:12px;color:#6B7F84;display:flex;align-items:center;padding:0 12px">Anything to add?</div>' : '') +
          '<div style="height:44px;border-radius:999px;background:var(--c1);display:grid;place-items:center;font-family:var(--display);font-weight:600">Count me in!</div></div></div>' +
        '</aside>' +
      '</div></div>';

    // bindings
    T.$$('[data-type]').forEach((b) => b.addEventListener('click', () => change(() => {
      const k = b.dataset.type, on = S.types.indexOf(k) >= 0;
      if (on) { S.types = S.types.filter((x) => x !== k); S.menu = T.removeTemplate(S.menu, k, S.types); }
      else { S.types.push(k); S.menu = T.addTemplate(S.menu.filter((s) => s.items.length || s.name !== 'Menu'), k); }
      if (!S.menu.length) S.menu = [{ name: 'Menu', multi: false, items: [] }];
    })));
    T.$('#clear').onclick = () => {
      if (S.menu.some((s) => s.items.length) && !window.confirm('Clear the whole menu and start fresh?')) return;
      change(() => { S.types = []; S.menu = [{ name: 'Menu', multi: false, items: [] }]; });
    };
    T.$$('input[id^="sn-"]').forEach((inp) => inp.addEventListener('change', () => change(() => { S.menu[Number(inp.dataset.i)].name = inp.value.trim() || 'Menu'; })));
    T.$$('.seg button').forEach((b) => b.addEventListener('click', () => change(() => { S.menu[Number(b.dataset.i)].multi = b.dataset.multi === '1'; })));
    T.$$('[data-delsec]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.delsec);
      if (S.menu[i].items.length && !window.confirm('Remove “' + S.menu[i].name + '” and its ' + S.menu[i].items.length + ' items?')) return;
      change(() => { S.menu.splice(i, 1); if (!S.menu.length) S.menu = [{ name: 'Menu', multi: false, items: [] }]; });
    }));
    T.$$('[data-price]').forEach((inp) => inp.addEventListener('input', () => {
      const p = inp.dataset.price.split(':'), sec = S.menu[+p[0]], it = sec.items[+p[1]];
      sec.prices = sec.prices || {};
      if (inp.value === '') delete sec.prices[it]; else sec.prices[it] = Number(inp.value);
      S.dirty = true; const sv = T.$('#save'); if (sv) sv.textContent = 'Publish menu';
    }));
    T.$$('[data-del]').forEach((b) => b.addEventListener('click', () => change(() => { const p = b.dataset.del.split(':'); const sec = S.menu[+p[0]]; if (sec.prices) delete sec.prices[sec.items[+p[1]]]; sec.items.splice(+p[1], 1); })));
    T.$$('form[data-add]').forEach((f) => f.addEventListener('submit', (e) => {
      e.preventDefault();
      const i = Number(f.dataset.add), inp = T.$('input', f), v = inp.value.trim();
      if (!v) return;
      if (v.toLowerCase() === 'skip') return T.toast('“Skip” is added automatically.', true);
      if (S.menu[i].items.some((x) => x.toLowerCase() === v.toLowerCase())) return T.toast(v + ' is already in this section.', true);
      change(() => { S.menu[i].items.push(v); });
      setTimeout(() => { const n = T.$('#add-' + i); if (n) n.focus(); }, 0);
    }));
    T.$('#add-sec').onclick = () => change(() => { S.menu.push({ name: 'New section', multi: false, items: [] }); });
    T.$('#save').onclick = save;
    if (focusId && T.$('#' + focusId) && focusId.indexOf('add-') === 0) T.$('#' + focusId).focus();
  }

  async function save() {
    if (S.saving) return;
    const names = S.menu.map((s) => s.name.trim().toLowerCase());
    if (names.some((n, i) => names.indexOf(n) !== i)) return T.toast('Two sections have the same name. Please rename one.', true);
    if (!S.menu.some((s) => s.items.length)) return T.toast('Add at least one item before publishing.', true);
    S.saving = true; render();
    try {
      const ev = await T.api('updateEvent', { eventId: S.ev.id, patch: { menu: S.menu.filter((s) => s.items.length) } });
      S.ev = ev; S.menu = ev.menu.map((s) => ({ name: s.name, multi: s.multi, items: s.items.slice(), prices: Object.assign({}, s.prices || {}) }));
      S.dirty = false; S.saving = false; render();
      T.fxBurst(); T.toast('Menu is live! Guests can pick now.');
    } catch (err) { S.saving = false; render(); T.toast(err.message, true); }
  }
})();
