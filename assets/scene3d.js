/* Festive corner: an interactive 3D scene per festival.
 * three.js and the scenes (assets/scenes3d.js) load only when the corner is about to be seen. */
(function () {
  const LIB = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  const PACK = 'assets/scenes3d.js?v=13';
  const rnd = (a, b) => a + Math.random() * (b - a);

  // Titles and hints, so the section can show before the 3D part loads.
  const META = {
    christmas: { title: 'Santa’s village', sub: 'Drag to look around. Tap a gift to open it.' },
    newyear: { title: 'Countdown to midnight', sub: 'Watch the clock tower count down. Tap the sky to launch fireworks.' },
    sankranti: { title: 'Kite fight on the terrace', sub: 'Move your kite with your finger or mouse. Cross another kite’s string to cut it!' },
    national: { title: 'Flag hoisting', sub: 'Drag to look around. Tap anywhere to release tricolour balloons.' },
    holi: { title: 'Holi courtyard', sub: 'Tap to throw water balloons. Hit the pots and the sheets to colour them!' },
    navratri: { title: 'Dussehra ground', sub: 'Tap to fire the arrow at Ravana.' },
    ganesh: { title: 'Ganpati pandal', sub: 'Tap the bells to ring them and the diyas to light them. Tap the modaks too!' },
    diwali: { title: 'Ayodhya lights up', sub: 'Tap the rangoli to colour it. Tap the sky for fireworks. Watch for the Pushpak Vimana!' },
    eid: { title: 'Eid night', sub: 'Tap the lanterns to light them up.' },
    onam: { title: 'Make the pookalam', sub: 'Tap each section to fill it with flowers. Finish the whole pookalam!' },
    rakhi: { title: 'Rakhi box', sub: 'Tap the gift box to open it, then tap a rakhi to tie it.' },
    birthday: { title: 'Make a wish', sub: 'Tap the candles to blow them out.' },
    anniversary: { title: 'Trophy shelf', sub: 'Tap a trophy for a cheer.' }
  };
  T.scene3dFor = (key) => META[key] || null;

  const loadScript = (src) => new Promise((ok, fail) => {
    const s = document.createElement('script'); s.src = src; s.async = true;
    s.onload = ok; s.onerror = () => fail(new Error('Couldn’t load the 3D scene.'));
    document.head.appendChild(s);
  });
  let libPromise = null;
  const loadLib = () => libPromise || (libPromise = (window.THREE ? Promise.resolve() : loadScript(LIB))
    .then(() => (T.SCENES3D ? null : loadScript(PACK)))
    .then(() => { if (!window.THREE || !T.SCENES3D) throw new Error('Couldn’t load the 3D scene.'); return window.THREE; })
    .catch((e) => { libPromise = null; throw e; }));
  const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } };
  const weak = () => (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2);

  let live = null;
  /** Mounts the festival's 3D scene in `stage`. Returns false if this festival has none. */
  T.scene3d = (stage, key, opts) => {
    if (live && live.key === key && live.stage === stage) return true;
    T.scene3dStop();
    if (!META[key]) return false;
    const o = opts || {};
    const msgEl = T.$('.corner-msg', stage);
    Array.from(stage.children).forEach((c) => { if (c !== msgEl) c.remove(); });
    live = { key: key, stage: stage, stop: () => {} };
    const mine = live;
    const start = () => {
      stage.insertAdjacentHTML('beforeend', '<div class="corner-start"><span class="spin"></span><span>Loading the 3D scene…</span></div>');
      loadLib().then((THREE) => { if (live !== mine) return; run(THREE, key, stage, msgEl, mine); const cs = stage.querySelector('.corner-start'); if (cs) cs.remove(); })
        .catch((e) => {
          if (window.console) console.error(e);
          const s = stage.querySelector('.corner-start'); if (!s) return;
          s.innerHTML = '<span>Couldn’t load the 3D scene.</span><button type="button" class="btn btn-lime btn-sm">Try again</button>';
          s.querySelector('button').onclick = () => { s.remove(); start(); };
        });
    };
    if (!webgl()) { stage.insertAdjacentHTML('beforeend', '<div class="corner-start"><span>This device can’t show 3D scenes.</span></div>'); return true; }
    // On low-power devices, or when the viewer switched effects off, wait for a tap.
    if (!o.autostart && (weak() || !T.fxOn())) {
      stage.insertAdjacentHTML('beforeend', '<div class="corner-start"><span style="font-size:42px">' + T.esc(T.festiveOf(key).icon || '✨') + '</span><button type="button" class="btn btn-lime">Start the 3D scene</button></div>');
      stage.querySelector('.corner-start button').onclick = () => { stage.querySelector('.corner-start').remove(); start(); };
    } else {
      const io = new IntersectionObserver((en) => { if (en.some((e) => e.isIntersecting)) { io.disconnect(); if (live === mine) start(); } }, { rootMargin: '200px' });
      io.observe(stage); mine.stop = () => io.disconnect();
    }
    return true;
  };
  T.scene3dStop = () => { if (live) { live.stop(); live = null; } };

  function run(THREE, key, stage, msgEl, mine) {
    const def = T.SCENES3D[key];
    const W = () => stage.clientWidth, H = () => stage.clientHeight;
    const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!window.__TREATS_TEST });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(W(), H()); r.shadowMap.enabled = true;
    stage.insertBefore(r.domElement, msgEl);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(45, W() / H(), 0.1, 300);
    const hemi = new THREE.HemisphereLight(0xBFE3FF, 0x1A353C, 0.7); scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xDDEEFF, 0.8); sun.position.set(-12, 20, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 }); scene.add(sun);
    const fx = []; // short-lived particle effects
    let flakes = null, glowTex = null;
    const sayTimer = { t: 0 };
    const kit = {
      THREE: THREE, scene: scene, cam: cam, hemi: hemi, sun: sun, rnd: rnd,
      mat: (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {})),
      basic: (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {})),
      mesh: (geo, mat, x, y, z, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; m.receiveShadow = true; (parent || scene).add(m); return m; },
      group: (x, y, z, parent) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); (parent || scene).add(g); return g; },
      sky: (top, fog, near, far) => { scene.background = new THREE.Color(top); scene.fog = new THREE.Fog(fog == null ? top : fog, near || 30, far || 80); },
      // soft round glow, for flames, lanterns, the moon…
      glow: (color, size, x, y, z, parent) => {
        if (!glowTex) {
          const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
          const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr; g.fillRect(0, 0, 64, 64); glowTex = new THREE.CanvasTexture(c);
        }
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
        s.scale.set(size, size, 1); s.position.set(x || 0, y || 0, z || 0); (parent || scene).add(s); return s;
      },
      // text or emoji drawn on a sprite
      label: (text, size, color, parent) => {
        const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
        s.userData.draw = (t, col) => {
          g.clearRect(0, 0, 512, 256); g.fillStyle = col || color || '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle';
          let fs = 170; g.font = '700 ' + fs + 'px Fredoka, Poppins, sans-serif';
          while (g.measureText(t).width > 490 && fs > 30) { fs -= 10; g.font = '700 ' + fs + 'px Fredoka, Poppins, sans-serif'; }
          g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 12; g.fillText(t, 256, 132); s.material.map.needsUpdate = true;
        };
        s.userData.draw(text); s.scale.set(size * 2, size, 1); (parent || scene).add(s); return s;
      },
      // canvas texture painted by a function
      paint: (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4; return tx; },
      snow: (n, h, size, color) => {
        const pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { pos[i * 3] = rnd(-25, 25); pos[i * 3 + 1] = rnd(0, h); pos[i * 3 + 2] = rnd(-25, 25); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        flakes = { geo: geo, n: n, h: h, speed: 0.03 };
        scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: color || 0xFFFFFF, size: size, transparent: true, opacity: 0.85 })));
        return flakes;
      },
      stars: (n, radius) => {
        const pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), e = rnd(0.15, 1.4), R = radius || 90; pos[i * 3] = Math.cos(a) * Math.cos(e) * R; pos[i * 3 + 1] = Math.sin(e) * R; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * R; }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xFFFFFF, size: 0.6, fog: false, transparent: true, opacity: 0.9 })); scene.add(p); return p;
      },
      /** Particle burst. o: { n, colors, speed, gravity, size, life, up } */
      burst: (p, o) => {
        o = o || {};
        const n = o.n || 60, a = new Float32Array(n * 3), col = new Float32Array(n * 3), v = [];
        const cols = (o.colors || [0xFFD23F, 0x9DCC2F, 0xFF6B6B]).map((c) => new THREE.Color(c));
        const sp = o.speed || 0.08;
        for (let i = 0; i < n; i++) {
          a[i * 3] = p.x; a[i * 3 + 1] = p.y; a[i * 3 + 2] = p.z;
          const d = new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(sp * rnd(0.6, 1.1));
          if (o.up) d.y = Math.abs(d.y) + sp * o.up;
          v.push(d); const c = cols[i % cols.length]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
        }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(a, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
        const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: o.size || 0.15, vertexColors: true, transparent: true, depthWrite: false, blending: o.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending }));
        scene.add(pts); fx.push({ pts: pts, v: v, life: 1, decay: 1 / ((o.life || 1.4) * 60), g: o.gravity == null ? 0.0035 : o.gravity, drag: o.drag || 0.985 });
      },
      firework: (p, colors) => {
        const pal = colors || [[0xFFD23F, 0xFF9F1C], [0xFF4FA3, 0xFFFFFF], [0x7FD3E8, 0x9DCC2F], [0xB388FF, 0xFFD23F], [0xFF6B6B, 0xFFE08A]][Math.floor(Math.random() * 5)];
        kit.burst(p, { n: 140, colors: pal, speed: 0.22, gravity: 0.004, size: 0.35, life: 1.6, drag: 0.97 });
        kit.burst(p, { n: 30, colors: [0xFFFFFF], speed: 0.08, gravity: 0.002, size: 0.25, life: 0.6 });
      },
      // a rocket that climbs, then bursts
      rocket: (from, to, colors) => {
        const g = kit.glow(0xFFE6A0, 0.9, from.x, from.y, from.z);
        fx.push({ rocket: g, from: from.clone(), to: to.clone(), t: 0, colors: colors });
      },
      say: (text, ms) => {
        msgEl.textContent = text; msgEl.style.opacity = 1;
        clearTimeout(sayTimer.t); sayTimer.t = setTimeout(() => { msgEl.style.opacity = 0; }, ms || 2200);
      },
      // where a ray from the camera meets a horizontal plane at height y
      onPlaneY: (ray, y) => { const t = (y - ray.origin.y) / ray.direction.y; return t > 0 ? ray.origin.clone().add(ray.direction.clone().multiplyScalar(t)) : null; },
      lathe: (pts, seg) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg || 24)
    };

    let world;
    try { world = def.build(THREE, scene, kit) || {}; } catch (e) { r.dispose(); r.domElement.remove(); throw e; }
    const camCfg = Object.assign({ yaw: 0.6, pitch: 0.38, dist: 24, min: 10, max: 40, target: [0, 2.5, 0], auto: true, orbit: true }, def.cam || {});
    let yaw = camCfg.yaw, pitch = camCfg.pitch, dist = camCfg.dist, drag = null, auto = camCfg.auto;
    const target = new THREE.Vector3().fromArray(camCfg.target);
    const el = r.domElement;
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    const setNdc = (e) => { const rc = el.getBoundingClientRect(); ndc.set((e.clientX - rc.left) / rc.width * 2 - 1, -(e.clientY - rc.top) / rc.height * 2 + 1); ray.setFromCamera(ndc, cam); };
    el.addEventListener('pointerdown', (e) => {
      setNdc(e);
      if (world.onPointer) { world.onPointer('down', ndc, ray.ray, e); if (!camCfg.orbit) { el.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, moved: 0, custom: true }; return; } }
      drag = { x: e.clientX, y: e.clientY, moved: 0 }; el.setPointerCapture(e.pointerId); stage.style.cursor = 'grabbing';
    });
    el.addEventListener('pointermove', (e) => {
      setNdc(e);
      if (world.onPointer && (!camCfg.orbit || !drag)) world.onPointer('move', ndc, ray.ray, e);
      if (!drag || drag.custom) { if (drag) drag.moved += 1; return; }
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy);
      if (camCfg.orbit) { yaw -= dx * 0.006; pitch = Math.max(camCfg.minPitch || 0.05, Math.min(camCfg.maxPitch || 1.2, pitch + dy * 0.004)); }
      drag.x = e.clientX; drag.y = e.clientY; if (drag.moved > 6) auto = false;
    });
    el.addEventListener('pointerup', (e) => {
      stage.style.cursor = '';
      if (world.onPointer) world.onPointer('up', ndc, ray.ray, e);
      if (drag && (drag.custom || drag.moved < 6)) tap(e);
      drag = null;
    });
    el.addEventListener('wheel', (e) => { if (!camCfg.orbit) return; e.preventDefault(); dist = Math.max(camCfg.min, Math.min(camCfg.max, dist + e.deltaY * 0.02)); }, { passive: false });
    function tap(e) {
      setNdc(e);
      const hits = ray.intersectObjects(world.targets || [], true);
      for (const hit of hits) {
        let o = hit.object; while (o && (world.targets || []).indexOf(o) < 0) o = o.parent;
        if (o && world.onTap && world.onTap(o, hit, ray.ray) !== false) return;
      }
      if (world.onMiss) world.onMiss(ray.ray, ndc);
    }
    const onResize = () => { cam.aspect = W() / H(); cam.updateProjectionMatrix(); r.setSize(W(), H()); };
    window.addEventListener('resize', onResize);
    // pause when scrolled away or the tab is hidden
    let visible = true;
    const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; }); io.observe(stage);
    const clock = new THREE.Clock(); let raf = 0, t = 0;
    const tmp = new THREE.Vector3();
    function step(dt, noRender) {
      t += dt;
      if (auto && camCfg.orbit) yaw += camCfg.spin || 0.0015;
      cam.position.set(target.x + Math.sin(yaw) * Math.cos(pitch) * dist, target.y + Math.sin(pitch) * dist, target.z + Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(target);
      if (world.tick) world.tick(t, dt);
      if (flakes) { const p = flakes.geo.attributes.position.array; for (let i = 0; i < flakes.n; i++) { p[i * 3 + 1] -= flakes.speed; p[i * 3] += Math.sin(t + i) * 0.005; if (p[i * 3 + 1] < 0) p[i * 3 + 1] = flakes.h; } flakes.geo.attributes.position.needsUpdate = true; }
      for (let i = fx.length - 1; i >= 0; i--) {
        const f = fx[i];
        if (f.rocket) {
          f.t += dt / 0.9; tmp.lerpVectors(f.from, f.to, Math.min(1, f.t)); f.rocket.position.copy(tmp);
          if (f.t >= 1) { scene.remove(f.rocket); kit.firework(f.to, f.colors); fx.splice(i, 1); }
          continue;
        }
        const arr = f.pts.geometry.attributes.position.array;
        f.v.forEach((v, j) => { v.multiplyScalar(f.drag); v.y -= f.g; arr[j * 3] += v.x; arr[j * 3 + 1] += v.y; arr[j * 3 + 2] += v.z; });
        f.pts.geometry.attributes.position.needsUpdate = true; f.life -= f.decay; f.pts.material.opacity = Math.max(0, f.life);
        if (f.life <= 0) { scene.remove(f.pts); f.pts.geometry.dispose(); fx.splice(i, 1); }
      }
      if (!noRender) r.render(scene, cam);
    }
    (function loop() {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, clock.getDelta());
      if (!visible || document.hidden) return;
      step(dt);
    })();
    // for automated checks: jump the scene forward
    mine.advance = (sec) => { for (let i = 0; i < sec * 30; i++) step(1 / 30, true); step(0.001); };
    mine.tapAt = (x, y) => { const rc = el.getBoundingClientRect(); tap({ clientX: rc.left + x * rc.width, clientY: rc.top + y * rc.height }); };
    mine.world = world;
    T.scene3dLive = mine;
    mine.stop = () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', onResize); clearTimeout(sayTimer.t); r.dispose(); el.remove(); };
  }
})();
