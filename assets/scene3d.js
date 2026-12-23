/* Festive corner: an interactive 3D scene per festival (three.js, loaded only when needed). */
(function () {
  const LIB = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  const rnd = (a, b) => a + Math.random() * (b - a);
  let libPromise = null;
  const loadLib = () => libPromise || (libPromise = new Promise((ok, fail) => {
    if (window.THREE) return ok(window.THREE);
    const s = document.createElement('script'); s.src = LIB; s.async = true;
    s.onload = () => (window.THREE ? ok(window.THREE) : fail(new Error('3D library missing')));
    s.onerror = () => { libPromise = null; fail(new Error('Couldn’t load the 3D scene.')); };
    document.head.appendChild(s);
  }));
  const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } };
  const weak = () => (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2);

  /* ── scenes ── each build(THREE, scene, kit) returns { tick(t), targets, onTap(obj, point) } */
  const SCENES = {
    christmas: {
      title: 'Santa’s village', sub: 'Drag to look around. Tap a gift to open it.',
      wishes: ['Ho ho ho! 🎅', 'A cookie for you 🍪', 'Hot chocolate unlocked ☕', 'You’re on the nice list ⭐'],
      build: function (THREE, scene, k) {
        const M = k.mat, mesh = k.mesh;
        scene.background = new THREE.Color(0x0E2329); scene.fog = new THREE.Fog(0x0E2329, 28, 70);
        mesh(new THREE.CylinderGeometry(22, 22, 1, 64), M(0xF2F7FA, { roughness: 1 }), 0, -0.5, 0);
        mesh(new THREE.SphereGeometry(2, 24, 24), new THREE.MeshBasicMaterial({ color: 0xFFF4C8 }), -18, 22, -30);
        // houses with glowing windows
        [[-7, -4, 0xE5484D], [-3, -8, 0x9DCC2F], [4, -7, 0xFFB703], [8, -2, 0x7FD3E8], [-9, 4, 0xF28C28], [7, 6, 0xC77DFF]].forEach(([x, z, c]) => {
          const g = new THREE.Group(); g.position.set(x, 0, z); g.lookAt(0, 0, 0); scene.add(g);
          mesh(new THREE.BoxGeometry(2.6, 2, 2.4), M(c), 0, 1, 0, g);
          mesh(new THREE.ConeGeometry(2.2, 1.6, 4), M(0xFFFFFF, { roughness: 1 }), 0, 2.8, 0, g).rotation.y = Math.PI / 4;
          mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ color: 0xFFD27A }), 0.6, 1.1, 1.21, g);
          mesh(new THREE.PlaneGeometry(0.7, 1.1), M(0x5A3A22), -0.6, 0.55, 1.21, g);
          const pl = new THREE.PointLight(0xFFB347, 0.6, 5); pl.position.set(0.6, 1.1, 1.8); g.add(pl);
        });
        const tree = (x, z, s) => {
          const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
          mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.6), M(0x6B4423), 0, 0.3, 0, g);
          [[1.3, 1.5, 1.2], [1, 1.3, 2], [0.7, 1.1, 2.7]].forEach(([r, h, y]) => mesh(new THREE.ConeGeometry(r, h, 10), M(0x1F7A4D), 0, y, 0, g));
          mesh(new THREE.OctahedronGeometry(0.22), new THREE.MeshBasicMaterial({ color: 0xFFD23F }), 0, 3.4, 0, g);
          return g;
        };
        const big = tree(0, 0, 1.6), baubles = [];
        for (let i = 0; i < 14; i++) { const a = i * 2.4, h = 1.6 + (i % 5) * 0.45, r = 1.15 - (h - 1.6) * 0.33; baubles.push(mesh(new THREE.SphereGeometry(0.12, 10, 10), new THREE.MeshBasicMaterial({ color: [0xE5484D, 0xFFD23F, 0x7FD3E8, 0xFFFFFF][i % 4] }), Math.cos(a) * r, h, Math.sin(a) * r, big)); }
        [[-12, -6, 1], [11, -9, 1.2], [-4, 11, 0.9], [12, 3, 0.8], [-13, 8, 1.1], [3, 13, 1]].forEach((t) => tree(t[0], t[1], t[2]));
        // gifts you can tap
        const gifts = [];
        [[2.6, 1.6, 0xE5484D, 0x9DCC2F], [-2.4, 2, 0x7FD3E8, 0xFFD23F], [1, 3, 0xFFD23F, 0xE5484D], [-1.2, -2.6, 0x9DCC2F, 0xFFFFFF]].forEach(([x, z, c, rb]) => {
          const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.random() * 3; scene.add(g);
          mesh(new THREE.BoxGeometry(0.9, 0.8, 0.9), M(c), 0, 0.4, 0, g);
          mesh(new THREE.BoxGeometry(0.95, 0.82, 0.18), M(rb), 0, 0.4, 0, g); mesh(new THREE.BoxGeometry(0.18, 0.82, 0.95), M(rb), 0, 0.4, 0, g);
          const lid = new THREE.Group(); lid.position.y = 0.8; g.add(lid);
          mesh(new THREE.BoxGeometry(1, 0.2, 1), M(c), 0, 0.1, 0, lid); mesh(new THREE.TorusGeometry(0.18, 0.06, 8, 16), M(rb), 0, 0.3, 0, lid);
          g.userData = { lid: lid, open: 0 }; gifts.push(g);
        });
        // Santa, sleigh and reindeer (+x is the front)
        const team = new THREE.Group(); scene.add(team);
        const sleigh = new THREE.Group(); team.add(sleigh);
        mesh(new THREE.BoxGeometry(2.2, 0.7, 1.2), M(0xC8102E, { metalness: 0.2 }), 0, 0.6, 0, sleigh);
        mesh(new THREE.BoxGeometry(0.4, 1.2, 1.2), M(0xC8102E), -1, 1, 0, sleigh);
        [-0.55, 0.55].forEach((z) => { mesh(new THREE.BoxGeometry(2.6, 0.08, 0.1), M(0xFFD23F, { metalness: 0.6, roughness: 0.3 }), 0.1, 0.1, z, sleigh); mesh(new THREE.TorusGeometry(0.25, 0.05, 8, 16, Math.PI), M(0xFFD23F, { metalness: 0.6 }), 1.4, 0.35, z, sleigh).rotation.z = -Math.PI / 2; });
        mesh(new THREE.SphereGeometry(0.55, 16, 12), M(0x8B5A2B), -0.6, 1.3, 0, sleigh).scale.y = 1.2;
        const santa = new THREE.Group(); santa.position.set(0.3, 0.9, 0); sleigh.add(santa);
        mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.9, 16), M(0xD62828), 0, 0.45, 0, santa);
        mesh(new THREE.TorusGeometry(0.45, 0.07, 8, 20), M(0xFFFFFF), 0, 0.2, 0, santa).rotation.x = Math.PI / 2;
        mesh(new THREE.SphereGeometry(0.33, 16, 16), M(0xF6C9A8), 0, 1.15, 0, santa);
        mesh(new THREE.SphereGeometry(0.3, 16, 16), M(0xFFFFFF), 0.12, 1.0, 0, santa).scale.set(0.9, 1, 1);
        mesh(new THREE.SphereGeometry(0.06, 8, 8), M(0xE07A6A), 0.33, 1.15, 0, santa);
        mesh(new THREE.ConeGeometry(0.3, 0.6, 16), M(0xD62828), -0.05, 1.55, 0, santa).rotation.z = 0.5;
        mesh(new THREE.TorusGeometry(0.3, 0.06, 8, 20), M(0xFFFFFF), 0, 1.35, 0, santa).rotation.x = Math.PI / 2;
        mesh(new THREE.SphereGeometry(0.09, 8, 8), M(0xFFFFFF), -0.3, 1.72, 0, santa);
        const arm = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.6), M(0xD62828), 0.1, 0.8, 0.45, santa);
        const deer = [];
        for (let i = 0; i < 2; i++) {
          const d = new THREE.Group(); d.position.set(2.8 + i * 1.8, 0.5, 0); team.add(d);
          mesh(new THREE.BoxGeometry(1.1, 0.5, 0.5), M(0x8B5A2B), 0, 0.5, 0, d);
          mesh(new THREE.BoxGeometry(0.4, 0.4, 0.35), M(0x8B5A2B), 0.65, 0.95, 0, d);
          mesh(new THREE.SphereGeometry(0.09, 10, 10), new THREE.MeshBasicMaterial({ color: i === 1 ? 0xFF2222 : 0x3A2210 }), 0.88, 0.92, 0, d);
          [-0.12, 0.12].forEach((z) => { mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45), M(0xD9C29A), 0.6, 1.35, z, d).rotation.z = -0.3; });
          const legs = []; [[-0.4, -0.15], [-0.4, 0.15], [0.4, -0.15], [0.4, 0.15]].forEach(([x, z]) => legs.push(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5), M(0x6B4423), x, 0.1, z, d)));
          d.userData.legs = legs; deer.push(d);
        }
        const nose = new THREE.PointLight(0xFF4444, 1, 6); nose.position.set(5.5, 1, 0); team.add(nose);
        k.snow(900, 25, 0.12);
        return {
          targets: gifts,
          onTap: (g) => {
            if (g.userData.open) return false;
            g.userData.open = 0.001;
            const p = new THREE.Vector3(); g.getWorldPosition(p); p.y += 1; k.burst(p);
            return true;
          },
          tick: (t) => {
            const a = t * 0.35;
            team.position.set(Math.cos(a) * 12, 6 + Math.sin(t * 2) * 0.4, Math.sin(a) * 12);
            team.rotation.y = -a - Math.PI / 2; team.rotation.x = Math.sin(t * 2) * 0.05;
            deer.forEach((d, i) => { d.position.y = 0.5 + Math.sin(t * 6 + i) * 0.12; d.userData.legs.forEach((l, j) => { l.rotation.z = Math.sin(t * 10 + j * 1.6) * 0.5; }); });
            arm.rotation.x = Math.sin(t * 4) * 0.6 - 0.6;
            baubles.forEach((b, i) => { b.visible = Math.sin(t * 3 + i) > -0.6; });
            gifts.forEach((g) => { const u = g.userData; if (u.open && u.open < 1) { u.open = Math.min(1, u.open + 0.03); u.lid.position.y = 0.8 + u.open * 1.2; u.lid.rotation.z = u.open * 1.2; } });
          }
        };
      }
    }
  };

  T.scene3dFor = (key) => SCENES[key] || null;

  let live = null;
  /** Mounts the festival's 3D scene in `stage`. Returns false if this festival has none. */
  T.scene3d = (stage, key) => {
    if (live && live.key === key && live.stage === stage) return true;
    T.scene3dStop();
    const def = SCENES[key];
    if (!def) return false;
    const msgEl = T.$('.corner-msg', stage);
    Array.from(stage.children).forEach((c) => { if (c !== msgEl) c.remove(); });
    live = { key: key, stage: stage, stop: () => {} };
    const mine = live;
    const start = () => {
      stage.insertAdjacentHTML('beforeend', '<div class="corner-start"><span class="spin"></span><span>Loading the 3D scene…</span></div>');
      loadLib().then((THREE) => { if (live !== mine) return; stage.querySelector('.corner-start').remove(); run(THREE, def, stage, msgEl, mine); })
        .catch((e) => { const s = stage.querySelector('.corner-start'); if (s) s.innerHTML = '<span>' + T.esc(e.message) + '</span><button type="button" class="btn btn-lime btn-sm">Try again</button>'; const b = s && s.querySelector('button'); if (b) b.onclick = () => { s.remove(); start(); }; });
    };
    if (!webgl()) { stage.insertAdjacentHTML('beforeend', '<div class="corner-start"><span>This device can’t show 3D scenes.</span></div>'); return true; }
    // On low-power devices, or when the viewer switched effects off, wait for a tap.
    if (weak() || !T.fxOn()) {
      stage.insertAdjacentHTML('beforeend', '<div class="corner-start"><span style="font-size:42px">' + T.esc(T.festiveOf(key).icon || '✨') + '</span><button type="button" class="btn btn-lime">Start the 3D scene</button></div>');
      stage.querySelector('.corner-start button').onclick = () => { stage.querySelector('.corner-start').remove(); start(); };
    } else {
      // only load once the section is close to the screen
      const io = new IntersectionObserver((en) => { if (en.some((e) => e.isIntersecting)) { io.disconnect(); if (live === mine) start(); } }, { rootMargin: '200px' });
      io.observe(stage); mine.stop = () => io.disconnect();
    }
    return true;
  };
  T.scene3dStop = () => { if (live) { live.stop(); live = null; } };

  function run(THREE, def, stage, msgEl, mine) {
    const W = () => stage.clientWidth, H = () => stage.clientHeight;
    const r = new THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(W(), H()); r.shadowMap.enabled = true;
    stage.insertBefore(r.domElement, msgEl);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(45, W() / H(), 0.1, 200);
    scene.add(new THREE.HemisphereLight(0xBFE3FF, 0x1A353C, 0.7));
    const sun = new THREE.DirectionalLight(0xDDEEFF, 0.8); sun.position.set(-12, 20, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 }); scene.add(sun);
    const bursts = []; let flakes = null;
    const kit = {
      mat: (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {})),
      mesh: (geo, mat, x, y, z, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; m.receiveShadow = true; (parent || scene).add(m); return m; },
      snow: (n, h, size) => {
        const pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { pos[i * 3] = rnd(-25, 25); pos[i * 3 + 1] = rnd(0, h); pos[i * 3 + 2] = rnd(-25, 25); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        flakes = { geo: geo, n: n, h: h }; scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xFFFFFF, size: size, transparent: true, opacity: 0.85 })));
      },
      burst: (p) => {
        const n = 60, a = new Float32Array(n * 3), v = [];
        for (let i = 0; i < n; i++) { a[i * 3] = p.x; a[i * 3 + 1] = p.y; a[i * 3 + 2] = p.z; v.push(new THREE.Vector3(rnd(-1, 1), rnd(0.5, 2), rnd(-1, 1)).multiplyScalar(0.08)); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(a, 3));
        const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: [0xFFD23F, 0x9DCC2F, 0xFF6B6B][Math.floor(Math.random() * 3)], size: 0.15, transparent: true }));
        scene.add(pts); bursts.push({ pts: pts, v: v, life: 1 });
      }
    };
    const world = def.build(THREE, scene, kit);
    // camera: drag to orbit, wheel to zoom, slow turn on its own until touched
    let yaw = 0.6, pitch = 0.38, dist = 24, drag = null, auto = true;
    const el = r.domElement;
    el.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; el.setPointerCapture(e.pointerId); stage.style.cursor = 'grabbing'; });
    el.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); yaw -= dx * 0.006; pitch = Math.max(0.08, Math.min(1.2, pitch + dy * 0.004)); drag.x = e.clientX; drag.y = e.clientY; if (drag.moved > 6) auto = false; });
    el.addEventListener('pointerup', (e) => { stage.style.cursor = ''; if (drag && drag.moved < 6) tap(e); drag = null; });
    el.addEventListener('wheel', (e) => { e.preventDefault(); dist = Math.max(12, Math.min(40, dist + e.deltaY * 0.02)); }, { passive: false });
    const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
    let wish = 0;
    function tap(e) {
      const rc = el.getBoundingClientRect();
      mouse.set((e.clientX - rc.left) / rc.width * 2 - 1, -(e.clientY - rc.top) / rc.height * 2 + 1); ray.setFromCamera(mouse, cam);
      const hit = ray.intersectObjects(world.targets || [], true)[0]; if (!hit) return;
      let o = hit.object; while (o && world.targets.indexOf(o) < 0) o = o.parent;
      if (o && world.onTap(o, hit.point) && def.wishes) {
        msgEl.textContent = def.wishes[wish++ % def.wishes.length]; msgEl.style.opacity = 1;
        clearTimeout(msgEl._t); msgEl._t = setTimeout(() => { msgEl.style.opacity = 0; }, 2200);
      }
    }
    const onResize = () => { cam.aspect = W() / H(); cam.updateProjectionMatrix(); r.setSize(W(), H()); };
    window.addEventListener('resize', onResize);
    // pause when scrolled away or the tab is hidden
    let visible = true;
    const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; }); io.observe(stage);
    const clock = new THREE.Clock(); let raf = 0, t = 0;
    (function loop() {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, clock.getDelta());
      if (!visible || document.hidden) return;
      t += dt;
      if (auto) yaw += 0.0015;
      cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist + 1, Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(0, 2.5, 0);
      world.tick(t);
      if (flakes) { const p = flakes.geo.attributes.position.array; for (let i = 0; i < flakes.n; i++) { p[i * 3 + 1] -= 0.03; p[i * 3] += Math.sin(t + i) * 0.005; if (p[i * 3 + 1] < 0) p[i * 3 + 1] = flakes.h; } flakes.geo.attributes.position.needsUpdate = true; }
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i], arr = b.pts.geometry.attributes.position.array;
        b.v.forEach((v, j) => { arr[j * 3] += v.x; arr[j * 3 + 1] += v.y; arr[j * 3 + 2] += v.z; v.y -= 0.004; });
        b.pts.geometry.attributes.position.needsUpdate = true; b.life -= 0.012; b.pts.material.opacity = b.life;
        if (b.life <= 0) { scene.remove(b.pts); bursts.splice(i, 1); }
      }
      r.render(scene, cam);
    })();
    mine.stop = () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', onResize); r.dispose(); el.remove(); };
  }
})();
