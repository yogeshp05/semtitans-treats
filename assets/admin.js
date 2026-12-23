/* Super Admin panel: roles, permissions, joiners and leavers */
(function () {
  const app = T.$('#app');
  const S = { d: null, filter: 'All', q: '' };
  const ROLES = ['Member', 'Host', 'Admin'];

  T.requireSignIn(app, load, { title: 'Admin sign-in', text: 'Sign in to manage who has access.' });

  async function load(quiet) {
    if (!quiet) T.loading(app, 'Loading the team…');
    try {
      const d = await T.api('people');
      S.d = d;
      T.header({ page: 'admin', user: d.user, perms: d.perms });
      render();
    } catch (err) {
      if (err.code === 'forbidden') {
        const me = await T.api('me').catch(() => null);
        if (me) T.header({ page: 'admin', user: me.user, perms: me.perms });
        app.innerHTML = '<div class="card stack" style="max-width:640px;margin:20px auto"><h2>This page is for Super Admins</h2><p class="muted" style="margin:0">Ask Yogesh, Sanjay, Kamini or Lucky if you need access.</p><a class="btn btn-soft" style="align-self:flex-start" href="index.html">Go to the team page</a></div>';
      } else if (err.code !== 'signin') T.errorBox(app, err);
    }
  }

  const act = async (action, data, okMsg) => {
    try { await T.api(action, data); if (okMsg) T.toast(okMsg); await load(true); }
    catch (err) { T.toast(err.message, true); }
  };

  function render() {
    const d = S.d, p = d.perms, u = d.user;
    const active = d.people.filter((x) => x.status === 'active');
    const supers = active.filter((x) => x.role === 'Super Admin');
    const team = active.filter((x) => x.role !== 'Super Admin' && !x.noAccount);
    const noAcc = active.filter((x) => x.noAccount).sort((a, b) => String(a.name).localeCompare(String(b.name)));
    const left = d.people.filter((x) => x.status === 'left');
    const count = (r) => team.filter((x) => x.role === r).length;
    const fmap = { All: null, Admins: 'Admin', Hosts: 'Host', Members: 'Member' };
    const q = S.q.trim().toLowerCase();
    const shown = team.filter((x) => (!fmap[S.filter] || x.role === fmap[S.filter]) && (!q || (x.name + ' ' + x.email).toLowerCase().indexOf(q) >= 0))
      .sort((a, b) => String(a.name).localeCompare(String(b.name)));

    // permission matrix
    let matrix = '<div class="mrow mhead"><span>Permission</span><span style="text-align:center">Member</span><span style="text-align:center">Host</span><span style="text-align:center">Admin</span><span style="text-align:center">Super Admin</span></div>';
    let lastGroup = '';
    matrix += '<div class="mgroup">Joining events</div><div class="mrow"><span style="font-size:14px">Join events and edit their own pick</span>' + [1, 1, 1, 1].map(() => cell(true, true)).join('') + '</div>';
    lastGroup = 'Joining events';
    d.matrix.forEach((m) => {
      if (m.group !== lastGroup) { matrix += '<div class="mgroup">' + T.esc(m.group) + '</div>'; lastGroup = m.group; }
      matrix += '<div class="mrow"><span style="font-size:14px">' + T.esc(m.label) + '</span>' +
        m.on.map((v, i) => cell(!!v, !!m.lock[i] || !p.perms, m.id, i, ROLES[i] + ': ' + m.label)).join('') + cell(!!m.superOn, true) + '</div>';
    });

    const roleBtn = (x, r) => {
      const isAdminChange = r === 'Admin' || x.role === 'Admin';
      const allowed = x.email !== u.email && (isAdminChange ? p.mkadmin : p.mkhost);
      return '<button type="button" class="r-' + r + '" data-role="' + r + '" data-email="' + T.esc(x.email) + '" aria-pressed="' + (x.role === r) + '"' + (allowed ? '' : ' disabled') + '>' + r + '</button>';
    };

    app.innerHTML =
      '<div class="stack" style="gap:24px">' +
      '<div class="stack" style="gap:6px"><h1 style="font-size:clamp(32px,4vw,46px)">' + (u.isSuper ? 'Super Admin panel' : 'Team admin') + '</h1>' +
      '<p class="muted" style="margin:0;max-width:720px;line-height:1.5">' + (u.isSuper ? 'You and management decide who gets access. Give people the Admin, Host or Member role and choose what each role can do.' : 'Manage the team list with the access the Super Admins gave you.') + '</p></div>' +

      '<div class="role-cards">' +
        roleCard('Super Admins', supers.length, 'Fixed. Full access', '#DDF1F7') +
        roleCard('Admins', count('Admin'), 'Manage people and all events', '#FFE3EE') +
        roleCard('Hosts', count('Host'), 'Create and run their own events', '#FFF1BF') +
        roleCard('Members', count('Member'), 'Join events, pick their own food', '#E9F5CF') +
        roleCard('Left', left.length, 'Can’t sign in', '#F1E3E3') +
      '</div>' +

      '<div class="card-ink stack" style="gap:14px"><div class="row between"><h2 style="font-size:24px">Super Admins</h2><span style="font-size:13px;color:var(--mist)">Fixed list. Nobody can be promoted to Super Admin.</span></div>' +
        '<div class="grid-auto">' + supers.map((x) => '<div class="row" style="padding:12px 14px;border-radius:16px;background:var(--teal);flex-wrap:nowrap"><span class="avatar" style="background:var(--sky)">' + T.esc(T.initials(x.name)) + '</span><div class="stack" style="gap:0;min-width:0"><strong style="font-size:14px">' + T.esc(x.name) + (x.email === u.email ? ' (you)' : '') + '</strong><span style="font-size:12px;color:var(--mist);overflow:hidden;text-overflow:ellipsis">' + T.esc(x.email) + '</span></div></div>').join('') + '</div></div>' +

      '<div class="card stack" style="box-shadow:0 10px 0 #E9F5CF;gap:12px"><div class="stack" style="gap:4px"><h2>What each role can do</h2><span class="muted" style="font-size:14px">' + (p.perms ? 'Tap a switch to give or take away a permission. Faded ones are locked.' : 'Only Super Admins can change these.') + '</span></div>' +
        '<div style="overflow-x:auto"><div class="matrix">' + matrix + '</div></div></div>' +

      '<div class="cols">' +
        '<div class="col-main">' +
          '<div class="card stack" style="box-shadow:0 10px 0 #DDF1F7">' +
            '<div class="row between"><h2>Team</h2><div class="row" style="gap:6px">' + Object.keys(fmap).map((f) => '<button type="button" class="btn btn-sm ' + (S.filter === f ? 'btn-ink' : 'btn-soft') + '" data-filter="' + f + '">' + f + '</button>').join('') + '</div></div>' +
            '<label class="sr" for="search">Search people</label><input class="input" id="search" placeholder="Search by name or email" value="' + T.esc(S.q) + '">' +
            '<div class="stack" style="gap:6px">' + (shown.length ? shown.map((x) =>
              '<div class="person"><div class="who"><span class="avatar" style="background:' + T.avatarColor(x.email) + '">' + T.esc(T.initials(x.name)) + '</span><div class="stack" style="gap:0;min-width:0"><strong style="font-size:14px">' + T.esc(x.name) + (x.email === u.email ? ' (you)' : '') + '</strong><span class="muted" style="font-size:12px">' + T.esc(x.email) + '</span></div></div>' +
              '<div class="row" style="gap:8px"><div class="seg" role="group" aria-label="Role for ' + T.esc(x.name) + '">' + ROLES.map((r) => roleBtn(x, r)).join('') + '</div>' +
              (p.left && x.email !== u.email ? '<button type="button" class="btn btn-danger btn-sm" data-leave="' + T.esc(x.email) + '" data-name="' + T.esc(x.name) + '">Mark as left</button>' : '') + '</div></div>').join('')
              : '<p class="muted" style="margin:0">' + (team.length ? 'Nobody matches.' : 'Nobody here yet. People appear when they first sign in, or add them on the right.') + '</p>') + '</div>' +
          '</div>' +
          '<div class="card stack" style="box-shadow:0 10px 0 #FFF1BF;gap:12px"><div class="stack" style="gap:4px"><h2>People without a company account</h2><span class="muted" style="font-size:14px">For people with no employee ID. They show up at every party automatically. They can’t sign in, so the host picks for them.</span></div>' +
            (noAcc.length ? noAcc.map((x) => '<div class="person"><div class="who"><span class="avatar" style="background:' + T.avatarColor(x.email) + '">' + T.esc(T.initials(x.name)) + '</span><div class="stack" style="gap:0"><strong style="font-size:14px">' + T.esc(x.name) + '</strong>' + (x.note ? '<span class="muted" style="font-size:12px">' + T.esc(x.note) + '</span>' : '') + '</div></div>' +
              (p.left ? '<button type="button" class="btn btn-danger btn-sm" data-leave="' + T.esc(x.email) + '" data-name="' + T.esc(x.name) + '" data-noacc="1">Remove</button>' : '') + '</div>').join('') : '<p class="muted" style="margin:0">Nobody yet.</p>') +
            (p.join ? '<form class="row" id="add-noacc" style="gap:8px"><label class="sr" for="na-name">Name</label><input class="input" id="na-name" maxlength="60" placeholder="Name" required style="flex:1 1 160px"><label class="sr" for="na-note">Note</label><input class="input" id="na-note" maxlength="60" placeholder="Note, e.g. office help (optional)" style="flex:1 1 200px"><button class="btn btn-ink">Add</button></form>' : '') +
          '</div>' +
          '<div class="card stack" style="box-shadow:0 10px 0 #F1E3E3;gap:12px"><div class="stack" style="gap:4px"><h2>Left the organisation</h2><span class="muted" style="font-size:14px">They can’t sign in and don’t appear in new events. Their past picks stay in old events.</span></div>' +
            (left.length ? left.map((x) => '<div class="person" style="background:#F7F2F2"><div class="who"><span class="avatar" style="background:#DCE2E4;color:var(--muted)">' + T.esc(T.initials(x.name)) + '</span><div class="stack" style="gap:0"><strong style="font-size:14px;color:var(--muted)">' + T.esc(x.name) + '</strong><span class="muted" style="font-size:12px">' + T.esc(x.noAccount ? 'No company account' : x.email) + (x.leftAt ? ' · left ' + T.esc(new Date(x.leftAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })) : '') + '</span></div></div>' +
              (p.left ? '<button type="button" class="btn btn-ghost btn-sm" data-restore="' + T.esc(x.email) + '" data-name="' + T.esc(x.name) + '">Restore</button>' : '') + '</div>').join('') : '<p class="muted" style="margin:0">Nobody here.</p>') +
          '</div>' +
        '</div>' +
        '<aside class="col-side">' +
          (p.join ? '<form class="card-ink stack" id="add-one" style="gap:12px"><h2 style="font-size:22px">Add a new joiner</h2>' +
            '<div class="field"><label for="j-name">Name</label><input class="input" id="j-name" maxlength="60" placeholder="Full name" required></div>' +
            '<div class="field"><label for="j-email">Work email</label><input class="input" id="j-email" type="email" placeholder="name@' + T.esc((window.TREATS_CONFIG || {}).DOMAIN || 'semtitans.com') + '" required></div>' +
            '<button class="btn btn-lime">Add to the team</button>' +
            '<details style="font-size:14px"><summary style="cursor:pointer;font-weight:600">Add several at once</summary><div class="stack" style="gap:8px;margin-top:10px"><label for="j-bulk" style="color:var(--mist);font-size:13px">One person per line: Name, email</label><textarea class="input" id="j-bulk" placeholder="Priya Shah, priya@semtitans.com&#10;Rahul Mehta, rahul@semtitans.com"></textarea><button type="button" class="btn btn-sun" id="add-bulk">Add everyone</button></div></details>' +
            '<span style="font-size:13px;color:var(--mist)">New joiners start as Members. Anyone with an @' + T.esc((window.TREATS_CONFIG || {}).DOMAIN || 'semtitans.com') + ' account is also added automatically the first time they sign in.</span></form>' : '') +
          (p.log ? '<div class="card stack" style="box-shadow:0 10px 0 #FFF1BF;gap:12px"><h2 style="font-size:22px">Who changed what</h2>' +
            (d.log.length ? d.log.map((l) => '<div style="display:flex;gap:10px;font-size:13px;line-height:1.45"><span style="width:8px;height:8px;margin-top:6px;flex:none;border-radius:50%;background:var(--lime)"></span><span><strong>' + T.esc(nameOf(l.actor)) + '</strong> ' + T.esc(l.action) + ' · <span class="muted">' + T.esc(ago(l.time)) + '</span></span></div>').join('') : '<p class="muted" style="margin:0">No changes yet.</p>') + '</div>' : '') +
        '</aside>' +
      '</div></div>';

    // bindings
    T.$$('[data-filter]').forEach((b) => b.onclick = () => { S.filter = b.dataset.filter; render(); });
    const s = T.$('#search'); s.oninput = () => { S.q = s.value; const pos = s.selectionStart; render(); const n = T.$('#search'); n.focus(); n.setSelectionRange(pos, pos); };
    T.$$('[data-role]').forEach((b) => b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') return; act('setRole', { email: b.dataset.email, role: b.dataset.role }, 'Role updated'); });
    T.$$('[data-leave]').forEach((b) => b.onclick = () => {
      const na = b.dataset.noacc === '1';
      if (window.confirm(na ? 'Remove ' + b.dataset.name + '? They won’t show up at new parties. You can restore them later.' : 'Mark ' + b.dataset.name + ' as left? They won’t be able to sign in.')) act('setStatus', { email: b.dataset.leave, status: 'left' }, b.dataset.name + (na ? ' removed' : ' marked as left'));
    });
    const na = T.$('#add-noacc'); if (na) na.onsubmit = (e) => { e.preventDefault(); const n = T.$('#na-name').value.trim(); act('addNonEmployee', { name: n, note: T.$('#na-note').value }, n + ' added'); };
    T.$$('[data-restore]').forEach((b) => b.onclick = () => act('setStatus', { email: b.dataset.restore, status: 'active' }, b.dataset.name + ' is back as a Member'));
    T.$$('.matrix .toggle[data-perm]').forEach((b) => b.onclick = () => {
      if (b.dataset.locked === 'true') return;
      const v = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', String(v));
      act('setPerm', { perm: b.dataset.perm, roleIndex: Number(b.dataset.role), value: v });
    });
    const f = T.$('#add-one');
    const bulk = T.$('#add-bulk'); if (bulk) bulk.onclick = () => {
      const people = T.$('#j-bulk').value.split('\n').map((l) => l.split(',')).filter((x) => x.length >= 2).map((x) => ({ name: x[0].trim(), email: x.slice(1).join(',').trim() }));
      if (!people.length) return T.toast('Add one person per line: Name, email', true);
      addPeople(people);
    };
    if (f) f.onsubmit = (e) => { e.preventDefault(); addPeople([{ name: T.$('#j-name').value, email: T.$('#j-email').value }]); };
  }

  async function addPeople(people) {
    try {
      const r = await T.api('addPeople', { people: people });
      if (r.added.length) T.toast('Added ' + r.added.join(', '));
      if (r.skipped.length) T.toast('Skipped: ' + r.skipped.join('; '), true);
      await load(true);
    } catch (err) { T.toast(err.message, true); }
  }

  function cell(on, locked, perm, role, label) {
    return '<div class="cell"><button type="button" class="toggle" role="switch" aria-checked="' + on + '"' + (perm ? ' data-perm="' + perm + '" data-role="' + role + '"' : '') + ' data-locked="' + !!locked + '" aria-label="' + T.esc(label || 'Locked') + (locked ? ' (locked)' : '') + '"' + (locked ? ' aria-disabled="true" style="cursor:not-allowed;width:auto"' : ' style="width:auto"') + '><span class="switch" aria-hidden="true"></span></button></div>';
  }
  function roleCard(label, n, desc, bg) {
    return '<div class="role-card" style="background:' + bg + '"><span class="num">' + n + '</span><strong style="font-size:15px">' + label + '</strong><span style="font-size:13px;color:#3E5358">' + desc + '</span></div>';
  }
  function nameOf(email) {
    if (email === S.d.user.email) return 'You';
    const x = S.d.people.find((y) => y.email === String(email).toLowerCase());
    return x ? T.firstName(x.name) : email;
  }
  function ago(t) {
    const s = (Date.now() - new Date(t).getTime()) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    return new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }
})();
