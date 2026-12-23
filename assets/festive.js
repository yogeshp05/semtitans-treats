/* Semtitans Treats – festive themes, animations and mini-games */
(function () {
  const T = window.T;

  /* ───────────── themes ───────────── */
  // layers: what floats in the background. burst: what plays when someone submits.
  T.festive = {
    none: { label: 'No festive theme', icon: '✨', layers: [{ type: 'confetti', count: 26 }], burst: 'confetti' },
    christmas: { label: 'Christmas', icon: '🎄', c1: '#E5484D', c2: '#46A758', sticker: 'Merry Christmas!', badge: '🎅',
      layers: [{ type: 'snow', count: 70 }, { type: 'fall', count: 6, items: ['❄️', '🎁', '⭐'] }], burst: 'snow',
      fortunes: ['Santa says your snack choice is on the nice list.', 'A cosy cup and good company are coming your way.', 'Your team is your best gift this year.', 'Jingle all the way to the snack table!'] },
    newyear: { label: 'New Year', icon: '🎆', c1: '#FFD23F', c2: '#B388FF', sticker: 'Happy New Year!', badge: '🥳',
      layers: [{ type: 'fireworks', every: 1700 }, { type: 'confetti', count: 18, colors: ['#FFD23F', '#FFFFFF', '#B388FF'] }], burst: 'fireworks',
      fortunes: ['New year, new snacks, same awesome team.', 'Your 2027 resolution: one more samosa.', 'Big wins are loading for the year ahead.', 'This year belongs to the bold. And the hungry.'] },
    diwali: { label: 'Diwali', icon: '🪔', c1: '#FF9F1C', c2: '#FFD23F', sticker: 'Happy Diwali!', badge: '🪔',
      layers: [{ type: 'rise', count: 8, items: ['🪔', '✨'] }, { type: 'sparkle', count: 40, colors: ['#FFD23F', '#FF9F1C', '#FFFFFF'] }], burst: 'fireworks',
      fortunes: ['May your year sparkle brighter than the diyas.', 'Light, laughter and laddoos are coming your way.', 'Prosperity is knocking. Answer with sweets.', 'Your inbox will be as bright as the rangoli.'] },
    holi: { label: 'Holi', icon: '🎨', c1: '#FF4FA3', c2: '#3BCEAC', sticker: 'Happy Holi!', badge: '🎨',
      layers: [{ type: 'splash', every: 1400 }, { type: 'confetti', count: 22, colors: ['#FF4FA3', '#3BCEAC', '#FFD23F', '#7B61FF', '#FF8C42'] }], burst: 'splash',
      fortunes: ['Life is more fun in colour. So is lunch.', 'Bura na mano, snack hai!', 'May every day be this colourful.', 'Gujiya first, everything else later.'] },
    birthday: { label: 'Birthday', icon: '🎂', c1: '#FF7AA8', c2: '#7FD3E8', sticker: 'Happy Birthday!', badge: '🎉',
      layers: [{ type: 'rise', count: 10, items: ['🎈', '🎈', '🎈', '🎁'] }, { type: 'confetti', count: 18 }], burst: 'confetti',
      fortunes: ['Cake counts as a snack today.', 'Another year of being the best part of the team.', 'Make a wish. The snacks are already granted.', 'Party mode: fully activated.'] },
    anniversary: { label: 'Work Anniversary', icon: '🏆', c1: '#FFD23F', c2: '#9DCC2F', sticker: 'Happy Work Anniversary!', badge: '🏆',
      layers: [{ type: 'fall', count: 10, items: ['⭐', '🎊', '🏆'] }, { type: 'confetti', count: 20, colors: ['#FFD23F', '#9DCC2F', '#FFFFFF'] }], burst: 'confetti',
      fortunes: ['Here’s to many more years of great work!', 'Legends are made one year at a time.', 'Thank you for everything you bring to the team.', 'Level up! Another year unlocked.'] },
    eid: { label: 'Eid', icon: '🌙', c1: '#2BB673', c2: '#FFD23F', sticker: 'Eid Mubarak!', badge: '🌙',
      layers: [{ type: 'fall', count: 7, items: ['🏮', '🌙', '⭐'] }, { type: 'sparkle', count: 36, colors: ['#FFD23F', '#FFFFFF'] }], burst: 'fireworks',
      fortunes: ['May your days be full of peace and sheer khurma.', 'Blessings, biryani and good company.', 'Sweet moments are on their way.', 'Wishing you light, joy and second helpings.'] },
    ganesh: { label: 'Ganesh Chaturthi', icon: '🌺', c1: '#FF7A00', c2: '#FFD23F', sticker: 'Ganpati Bappa Morya!', badge: '🌺',
      layers: [{ type: 'fall', count: 14, items: ['🌺', '🌼', '🪔'] }, { type: 'sparkle', count: 24, colors: ['#FFD23F', '#FF7A00'] }], burst: 'petals',
      fortunes: ['May Bappa clear every obstacle (and every bug).', 'One more modak never hurt anyone.', 'New beginnings start with something sweet.', 'Wisdom, wealth and plenty of modaks.'] },
    onam: { label: 'Onam', icon: '🌼', c1: '#FFB703', c2: '#8AC926', sticker: 'Happy Onam!', badge: '🌼',
      layers: [{ type: 'fall', count: 16, items: ['🌼', '🌸', '🍃'] }], burst: 'petals',
      fortunes: ['May your plate be as full as a sadya.', 'Joy, harvest and payasam for all.', 'Your year will bloom like a pookalam.', 'Celebrate like Maveli is visiting.'] },
    navratri: { label: 'Navratri / Dussehra', icon: '💃', c1: '#FF006E', c2: '#FFBE0B', sticker: 'Happy Navratri!', badge: '💃',
      layers: [{ type: 'fall', count: 10, items: ['🌺', '✨', '🪔'] }, { type: 'confetti', count: 20, colors: ['#FF006E', '#FFBE0B', '#3A86FF', '#8AC926'] }], burst: 'fireworks',
      fortunes: ['Nine nights of energy, one plate of snacks.', 'Good always wins. So does garba.', 'Dance like nobody is watching your snack count.', 'Strength and joy for the season ahead.'] },
    sankranti: { label: 'Makar Sankranti / Pongal / Lohri', icon: '🪁', c1: '#00B4D8', c2: '#FFD23F', sticker: 'Happy Makar Sankranti!', badge: '🪁',
      layers: [{ type: 'rise', count: 9, items: ['🪁', '🪁', '☀️'] }, { type: 'sparkle', count: 20, colors: ['#FFD23F', '#FFFFFF'] }], burst: 'confetti',
      fortunes: ['Til-gul ghya, god god bola!', 'May your goals fly as high as kites.', 'Sweet as til, bright as the sun.', 'Harvest the good things this year.'] },
    rakhi: { label: 'Raksha Bandhan', icon: '🧵', c1: '#FF7AA8', c2: '#FFD23F', sticker: 'Happy Raksha Bandhan!', badge: '🎀',
      layers: [{ type: 'fall', count: 12, items: ['🌸', '✨', '🎀'] }], burst: 'petals',
      fortunes: ['Bonds like these are the sweetest snack.', 'Here’s to the people who always have your back.', 'Love, sweets and siblings who share.', 'A thread of joy for everyone.'] },
    national: { label: 'Independence / Republic Day', icon: '🇮🇳', c1: '#FF9933', c2: '#138808', sticker: 'Jai Hind!', badge: '🇮🇳',
      layers: [{ type: 'confetti', count: 34, colors: ['#FF9933', '#FFFFFF', '#138808'] }], burst: 'tricolor',
      fortunes: ['Proud to be Indian, proud to be a team.', 'Freedom tastes like a hot vada pav.', 'Unity, discipline and snacks.', 'Here’s to building something great together.'] }
  };
  // scene: the festival's own animation. tap: what a tap on the page does. game: Catch-the-treats items.
  const extra = {
    none: { tap: 'confetti', game: { title: 'Catch the treats!', goods: ['🍩', '🍪', '🍫', '☕', '🧁', '🍬'], bad: '🌶️' } },
    christmas: { scene: 'sleigh', tap: 'snow', game: { title: 'Catch the gifts!', goods: ['🎁', '🍪', '⭐', '🔔', '🧦', '🍬'], bad: '🪨' } },
    newyear: { scene: 'countdown', tap: 'firework', game: { title: 'Catch the party poppers!', goods: ['🥳', '🎉', '🍾', '🎊', '🍰', '⭐'], bad: '⏰' } },
    diwali: { scene: 'diyas', tap: 'firework', banner: 'Welcome home, Shri Ram! 🏹🪔', game: { title: 'Catch the sweets!', goods: ['🪔', '🍬', '✨', '🎆', '🍮', '🪙'], bad: '💣' } },
    holi: { scene: 'waterballoons', tap: 'splash', game: { title: 'Catch the colours!', goods: ['🎨', '💧', '🎈', '🌈', '🥤', '🍬'], bad: '🪣' } },
    birthday: { tap: 'pop', game: { title: 'Catch the cake!', goods: ['🎂', '🧁', '🎁', '🎈', '🍰', '🍭'], bad: '🌶️' } },
    anniversary: { tap: 'confetti', banner: 'Cheers to another great year! 🏆', game: { title: 'Catch the trophies!', goods: ['🏆', '⭐', '🎖️', '🎊', '🍰', '💐'], bad: '🌶️' } },
    eid: { scene: 'moon', tap: 'firework', game: { title: 'Catch the sweets!', goods: ['🌙', '⭐', '🍬', '🍯', '🥛', '🏮'], bad: '🌶️' } },
    ganesh: { tap: 'petals', banner: 'Ganpati Bappa Morya! 🌺', game: { title: 'Catch the modaks!', goods: ['🥟', '🌺', '🌼', '🪔', '🍬', '🥥'], bad: '🌶️' } },
    onam: { scene: 'pookalam', tap: 'petals', game: { title: 'Catch the flowers!', goods: ['🌼', '🌸', '🍌', '🥥', '🍚', '🌺'], bad: '🌶️' } },
    navratri: { scene: 'ravana', tap: 'firework', game: { title: 'Catch the dandiya beats!', goods: ['🪘', '🌺', '🪔', '✨', '🍬', '💃'], bad: '👹' } },
    sankranti: { scene: 'kites', tap: 'kite', game: { title: 'Catch the kites!', goods: ['🪁', '🍬', '☀️', '🌾', '🍯', '🥜'], bad: '✂️' } },
    rakhi: { tap: 'petals', banner: 'Happy Raksha Bandhan! 🎀', game: { title: 'Catch the sweets!', goods: ['🎀', '🍬', '🌸', '🎁', '🍫', '💛'], bad: '🌶️' } },
    national: { scene: 'flag', tap: 'tricolor', game: { title: 'Catch the tricolour!', goods: ['🇮🇳', '🧡', '🤍', '💚', '🪁', '🍬'], bad: '🌶️' } }
  };
  Object.keys(extra).forEach((k) => Object.assign(T.festive[k], extra[k]));
  T.festiveKeys = Object.keys(T.festive);
  T.festiveOf = (k) => T.festive[k] || T.festive.none;
  T.festiveGroups = [
    ['No theme', ['none']],
    ['Indian festivals', ['diwali', 'holi', 'navratri', 'ganesh', 'onam', 'sankranti', 'rakhi', 'eid']],
    ['Christmas & New Year', ['christmas', 'newyear']],
    ['National days', ['national']],
    ['Team celebrations', ['birthday', 'anniversary']]
  ];
  /** <option>s for the festive theme dropdown, grouped. */
  T.festiveOptions = (sel) => T.festiveGroups.map((g) => (g[0] === 'No theme' ? '' : '<optgroup label="' + T.esc(g[0]) + '">') +
    g[1].map((k) => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + T.esc((T.festive[k].icon || '') + '  ' + T.festive[k].label) + '</option>').join('') + (g[0] === 'No theme' ? '' : '</optgroup>')).join('');

  /** Colours: festive theme (or party vibe) first, then the host's own colours on top. */
  T.themeColors = (festiveKey, vibe) => {
    const f = T.festiveOf(festiveKey);
    if (f.c1) return { c1: f.c1, c2: f.c2 };
    const v = T.vibes[Number(vibe) || 0] || T.vibes[0];
    return { c1: v[1], c2: v[2] };
  };
  T.applyTheme = (festiveKey, vibe, custom) => {
    const base = T.themeColors(festiveKey, vibe), c = custom || {};
    T.applyColors({ c1: c.c1 || base.c1, c2: c.c2 || base.c2, bg: c.bg, fg: c.fg });
  };

  /* ───────────── effects switch ───────────── */
  const FX_KEY = 'treats_fx';
  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hostAllows = true;
  T.fxOn = () => {
    if (!hostAllows) return false;
    let v = null;
    try { v = localStorage.getItem(FX_KEY); } catch (e) { /* storage blocked */ }
    return v === null ? !reduced() : v === '1';
  };
  const setFx = (on) => { try { localStorage.setItem(FX_KEY, on ? '1' : '0'); } catch (e) { /* ignore */ } };

  /* ───────────── background animation (one canvas) ───────────── */
  let cv, ctx, W, H, parts = [], booms = [], theme = T.festive.none, raf = 0, lastSpawn = {}, dpr = 1;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const DEFAULT_COLORS = ['#9DCC2F', '#FF7AA8', '#FFD23F', '#7FD3E8', '#FFFFFF'];

  function ensureCanvas() {
    if (cv) return;
    cv = document.createElement('canvas');
    cv.className = 'fx-canvas'; cv.setAttribute('aria-hidden', 'true');
    document.body.prepend(cv);
    ctx = cv.getContext('2d');
    const size = () => { dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopLoop(); else if (T.fxOn()) startLoop(); });
  }

  function spawn(layer, initial) {
    const p = { layer: layer, t: 0 };
    if (layer.type === 'snow') Object.assign(p, { x: rnd(0, W), y: initial ? rnd(0, H) : -10, r: rnd(1.2, 3.6), vy: rnd(0.35, 1.1), sway: rnd(0, 6.28), a: rnd(0.5, 0.95) });
    else if (layer.type === 'fall') Object.assign(p, { x: rnd(0, W), y: initial ? rnd(-H, H) : -40, s: rnd(16, 28), vy: rnd(0.5, 1.3), rot: rnd(0, 6.28), vr: rnd(-0.02, 0.02), sway: rnd(0, 6.28), e: pick(layer.items) });
    else if (layer.type === 'rise') Object.assign(p, { x: rnd(0, W), y: initial ? rnd(0, H * 1.5) : H + 40, s: rnd(20, 34), vy: -rnd(0.4, 1), sway: rnd(0, 6.28), e: pick(layer.items) });
    else if (layer.type === 'confetti') Object.assign(p, { x: rnd(0, W), y: initial ? rnd(-H, H) : -20, w: rnd(5, 9), h: rnd(9, 15), vy: rnd(0.7, 1.6), rot: rnd(0, 6.28), vr: rnd(-0.06, 0.06), sway: rnd(0, 6.28), c: pick(layer.colors || DEFAULT_COLORS), round: Math.random() < 0.3 });
    else if (layer.type === 'sparkle') Object.assign(p, { x: rnd(0, W), y: rnd(0, H), r: rnd(0.8, 2.4), ph: rnd(0, 6.28), sp: rnd(0.02, 0.06), c: pick(layer.colors || ['#FFFFFF']) });
    return p;
  }

  function firework(x, y, colors, n) {
    const c = pick(colors || [theme.c1 || '#FFD23F', theme.c2 || '#FF7AA8', '#FFFFFF']);
    for (let i = 0; i < (n || 46); i++) {
      const a = (i / (n || 46)) * 6.28 + rnd(-0.05, 0.05), sp = rnd(1.4, 3.6);
      booms.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c: Math.random() < 0.2 ? '#FFFFFF' : c, r: rnd(1.4, 2.6) });
    }
  }
  function splash(x, y, big) {
    const c = pick(theme.layers.find((l) => l.colors) ? theme.layers.find((l) => l.colors).colors : DEFAULT_COLORS);
    booms.push({ blob: true, x: x, y: y, r: rnd(40, big ? 160 : 110), life: 1, c: c });
    for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), sp = rnd(1, 4); booms.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c: c, r: rnd(1.5, 3.5) }); }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    ctx.clearRect(0, 0, W, H);
    drawScene(now);
    theme.layers.forEach((l) => {
      if (l.type === 'fireworks' && (!lastSpawn.fw || now - lastSpawn.fw > l.every)) { lastSpawn.fw = now; firework(rnd(W * 0.15, W * 0.85), rnd(H * 0.12, H * 0.45)); }
      if (l.type === 'splash' && (!lastSpawn.sp || now - lastSpawn.sp > l.every)) { lastSpawn.sp = now; splash(rnd(0, W), rnd(0, H)); }
    });
    parts.forEach((p, i) => {
      const L = p.layer; p.t++;
      if (L.type === 'snow') { p.y += p.vy; p.x += Math.sin(p.sway + p.t / 60) * 0.4; ctx.globalAlpha = p.a; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); }
      else if (L.type === 'fall' || L.type === 'rise') {
        p.y += p.vy; p.x += Math.sin(p.sway + p.t / 70) * 0.5; if (p.vr !== undefined) p.rot += p.vr;
        ctx.globalAlpha = 0.9; ctx.save(); ctx.translate(p.x, p.y); if (p.rot) ctx.rotate(p.rot); ctx.font = p.s + 'px serif'; ctx.textAlign = 'center'; ctx.fillText(p.e, 0, 0); ctx.restore();
      } else if (L.type === 'confetti') {
        p.y += p.vy; p.x += Math.sin(p.sway + p.t / 40) * 0.8; p.rot += p.vr;
        ctx.globalAlpha = 0.85; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.28); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.t / 20)) + 2);
        ctx.restore();
      } else if (L.type === 'sparkle') { p.ph += p.sp; ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(p.ph)); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); }
      if ((p.y > H + 50 && p.vy > 0) || (p.y < -60 && p.vy < 0)) parts[i] = L.count ? spawn(L, false) : null;
    });
    parts = parts.filter(Boolean);
    booms = booms.filter((b) => b.life > 0);
    booms.forEach((b) => {
      if (b.blob) { b.life -= 0.012; ctx.globalAlpha = Math.max(0, b.life) * 0.35; ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (1.4 - b.life * 0.4), 0, 6.28); ctx.fill(); return; }
      b.x += b.vx; b.y += b.vy; b.vy += 0.035; b.vx *= 0.985; b.life -= 0.013;
      ctx.globalAlpha = Math.max(0, b.life); ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.28); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
  /* ── festival scenes ── */
  let scene = { t0: 0 }, taps = [];
  const glow = (x, y, r, c, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); };
  const emoji = (e, x, y, size, rot, flip) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (flip) ctx.scale(-1, 1); ctx.font = size + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, 0, 0); ctx.restore(); };
  function drawScene(now) {
    const k = theme.scene, t = (now - scene.t0) / 1000;
    ctx.globalAlpha = 1;
    if (k === 'sleigh') {
      // Santa's sleigh and reindeer fly across every 16 s, dropping gifts
      const cyc = t % 16, x = W + 120 - cyc * (W + 520) / 9, y = H * 0.16 + Math.sin(t * 2) * 14;
      if (cyc < 9) {
        ['🦌', '🦌', '🦌'].forEach((d, i) => emoji(d, x + i * 46, y + Math.sin(t * 6 + i) * 4, 34));
        ctx.globalAlpha = 0.6; ctx.strokeStyle = '#C9A46A'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 100, y + 8); ctx.lineTo(x + 158, y + 12); ctx.stroke(); ctx.globalAlpha = 1;
        emoji('🛷', x + 180, y + 14, 44, 0, true); emoji('🎅', x + 176, y - 10, 36);
        if (Math.random() < 0.03 && x > 0 && x < W) parts.push({ layer: { type: 'fall' }, t: 0, x: x + 180, y: y + 24, s: 22, vy: 1.6, rot: 0, vr: 0.03, sway: 0, e: '🎁' });
      }
    } else if (k === 'diyas') {
      // a row of diyas lights up one by one along the bottom
      const n = Math.max(6, Math.floor(W / 90)), lit = Math.floor(t * 2.2) % (n * 2);
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * (W / n), y = H - 26, on = lit >= i && lit < n + i;
        if (on) glow(x, y - 12, 46 + Math.sin(t * 8 + i) * 6, 'rgba(255,190,60,0.9)', 0.55);
        ctx.globalAlpha = on ? 1 : 0.45; emoji('🪔', x, y, 30);
      }
    } else if (k === 'ravana') {
      // Dussehra: the arrow flies, the effigy of Ravana burns, fireworks follow (every 18 s)
      const cyc = t % 18, ex = W - 90, ey = H - 120;
      if (cyc < 12) {
        ctx.globalAlpha = cyc < 7 ? 1 : Math.max(0, 1 - (cyc - 7) / 4);
        ctx.fillStyle = '#7A4A1C'; ctx.fillRect(ex - 3, ey + 30, 6, 90);
        emoji('👹', ex, ey, 78);
        if (cyc > 4 && cyc < 5.2) { const ax = -40 + (cyc - 4) / 1.2 * (ex + 20); emoji('🏹', ax, ey + 6, 34, 0.15); }
        if (cyc >= 5.2) { for (let i = 0; i < 3; i++) emoji('🔥', ex + rnd(-26, 26), ey + rnd(-10, 40) - (cyc - 5.2) * 6, 34 + Math.sin(t * 9 + i) * 6); glow(ex, ey, 110, 'rgba(255,120,30,0.9)', 0.35); }
        if (cyc > 5.2 && cyc < 5.3 && !scene.boom) { scene.boom = 1; firework(ex, ey - 120, ['#FFBE0B', '#FF006E', '#FFFFFF'], 70); }
      } else scene.boom = 0;
    } else if (k === 'waterballoons') {
      // water balloons fly in from the sides and burst into colour
      if (!scene.next || now > scene.next) { scene.next = now + 2600; const fromL = Math.random() < 0.5; scene.balloons = (scene.balloons || []).concat([{ x: fromL ? -30 : W + 30, y: H * rnd(0.5, 0.8), vx: (fromL ? 1 : -1) * rnd(5, 8), vy: -rnd(7, 10), e: '🎈' }]); }
      (scene.balloons || []).forEach((b) => { b.x += b.vx; b.y += b.vy; b.vy += 0.25; emoji(b.e, b.x, b.y, 30, b.vx * 0.05); if (b.vy > 4 && !b.done) { b.done = true; splash(b.x, b.y, true); } });
      scene.balloons = (scene.balloons || []).filter((b) => !b.done);
    } else if (k === 'countdown') {
      // 3 – 2 – 1 – Happy New Year! every 30 s
      const cyc = t % 30;
      if (cyc < 5) {
        const step = Math.floor(cyc), frac = cyc - step, label = step < 3 ? String(3 - step) : 'Happy New Year!';
        ctx.globalAlpha = Math.max(0, 1 - frac * (step < 3 ? 1 : 0.5)); ctx.fillStyle = '#FFD23F'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 ' + (step < 3 ? 120 + frac * 60 : 56) + 'px Fredoka, sans-serif'; ctx.fillText(label, W / 2, H * 0.32);
        if (step === 3 && !scene.boom) { scene.boom = 1; [0.25, 0.5, 0.75].forEach((p, i) => setTimeout(() => firework(W * p, H * 0.3, null, 70), i * 200)); }
      } else scene.boom = 0;
    } else if (k === 'moon') {
      glow(W - 110, 110, 90, 'rgba(255,230,150,0.9)', 0.3); emoji('🌙', W - 110, 110, 70);
    } else if (k === 'pookalam') {
      // a slowly turning flower carpet in the corner
      const cx = 90, cy = H - 90; ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.1);
      [['#FFB703', 70], ['#FB5607', 54], ['#8AC926', 38], ['#FFFFFF', 22]].forEach((r, ri) => { for (let i = 0; i < 12; i++) { ctx.rotate(6.283 / 12); ctx.globalAlpha = 0.75; ctx.fillStyle = r[0]; ctx.beginPath(); ctx.ellipse(r[1] * 0.6, 0, r[1] * 0.42, 9 - ri, 0, 0, 6.283); ctx.fill(); } });
      ctx.restore();
    } else if (k === 'kites') {
      // kites on strings, swaying
      for (let i = 0; i < 4; i++) {
        const bx = W * (0.15 + i * 0.24), x = bx + Math.sin(t * 0.8 + i) * 40, y = H * (0.2 + (i % 2) * 0.12) + Math.cos(t * 1.1 + i) * 18;
        ctx.globalAlpha = 0.5; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + 18); ctx.quadraticCurveTo(bx + 40, H * 0.7, bx - 60 + i * 30, H + 10); ctx.stroke();
        ctx.globalAlpha = 1; emoji('🪁', x, y, 40, Math.sin(t + i) * 0.3);
      }
    } else if (k === 'flag') {
      // a waving tricolour ribbon across the top
      const cols = ['#FF9933', '#FFFFFF', '#138808'], h = 9;
      cols.forEach((c, ci) => { ctx.globalAlpha = 0.85; ctx.fillStyle = c; ctx.beginPath(); for (let x = 0; x <= W; x += 10) { const y = 6 + ci * h + Math.sin(x / 70 + t * 2) * 5; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } for (let x = W; x >= 0; x -= 10) ctx.lineTo(x, 6 + (ci + 1) * h + Math.sin(x / 70 + t * 2) * 5); ctx.fill(); });
      const cx = W / 2, cy = 6 + 1.5 * h + Math.sin(cx / 70 + t * 2) * 5; ctx.globalAlpha = 1; ctx.strokeStyle = '#000080'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 6.283); ctx.stroke();
    }
    if (theme.banner && t < 6) {
      // a short greeting floats in when the page opens
      ctx.globalAlpha = t < 1 ? t : t > 5 ? 6 - t : 1; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '700 ' + Math.min(44, W / 18) + 'px Fredoka, sans-serif'; ctx.fillText(theme.banner, W / 2, H * 0.12 + (1 - Math.min(1, t)) * 20);
    }
    ctx.globalAlpha = 1;
  }

  /** What tapping the page does for this festival. */
  function tapAt(x, y) {
    const k = theme.tap || 'confetti';
    if (k === 'splash') splash(x, y, true);
    else if (k === 'firework') firework(x, y, null, 50);
    else if (k === 'tricolor') firework(x, y, ['#FF9933', '#FFFFFF', '#138808'], 54);
    else if (k === 'snow') { for (let i = 0; i < 40; i++) { const a = rnd(0, 6.28), sp = rnd(1, 4); booms.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, life: 1, c: '#FFFFFF', r: rnd(1.5, 3.5) }); } }
    else if (k === 'pop') {
      // pop the nearest balloon, or throw confetti
      let best = -1, bd = 90; parts.forEach((p, i) => { if (p.e === '🎈') { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = i; } } });
      if (best >= 0) { const p = parts[best]; firework(p.x, p.y, ['#FF7AA8', '#7FD3E8', '#FFD23F'], 30); parts[best] = spawn(p.layer, false); } else firework(x, y, null, 36);
    } else if (k === 'kite') parts.push({ layer: { type: 'rise' }, t: 0, x: x, y: y, s: 34, vy: -1.6, sway: 0, e: '🪁' });
    else if (k === 'petals') { for (let i = 0; i < 12; i++) parts.push({ layer: { type: 'fall' }, t: 0, x: x + rnd(-30, 30), y: y + rnd(-20, 10), s: rnd(16, 24), vy: rnd(0.8, 1.6), rot: rnd(0, 6), vr: rnd(-0.04, 0.04), sway: rnd(0, 6), e: pick(['🌺', '🌸', '🌼']) }); }
    else firework(x, y, null, 40);
  }
  document.addEventListener('pointerdown', (e) => {
    if (!cv || !T.fxOn() || !theme.tap) return;
    if (e.target.closest('button, a, input, select, textarea, label, summary, .modal-back, .card, .card-ink, .bcard, .top, .fx-switch')) return;
    tapAt(e.clientX, e.clientY);
  });

  function startLoop() { if (!raf && cv) raf = requestAnimationFrame(frame); }
  function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (ctx) ctx.clearRect(0, 0, W, H); }

  /** Start the background for a theme. scale (0–1) thins it out, e.g. on the host dashboard. */
  T.fxStart = (key, scale, allowed) => {
    hostAllows = allowed !== false;
    theme = T.festiveOf(key);
    scene = { t0: performance.now() };
    ensureCanvas();
    const k = scale == null ? 1 : scale;
    parts = []; booms = []; lastSpawn = {};
    theme.layers.forEach((l) => { const n = Math.round((l.count || 0) * k); for (let i = 0; i < n; i++) parts.push(spawn(l, true)); });
    if (k < 1) theme = Object.assign({}, theme, { layers: theme.layers.map((l) => (l.every ? Object.assign({}, l, { every: l.every / Math.max(0.25, k) }) : l)) });
    renderSwitch();
    if (T.fxOn()) startLoop(); else stopLoop();
  };
  T.fxTap = (x, y) => { if (T.fxOn()) { ensureCanvas(); startLoop(); tapAt(x, y); } };

  /** Celebration when someone submits: themed, falls back to plain confetti. */
  T.fxBurst = () => {
    if (!T.fxOn()) return;
    ensureCanvas(); startLoop();
    const b = theme.burst || 'confetti';
    if (b === 'fireworks') { firework(W * 0.3, H * 0.35, null, 60); setTimeout(() => firework(W * 0.7, H * 0.3, null, 60), 250); setTimeout(() => firework(W * 0.5, H * 0.22, null, 70), 520); }
    else if (b === 'splash') { splash(W * 0.3, H * 0.4, true); setTimeout(() => splash(W * 0.7, H * 0.35, true), 200); setTimeout(() => splash(W * 0.5, H * 0.6, true), 420); }
    else if (b === 'snow') { for (let i = 0; i < 90; i++) { const a = rnd(0, 6.28), sp = rnd(1.5, 5); booms.push({ x: W / 2, y: H * 0.42, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, life: 1.2, c: '#FFFFFF', r: rnd(1.5, 4) }); } }
    else if (b === 'petals' || b === 'tricolor') {
      const cols = b === 'tricolor' ? ['#FF9933', '#FFFFFF', '#138808'] : ['#FF7AA8', '#FFD23F', '#FF7A00', '#FFFFFF'];
      for (let i = 0; i < 90; i++) { const a = rnd(3.4, 6.0), sp = rnd(3, 8); booms.push({ x: W / 2, y: H * 0.55, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.3, c: pick(cols), r: rnd(2, 4.5) }); }
    } else T.burst();
  };

  /* ───────────── effects on/off button ───────────── */
  function renderSwitch() {
    let b = document.getElementById('fx-switch');
    if (!b) {
      b = document.createElement('button');
      b.id = 'fx-switch'; b.type = 'button'; b.className = 'fx-switch';
      b.addEventListener('click', () => { const on = !T.fxOn(); setFx(on); renderSwitch(); if (on) { scene.t0 = performance.now(); startLoop(); } else stopLoop(); });
      document.body.appendChild(b);
    }
    b.hidden = !hostAllows;
    const on = T.fxOn();
    b.setAttribute('aria-pressed', String(on));
    b.innerHTML = '<span aria-hidden="true">' + (on ? T.esc(theme.icon || '✨') : '⏸') + '</span> Effects ' + (on ? 'on' : 'off');
    b.title = on ? 'Turn animations off' : 'Turn animations on';
  }

  /* ───────────── modal helper ───────────── */
  T.modal = (title, bodyHtml, onClose) => {
    const wrap = document.createElement('div');
    wrap.className = 'modal-back';
    wrap.innerHTML = '<div class="modal pop" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="row between" style="flex-wrap:nowrap"><h2 id="modal-title" style="font-size:24px">' + T.esc(title) + '</h2><button type="button" class="modal-x" aria-label="Close">×</button></div>' + bodyHtml + '</div>';
    document.body.appendChild(wrap);
    const close = () => { wrap.remove(); document.removeEventListener('keydown', esc); if (onClose) onClose(); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
    T.$('.modal-x', wrap).addEventListener('click', close);
    setTimeout(() => { const f = T.$('.modal button:not(.modal-x), .modal canvas', wrap); if (f) f.focus(); }, 30);
    return { el: wrap, close: close };
  };

  /* ───────────── game: spin the wheel ───────────── */
  T.spinWheel = (title, items, onPick) => {
    const m = T.modal('Can’t decide? Spin it!', '<p class="muted" style="margin:0">' + T.esc(title) + '</p><div style="position:relative;align-self:center"><canvas id="wheel" width="300" height="300" style="width:300px;height:300px;max-width:78vw;max-height:78vw" role="img" aria-label="Wheel with ' + items.length + ' options"></canvas><div aria-hidden="true" style="position:absolute;top:-6px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:14px solid transparent;border-right:14px solid transparent;border-top:26px solid var(--ink)"></div></div><p id="wheel-out" class="muted" aria-live="polite" style="margin:0;text-align:center;font-weight:600;min-height:22px"></p><button type="button" class="btn btn-lime btn-big" id="wheel-go">Spin!</button>');
    const c = T.$('#wheel', m.el), g = c.getContext('2d'), n = items.length;
    const cols = [getComputedStyle(document.documentElement).getPropertyValue('--c1').trim() || '#9DCC2F', getComputedStyle(document.documentElement).getPropertyValue('--c2').trim() || '#FFD23F', '#FF7AA8', '#7FD3E8', '#FFFFFF'];
    let angle = 0;
    const draw = () => {
      g.clearRect(0, 0, 300, 300);
      for (let i = 0; i < n; i++) {
        const a0 = angle + (i / n) * 6.283, a1 = angle + ((i + 1) / n) * 6.283;
        g.beginPath(); g.moveTo(150, 150); g.arc(150, 150, 146, a0, a1); g.closePath();
        g.fillStyle = cols[i % cols.length]; g.fill(); g.strokeStyle = '#1A353C'; g.lineWidth = 2; g.stroke();
        g.save(); g.translate(150, 150); g.rotate((a0 + a1) / 2); g.fillStyle = '#1A353C'; g.font = '600 13px Poppins, sans-serif'; g.textAlign = 'right';
        const label = items[i].length > 18 ? items[i].slice(0, 17) + '…' : items[i]; g.fillText(label, 136, 5); g.restore();
      }
      g.beginPath(); g.arc(150, 150, 18, 0, 6.283); g.fillStyle = '#1A353C'; g.fill();
    };
    draw();
    T.$('#wheel-go', m.el).addEventListener('click', (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      const target = Math.floor(Math.random() * n);
      // pointer is at the top (−90°): land the middle of the target slice there
      const end = -Math.PI / 2 - ((target + 0.5) / n) * 6.283 + 6.283 * (5 + Math.floor(Math.random() * 3));
      const start = angle % 6.283, dur = T.fxOn() ? 3200 : 600, t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur), ease = 1 - Math.pow(1 - k, 4);
        angle = start + (end - start) * ease; draw();
        if (k < 1) requestAnimationFrame(step);
        else { T.$('#wheel-out', m.el).textContent = 'The wheel picked: ' + items[target] + '!'; T.fxBurst(); setTimeout(() => { m.close(); onPick(items[target]); }, 1100); }
      };
      requestAnimationFrame(step);
    });
  };

  /* ───────────── game: catch the treats ───────────── */
  T.catchGame = (festiveKey, onScore) => {
    const f = T.festiveOf(festiveKey), gm = f.game || T.festive.none.game;
    const goods = gm.goods, bad = gm.bad || '🌶️';
    const m = T.modal(gm.title, '<p class="muted" style="margin:0">Move the basket with your finger, mouse or ← → keys. Catch them all, dodge the ' + bad + '. 20 seconds!</p><canvas id="game" width="340" height="440" tabindex="0" style="width:340px;max-width:82vw;aspect-ratio:340/440;border-radius:18px;background:var(--ink);align-self:center;touch-action:none;outline-offset:3px" aria-label="Catch the treats game"></canvas><div class="row between"><strong id="g-score" aria-live="polite">Score: 0</strong><span id="g-time" class="muted">20s</span></div><button type="button" class="btn btn-lime btn-big" id="g-go">Start</button>', () => { running = false; });
    const c = T.$('#game', m.el), g = c.getContext('2d');
    let running = false, score = 0, items = [], bx = 170, keys = {}, t0 = 0, last = 0, spawnAt = 0;
    const toX = (clientX) => { const r = c.getBoundingClientRect(); return ((clientX - r.left) / r.width) * 340; };
    c.addEventListener('pointermove', (e) => { bx = toX(e.clientX); });
    c.addEventListener('pointerdown', (e) => { bx = toX(e.clientX); });
    c.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = true; e.preventDefault(); } });
    c.addEventListener('keyup', (e) => { keys[e.key] = false; });
    const intro = () => { g.fillStyle = '#1A353C'; g.fillRect(0, 0, 340, 440); g.font = '64px serif'; g.textAlign = 'center'; g.fillText(f.icon || '🧺', 170, 200); g.fillStyle = '#fff'; g.font = '600 18px Poppins, sans-serif'; g.fillText('Press Start!', 170, 260); };
    intro();
    const loop = (now) => {
      if (!running) return;
      const dt = Math.min(40, now - last); last = now;
      const left = Math.max(0, 20 - (now - t0) / 1000);
      if (keys.ArrowLeft) bx -= 0.45 * dt; if (keys.ArrowRight) bx += 0.45 * dt;
      bx = Math.max(24, Math.min(316, bx));
      if (now > spawnAt) {
        const speed = 2 + (20 - left) * 0.12;
        items.push({ x: 20 + Math.random() * 300, y: -20, vy: speed + Math.random(), e: Math.random() < 0.15 ? bad : goods[Math.floor(Math.random() * goods.length)] });
        spawnAt = now + Math.max(260, 650 - (20 - left) * 18);
      }
      g.fillStyle = '#1A353C'; g.fillRect(0, 0, 340, 440);
      g.textAlign = 'center'; g.font = '30px serif';
      items.forEach((it) => { it.y += it.vy * dt / 16; g.fillText(it.e, it.x, it.y); });
      items = items.filter((it) => {
        if (it.y > 380 && it.y < 425 && Math.abs(it.x - bx) < 34) {
          if (it.e === bad) score = Math.max(0, score - 2); else score += 1;
          T.$('#g-score', m.el).textContent = 'Score: ' + score;
          return false;
        }
        return it.y < 470;
      });
      g.font = '44px serif'; g.fillText('🧺', bx, 420);
      T.$('#g-time', m.el).textContent = Math.ceil(left) + 's';
      if (left <= 0) {
        running = false;
        g.fillStyle = 'rgba(26,53,60,.85)'; g.fillRect(0, 0, 340, 440); g.fillStyle = '#fff'; g.font = '700 30px Fredoka, sans-serif'; g.fillText('Score: ' + score, 170, 210); g.font = '600 16px Poppins, sans-serif'; g.fillText(score >= 25 ? 'Treat master! 🏆' : score >= 12 ? 'Nice catch!' : 'Have another go!', 170, 245);
        const b = T.$('#g-go', m.el); b.disabled = false; b.textContent = 'Play again';
        T.fxBurst(); onScore(score);
        return;
      }
      requestAnimationFrame(loop);
    };
    T.$('#g-go', m.el).addEventListener('click', (e) => {
      e.currentTarget.disabled = true; score = 0; items = []; T.$('#g-score', m.el).textContent = 'Score: 0';
      running = true; t0 = last = performance.now(); spawnAt = 0; c.focus(); requestAnimationFrame(loop);
    });
  };

  /* ───────────── game: scratch card ───────────── */
  // Appreciation lines: picked by name, so the same person sees the same card for a party.
  const KUDOS = [
    '{n}, your energy lifts the whole team. Keep shining!',
    '{n}, deadlines fear you. Your focus is legendary.',
    '{n}, you make hard things look easy. Seriously impressive.',
    '{n}, your ideas are the secret ingredient of this team.',
    '{n}, always ready to help. The team is lucky to have you!',
    '{n}, your calm in a crunch keeps everyone steady.',
    '{n}, your eye for detail makes our work shine.',
    '{n}, you turn problems into plans. That’s a superpower.',
    '{n}, your positivity is more contagious than the snacks.',
    '{n}, you’ve grown so much this year. So proud of you!',
    '{n}, your creativity brings colour to every project.',
    '{n}, the team runs smoother because of you.',
    '{n}, your curiosity keeps all of us learning.',
    '{n}: reliable, kind and brilliant. What a combo!',
    '{n}, you make every win feel like a team win.',
    '{n}, your hard work never goes unnoticed. Thank you!',
    '{n}, you ask the best questions and find the best answers.',
    '{n}, your smile makes Mondays better.',
    '{n}, clients are lucky to have you on their side.',
    '{n}, you lead by example, every single day.'
  ];
  const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  T.kudosFor = (name, seed) => KUDOS[hash(String(name) + '|' + String(seed || '')) % KUDOS.length].replace('{n}', T.firstName(name) || 'Hey you');

  T.scratchCard = (el, festiveKey, name, seed) => {
    const f = T.festiveOf(festiveKey);
    const msg = T.kudosFor(name, seed);
    const extraLine = f.fortunes ? f.fortunes[hash(String(seed) + String(name)) % f.fortunes.length] : '';
    el.innerHTML = '<div class="scratch"><div class="scratch-msg"><span style="font-size:24px">' + T.esc(f.icon || '✨') + '</span><strong>' + T.esc(msg) + '</strong>' + (extraLine ? '<span style="font-size:12px;opacity:.75">' + T.esc(extraLine) + '</span>' : '') + '</div><canvas width="320" height="130" aria-label="Scratch card. Drag over it to reveal a message for you." role="img"></canvas></div><span class="muted scratch-hint" style="font-size:12px">Scratch the card. There’s a message just for you.</span>';
    const hint = T.$('.scratch-hint', el), revealed = () => { if (hint) hint.textContent = 'A little note from the Semtitans team 💛'; };
    const c = T.$('canvas', el), g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 320, 120); grad.addColorStop(0, '#C9D1D4'); grad.addColorStop(0.5, '#E9EEF0'); grad.addColorStop(1, '#B8C2C6');
    g.fillStyle = grad; g.fillRect(0, 0, 320, 130);
    g.fillStyle = '#5E7379'; g.font = '600 16px Poppins, sans-serif'; g.textAlign = 'center'; g.fillText('Scratch here ' + (f.icon || '✨'), 160, 70);
    let down = false, done = false, prev = null;
    const at = (e) => { const r = c.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 320, ((e.clientY - r.top) / r.height) * 130]; };
    const scratch = (e) => {
      if (!down || done) return;
      const p = at(e);
      g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 38;
      g.beginPath(); g.moveTo((prev || p)[0], (prev || p)[1]); g.lineTo(p[0], p[1]); g.stroke();
      prev = p;
      const d = g.getImageData(0, 0, 320, 130).data; let clear = 0; for (let i = 3; i < d.length; i += 64) if (d[i] === 0) clear++;
      if (clear / (d.length / 64) > 0.45) { done = true; c.style.transition = 'opacity .5s'; c.style.opacity = '0'; setTimeout(() => c.remove(), 500); revealed(); T.fxBurst(); }
    };
    c.addEventListener('pointerdown', (e) => { down = true; prev = null; c.setPointerCapture(e.pointerId); scratch(e); });
    c.addEventListener('pointermove', scratch);
    c.addEventListener('pointerup', () => { down = false; prev = null; });
    // keyboard / screen-reader users: reveal on Enter
    c.tabIndex = 0; c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { done = true; c.remove(); revealed(); T.fxBurst(); } });
  };
})();
