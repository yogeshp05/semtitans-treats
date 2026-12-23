/* The 3D festival scenes for the festive corner (loaded with three.js by scene3d.js).
 * Each scene: { cam: {...}, build(THREE, scene, k) → { targets, onTap(obj, hit, ray), onMiss(ray), onPointer(type, ndc, ray), tick(t, dt) } } */
(function () {
  const S = {};
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const nextYear = () => { const d = new Date(); return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(); };
  // flat round ground
  const ground = (k, color, r, y) => { const m = k.mesh(new k.THREE.CylinderGeometry(r || 22, r || 22, 1, 64), k.mat(color, { roughness: 1 }), 0, (y || 0) - 0.5, 0); m.castShadow = false; return m; };
  // a little flame: glowing bulb + light
  const flame = (k, parent, x, y, z, size, withLight) => {
    const g = k.group(x, y, z, parent);
    const core = k.mesh(new k.THREE.ConeGeometry(0.07 * size, 0.28 * size, 8), k.basic(0xFFD27A), 0, 0.12 * size, 0, g); core.castShadow = false;
    const halo = k.glow(0xFFA53A, 1.1 * size, 0, 0.14 * size, 0, g);
    let light = null; if (withLight) { light = new k.THREE.PointLight(0xFFA040, 0.8, 5); light.position.y = 0.3; g.add(light); }
    g.userData = { core: core, halo: halo, light: light, seed: Math.random() * 10 };
    g.flicker = (t, on) => {
      g.visible = on !== false;
      const f = 0.85 + 0.15 * Math.sin(t * 17 + g.userData.seed) + 0.08 * Math.sin(t * 31 + g.userData.seed);
      core.scale.set(1, f, 1); halo.scale.set(1.1 * size * f, 1.1 * size * f, 1); if (light) light.intensity = 0.8 * f;
    };
    return g;
  };
  const diya = (k, parent, x, y, z, lit) => {
    const g = k.group(x, y, z, parent);
    const bowl = k.mesh(k.lathe([[0, 0], [0.22, 0.02], [0.3, 0.12], [0.26, 0.14], [0.05, 0.08]], 12), k.mat(0xB5562B), 0, 0, 0, g); bowl.scale.z = 0.8; bowl.castShadow = false;
    const f = flame(k, g, 0.2, 0.1, 0, 1, false); f.visible = !!lit;
    g.userData.flame = f; g.userData.bowl = bowl; return g;
  };

  /* ───────── Christmas: Santa’s village ───────── */
  S.christmas = {
    build: function (THREE, scene, k) {
      const M = k.mat, mesh = k.mesh;
      k.sky(0x0E2329, 0x0E2329, 28, 70);
      ground(k, 0xF2F7FA);
      mesh(new THREE.SphereGeometry(2, 24, 24), k.basic(0xFFF4C8), -18, 22, -30);
      [[-7, -4, 0xE5484D], [-3, -8, 0x9DCC2F], [4, -7, 0xFFB703], [8, -2, 0x7FD3E8], [-9, 4, 0xF28C28], [7, 6, 0xC77DFF]].forEach(([x, z, c]) => {
        const g = k.group(x, 0, z); g.lookAt(0, 0, 0);
        mesh(new THREE.BoxGeometry(2.6, 2, 2.4), M(c), 0, 1, 0, g);
        mesh(new THREE.ConeGeometry(2.2, 1.6, 4), M(0xFFFFFF, { roughness: 1 }), 0, 2.8, 0, g).rotation.y = Math.PI / 4;
        mesh(new THREE.PlaneGeometry(0.7, 0.7), k.basic(0xFFD27A), 0.6, 1.1, 1.21, g);
        mesh(new THREE.PlaneGeometry(0.7, 1.1), M(0x5A3A22), -0.6, 0.55, 1.21, g);
        const pl = new THREE.PointLight(0xFFB347, 0.6, 5); pl.position.set(0.6, 1.1, 1.8); g.add(pl);
      });
      const tree = (x, z, s) => {
        const g = k.group(x, 0, z); g.scale.setScalar(s);
        mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.6), M(0x6B4423), 0, 0.3, 0, g);
        [[1.3, 1.5, 1.2], [1, 1.3, 2], [0.7, 1.1, 2.7]].forEach(([r, h, y]) => mesh(new THREE.ConeGeometry(r, h, 10), M(0x1F7A4D), 0, y, 0, g));
        mesh(new THREE.OctahedronGeometry(0.22), k.basic(0xFFD23F), 0, 3.4, 0, g);
        return g;
      };
      const big = tree(0, 0, 1.6), baubles = [];
      for (let i = 0; i < 14; i++) { const a = i * 2.4, h = 1.6 + (i % 5) * 0.45, r = 1.15 - (h - 1.6) * 0.33; baubles.push(mesh(new THREE.SphereGeometry(0.12, 10, 10), k.basic([0xE5484D, 0xFFD23F, 0x7FD3E8, 0xFFFFFF][i % 4]), Math.cos(a) * r, h, Math.sin(a) * r, big)); }
      [[-12, -6, 1], [11, -9, 1.2], [-4, 11, 0.9], [12, 3, 0.8], [-13, 8, 1.1], [3, 13, 1]].forEach((t) => tree(t[0], t[1], t[2]));
      const gifts = [];
      [[2.6, 1.6, 0xE5484D, 0x9DCC2F], [-2.4, 2, 0x7FD3E8, 0xFFD23F], [1, 3, 0xFFD23F, 0xE5484D], [-1.2, -2.6, 0x9DCC2F, 0xFFFFFF]].forEach(([x, z, c, rb]) => {
        const g = k.group(x, 0, z); g.rotation.y = Math.random() * 3;
        mesh(new THREE.BoxGeometry(0.9, 0.8, 0.9), M(c), 0, 0.4, 0, g);
        mesh(new THREE.BoxGeometry(0.95, 0.82, 0.18), M(rb), 0, 0.4, 0, g); mesh(new THREE.BoxGeometry(0.18, 0.82, 0.95), M(rb), 0, 0.4, 0, g);
        const lid = k.group(0, 0.8, 0, g);
        mesh(new THREE.BoxGeometry(1, 0.2, 1), M(c), 0, 0.1, 0, lid); mesh(new THREE.TorusGeometry(0.18, 0.06, 8, 16), M(rb), 0, 0.3, 0, lid);
        g.userData = { lid: lid, open: 0 }; gifts.push(g);
      });
      const team = k.group(), sleigh = k.group(0, 0, 0, team);
      mesh(new THREE.BoxGeometry(2.2, 0.7, 1.2), M(0xC8102E, { metalness: 0.2 }), 0, 0.6, 0, sleigh);
      mesh(new THREE.BoxGeometry(0.4, 1.2, 1.2), M(0xC8102E), -1, 1, 0, sleigh);
      [-0.55, 0.55].forEach((z) => { mesh(new THREE.BoxGeometry(2.6, 0.08, 0.1), M(0xFFD23F, { metalness: 0.6, roughness: 0.3 }), 0.1, 0.1, z, sleigh); mesh(new THREE.TorusGeometry(0.25, 0.05, 8, 16, Math.PI), M(0xFFD23F, { metalness: 0.6 }), 1.4, 0.35, z, sleigh).rotation.z = -Math.PI / 2; });
      mesh(new THREE.SphereGeometry(0.55, 16, 12), M(0x8B5A2B), -0.6, 1.3, 0, sleigh).scale.y = 1.2;
      const santa = k.group(0.3, 0.9, 0, sleigh);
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
        const d = k.group(2.8 + i * 1.8, 0.5, 0, team);
        mesh(new THREE.BoxGeometry(1.1, 0.5, 0.5), M(0x8B5A2B), 0, 0.5, 0, d);
        mesh(new THREE.BoxGeometry(0.4, 0.4, 0.35), M(0x8B5A2B), 0.65, 0.95, 0, d);
        mesh(new THREE.SphereGeometry(0.09, 10, 10), k.basic(i === 1 ? 0xFF2222 : 0x3A2210), 0.88, 0.92, 0, d);
        [-0.12, 0.12].forEach((z) => { mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45), M(0xD9C29A), 0.6, 1.35, z, d).rotation.z = -0.3; });
        const legs = []; [[-0.4, -0.15], [-0.4, 0.15], [0.4, -0.15], [0.4, 0.15]].forEach(([x, z]) => legs.push(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5), M(0x6B4423), x, 0.1, z, d)));
        d.userData.legs = legs; deer.push(d);
      }
      const nose = new THREE.PointLight(0xFF4444, 1, 6); nose.position.set(5.5, 1, 0); team.add(nose);
      k.snow(900, 25, 0.12);
      const wishes = ['Ho ho ho! 🎅', 'A cookie for you 🍪', 'Hot chocolate unlocked ☕', 'You’re on the nice list ⭐'];
      let w = 0;
      return {
        targets: gifts,
        onTap: (g) => {
          if (g.userData.open) return false;
          g.userData.open = 0.001;
          const p = new THREE.Vector3(); g.getWorldPosition(p); p.y += 1; k.burst(p, { up: 1 });
          k.say(wishes[w++ % wishes.length]);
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
  };

  /* ───────── New Year: clock tower countdown + fireworks over the city ───────── */
  S.newyear = {
    cam: { dist: 36, pitch: 0.16, target: [0, 10, 0], spin: 0.0008 },
    build: function (THREE, scene, k) {
      k.sky(0x0A1430, 0x0A1430, 40, 110); k.stars(500); k.hemi.intensity = 0.45; k.sun.intensity = 0.35;
      ground(k, 0x18263A, 40);
      const winTex = [0, 1, 2].map(() => k.paint(64, 128, (g, w, h) => {
        g.fillStyle = '#1F2E44'; g.fillRect(0, 0, w, h);
        for (let y = 6; y < h - 6; y += 12) for (let x = 6; x < w - 6; x += 12) { g.fillStyle = Math.random() < 0.55 ? (Math.random() < 0.8 ? '#FFD98A' : '#9ED8FF') : '#2A3B55'; g.fillRect(x, y, 6, 7); }
      }));
      for (let i = 0; i < 34; i++) {
        const a = (i / 34) * Math.PI * 2 + Math.random() * 0.1, R = 13 + Math.random() * 10, h = 3 + Math.random() * 11, w = 2 + Math.random() * 2;
        const tx = winTex[i % 3];
        const b = k.mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshStandardMaterial({ color: 0x8899BB, map: tx, emissive: 0xFFFFFF, emissiveMap: tx, emissiveIntensity: 0.55, roughness: 0.9 }), Math.cos(a) * R, h / 2, Math.sin(a) * R);
        b.rotation.y = -a;
        if (Math.random() < 0.3) k.glow(0xFF4040, 0.5, b.position.x, h + 0.3, b.position.z);
      }
      // clock tower
      const stone = k.mat(0xD9C7A0), gold = k.mat(0xFFD23F, { metalness: 0.6, roughness: 0.35 });
      k.mesh(new THREE.BoxGeometry(4.4, 1, 4.4), stone, 0, 0.5, 0);
      k.mesh(new THREE.BoxGeometry(3, 12, 3), stone, 0, 6.5, 0);
      k.mesh(new THREE.BoxGeometry(3.8, 3.8, 3.8), k.mat(0xC9B48A), 0, 14.4, 0);
      k.mesh(new THREE.ConeGeometry(2.9, 3.5, 4), k.mat(0x2F4A6B), 0, 18.05, 0).rotation.y = Math.PI / 4;
      k.mesh(new THREE.SphereGeometry(0.3, 12, 12), gold, 0, 20, 0);
      const face = k.paint(256, 256, (g) => {
        g.fillStyle = '#FFF8E6'; g.beginPath(); g.arc(128, 128, 124, 0, 6.283); g.fill();
        g.lineWidth = 8; g.strokeStyle = '#B8902F'; g.stroke();
        g.fillStyle = '#1A353C'; g.font = '700 30px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.283 - Math.PI / 2; g.fillText(String(i), 128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); }
      });
      const hands = [];
      [[0, 0, 1.91, 0], [Math.PI / 2, 1.91, 0, 0], [Math.PI, 0, -1.91, 0], [-Math.PI / 2, -1.91, 0, 0]].forEach(([ry, x, z]) => {
        const f = k.group(x, 14.4, z); f.rotation.y = ry;
        k.mesh(new THREE.CircleGeometry(1.45, 40), new THREE.MeshBasicMaterial({ map: face }), 0, 0, 0, f);
        k.glow(0xFFF1C0, 4, 0, 0, -0.2, f).material.opacity = 0.35;
        const hr = k.group(0, 0, 0.03, f), mn = k.group(0, 0, 0.05, f);
        k.mesh(new THREE.BoxGeometry(0.12, 0.75, 0.03), k.basic(0x1A353C), 0, 0.33, 0, hr);
        k.mesh(new THREE.BoxGeometry(0.08, 1.15, 0.03), k.basic(0xC0392B), 0, 0.52, 0, mn);
        hands.push([hr, mn]);
      });
      const big = k.label('3', 5, '#FFD23F'); big.position.set(0, 21.5, 0); big.visible = false;
      let lastStep = -1, nextAuto = 2;
      const launch = (x, z, h) => k.rocket(new THREE.Vector3(x, 0.5, z), new THREE.Vector3(x + k.rnd(-2, 2), h, z + k.rnd(-2, 2)));
      return {
        targets: [],
        onMiss: (ray) => {
          let p = ray.origin.clone().add(ray.direction.clone().multiplyScalar(30));
          if (p.y < 10) p.y = 10 + Math.random() * 6;
          k.rocket(new THREE.Vector3(p.x * 0.6, 0.5, p.z * 0.6), p);
        },
        tick: (t) => {
          const cyc = t % 26, step = Math.floor(cyc);
          // the clock creeps to midnight, the city counts 3-2-1
          const mins = cyc < 3 ? 57 + cyc : 0 + Math.min(cyc - 3, 20) * 0.5;
          hands.forEach(([hr, mn]) => { mn.rotation.z = -mins / 60 * 6.283; hr.rotation.z = -((cyc < 3 ? 11 : 12) + mins / 60) / 12 * 6.283; });
          if (step !== lastStep) {
            lastStep = step;
            if (step < 3) { big.visible = true; big.userData.draw(String(3 - step), '#FFD23F'); big.scale.set(10, 5, 1); }
            else if (step === 3) { big.userData.draw('Happy ' + nextYear() + '!', '#FFFFFF'); big.scale.set(14, 7, 1); for (let i = 0; i < 7; i++) setTimeout(() => launch(k.rnd(-14, 14), k.rnd(-14, 14), k.rnd(16, 24)), i * 180); k.say('Happy New Year! 🥳', 3500); }
            else if (step === 10) big.visible = false;
          }
          if (step < 3) { const f = cyc - step; big.material.opacity = 1 - f * 0.6; big.scale.set(10 + f * 3, 5 + f * 1.5, 1); } else big.material.opacity = 1;
          if (t > nextAuto) { nextAuto = t + k.rnd(0.9, 2); launch(k.rnd(-16, 16), k.rnd(-16, 16), k.rnd(14, 22)); }
        }
      };
    }
  };

  /* ───────── Sankranti: kite fight on the terrace ───────── */
  S.sankranti = {
    cam: { orbit: false, auto: false, yaw: 0, pitch: 0.24, dist: 16, target: [0, 4.8, 0] },
    build: function (THREE, scene, k) {
      k.sky(0x8FD3F4, 0xBFE6F7, 40, 120); k.hemi.intensity = 1; k.sun.intensity = 1.1; k.sun.color.set(0xFFF1D0); k.sun.position.set(14, 22, 12);
      k.glow(0xFFF2B0, 14, 22, 24, -60).material.blending = THREE.NormalBlending;
      k.mesh(new THREE.SphereGeometry(3, 24, 24), k.basic(0xFFF6CC, { fog: false }), 22, 24, -62);
      // our terrace
      k.mesh(new THREE.BoxGeometry(16, 0.6, 7), k.mat(0xE8D9C2), 0, -0.3, 4.6);
      k.mesh(new THREE.BoxGeometry(16, 1, 0.3), k.mat(0xF2E6D3), 0, 0.5, 1.2);
      [-8, 8].forEach((x) => k.mesh(new THREE.BoxGeometry(0.3, 1, 7), k.mat(0xF2E6D3), x, 0.5, 4.6));
      k.mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.6, 20), k.mat(0x2F6FB5), -6, 0.8, 3.2);
      k.mesh(new THREE.BoxGeometry(1.2, 0.5, 0.8), k.mat(0xE5484D), 5.5, 0.25, 3.2);
      const town = k.mesh(new THREE.PlaneGeometry(200, 120), k.mat(0x9C8466, { roughness: 1 }), 0, -4, -50); town.rotation.x = -Math.PI / 2; town.castShadow = false;
      // neighbourhood rooftops
      const cols = [0xF4A261, 0xE9C46A, 0x8ECAE6, 0xFFB4A2, 0xB5E48C, 0xF6BD60, 0xCDB4DB];
      for (let i = 0; i < 26; i++) {
        const x = -40 + i * 3.2 + k.rnd(-1, 1), z = -24 - k.rnd(0, 18), h = k.rnd(2, 9);
        k.mesh(new THREE.BoxGeometry(k.rnd(2.5, 4), h, k.rnd(2.5, 4)), k.mat(pick(cols)), x, h / 2 - 4, z);
      }
      // kite builder
      const kite = (c1, c2) => {
        const g = k.group();
        const half = (c, sx) => { const sh = new THREE.Shape(); sh.moveTo(0, 0.9); sh.lineTo(0.75 * sx, 0); sh.lineTo(0, -0.9); sh.lineTo(0, 0.9); return k.mesh(new THREE.ShapeGeometry(sh), k.mat(c, { side: THREE.DoubleSide, roughness: 0.6 }), 0, 0, 0, g); };
        half(c1, 1); half(c2, -1);
        k.mesh(new THREE.BoxGeometry(0.03, 1.8, 0.03), k.mat(0x6B4423), 0, 0, 0.01, g);
        const tail = k.mesh(new THREE.PlaneGeometry(0.35, 0.5), k.mat(c2, { side: THREE.DoubleSide }), 0, -1.1, 0, g);
        g.userData.tail = tail; return g;
      };
      const stringLine = (color) => { const geo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 14 }, () => new THREE.Vector3())); const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: color || 0xFFFFFF, transparent: true, opacity: 0.85 })); scene.add(l); return l; };
      const sag = (line, a, b, amount) => { const p = line.geometry.attributes.position; for (let i = 0; i < 14; i++) { const u = i / 13; p.setXYZ(i, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * amount, a.z + (b.z - a.z) * u); } p.needsUpdate = true; };
      const hand = new THREE.Vector3(0.5, 0.9, 3.6);
      const me = kite(0xE5484D, 0xFFD23F); me.position.set(0, 8, -6);
      const myStr = stringLine(0xFFFFFF);
      const aim = new THREE.Vector3(0, 8, -6);
      const PAL = [[0x2EC4B6, 0xFF9F1C], [0x9D4EDD, 0xFFD23F], [0x3A86FF, 0xFFFFFF], [0x06D6A0, 0xEF476F], [0xFF006E, 0x8338EC], [0x118AB2, 0xFFD166]];
      const foes = [];
      const spawn = (f) => {
        const pal = pick(PAL);
        if (f) { scene.remove(f.kite); scene.remove(f.line); }
        const o = f || {};
        o.kite = kite(pal[0], pal[1]); o.line = stringLine(0xF8F8F8);
        o.anchor = new THREE.Vector3(k.rnd(-26, 26), -2, -34); o.cx = k.rnd(-8, 8); o.cy = k.rnd(6, 12); o.ph = k.rnd(0, 6); o.sp = k.rnd(0.25, 0.5); o.cut = 0; o.vel = null;
        o.kite.position.set(o.cx, o.cy, -6.5);
        return o;
      };
      for (let i = 0; i < 4; i++) foes.push(spawn());
      let score = 0, steered = 0;
      const cheers = ['Kai po che! ✂️', 'Woh kaata! 🪁', 'Kaat diya! 🎉', 'Great cut! 🪁'];
      const segDist2D = (p, a, b) => { const abx = b.x - a.x, aby = b.y - a.y, l2 = abx * abx + aby * aby; let u = l2 ? ((p.x - a.x) * abx + (p.y - a.y) * aby) / l2 : 0; u = Math.max(0, Math.min(1, u)); const dx = a.x + abx * u - p.x, dy = a.y + aby * u - p.y; return [Math.sqrt(dx * dx + dy * dy), u]; };
      return {
        targets: [],
        onPointer: (type, ndc, ray) => {
          if (type === 'up') return;
          const tz = (-6 - ray.origin.z) / ray.direction.z; if (tz <= 0) return;
          const p = ray.origin.clone().add(ray.direction.clone().multiplyScalar(tz));
          aim.set(Math.max(-11, Math.min(11, p.x)), Math.max(3.5, Math.min(13.5, p.y)), -6); steered = 1.5;
        },
        tick: (t, dt) => {
          me.position.lerp(aim, Math.min(1, dt * 4)); steered -= dt;
          me.rotation.z = (aim.x - me.position.x) * -0.15 + Math.sin(t * 3) * 0.05; me.userData.tail.rotation.z = Math.sin(t * 6) * 0.4;
          sag(myStr, hand, me.position, 0.6);
          foes.forEach((f) => {
            if (f.cut) {
              f.cut += dt; f.kite.position.add(f.vel); f.vel.y -= 0.0012; f.kite.rotation.z += 0.08;
              if (f.cut > 4) spawn(f);
              return;
            }
            const x = f.cx + Math.sin(t * f.sp + f.ph) * 6, y = f.cy + Math.cos(t * f.sp * 1.3 + f.ph) * 2;
            f.kite.position.set(x, y, -6.6); f.kite.rotation.z = Math.cos(t * f.sp + f.ph) * 0.3; f.kite.userData.tail.rotation.z = Math.sin(t * 6 + f.ph) * 0.4;
            sag(f.line, f.anchor, f.kite.position, 1.2);
            // our kite crossing their string (away from the far end) cuts it
            const [d, u] = segDist2D(me.position, f.anchor, f.kite.position);
            if (steered > 0 && d < 0.55 && u > 0.55 && u < 0.97) {
              f.cut = 0.001; f.vel = new THREE.Vector3(k.rnd(-0.05, 0.05), 0.02, -0.03);
              scene.remove(f.line); f.line = stringLine(0xF8F8F8); f.line.visible = false;
              k.burst(f.kite.position.clone(), { n: 40, colors: [0xFFFFFF, 0xFFD23F], speed: 0.1 });
              score++; k.say(pick(cheers) + '  Cuts: ' + score, 2600);
            }
          });
        }
      };
    }
  };

  /* ───────── Republic / Independence Day: flag hoisting ───────── */
  S.national = {
    cam: { dist: 24, pitch: 0.22, target: [0, 6, 0], spin: 0.001 },
    build: function (THREE, scene, k) {
      k.sky(0x9AD3F5, 0xCDEBFB, 40, 110); k.hemi.intensity = 1; k.sun.intensity = 1.1; k.sun.color.set(0xFFF6DD);
      ground(k, 0x6BBF59, 40);
      k.mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.4, 40), k.mat(0xEFE7DA), 0, 0.2, 0);
      k.mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.4, 40), k.mat(0xE2D8C8), 0, 0.6, 0);
      k.mesh(new THREE.CylinderGeometry(0.12, 0.16, 13, 16), k.mat(0xF7F7F7, { metalness: 0.3, roughness: 0.4 }), 0, 7.3, 0);
      k.mesh(new THREE.SphereGeometry(0.25, 16, 16), k.mat(0xFFD23F, { metalness: 0.7, roughness: 0.3 }), 0, 13.9, 0);
      // flower beds in saffron, white and green
      [0xFF9933, 0xFFFFFF, 0x138808].forEach((c, ri) => { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, R = 4.4 + ri * 0.7; k.mesh(new THREE.SphereGeometry(0.28, 8, 8), k.mat(c), Math.cos(a) * R, 0.2, Math.sin(a) * R); } });
      // the flag
      const tex = k.paint(600, 400, (g) => {
        g.fillStyle = '#FF9933'; g.fillRect(0, 0, 600, 134); g.fillStyle = '#FFFFFF'; g.fillRect(0, 133, 600, 134); g.fillStyle = '#138808'; g.fillRect(0, 266, 600, 134);
        g.strokeStyle = '#000080'; g.fillStyle = '#000080'; g.lineWidth = 5; g.beginPath(); g.arc(300, 200, 56, 0, 6.283); g.stroke();
        g.lineWidth = 2; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; g.beginPath(); g.moveTo(300, 200); g.lineTo(300 + Math.cos(a) * 54, 200 + Math.sin(a) * 54); g.stroke(); }
        g.beginPath(); g.arc(300, 200, 10, 0, 6.283); g.fill();
      });
      const geo = new THREE.PlaneGeometry(6, 4, 30, 12); geo.translate(3, 0, 0);
      const base = geo.attributes.position.array.slice();
      const flag = k.mesh(geo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.8 }), 0.12, 11.6, 0);
      const balloons = [];
      const COL = [0xFF9933, 0xFFFFFF, 0x138808];
      const release = (p) => {
        for (let i = 0; i < 6; i++) {
          const g = k.group(p.x + k.rnd(-1, 1), Math.max(0.5, p.y) + k.rnd(0, 0.6), p.z + k.rnd(-1, 1));
          const b = k.mesh(new THREE.SphereGeometry(0.45, 16, 16), k.mat(COL[i % 3], { roughness: 0.3 }), 0, 0, 0, g); b.scale.y = 1.2;
          const s = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -0.55, 0), new THREE.Vector3(0, -1.6, 0)]), new THREE.LineBasicMaterial({ color: 0x666666 })); g.add(s);
          g.userData = { v: k.rnd(0.03, 0.06), ph: k.rnd(0, 6) }; balloons.push(g);
        }
      };
      let nextPetals = 1;
      return {
        targets: [],
        onMiss: (ray) => { const p = k.onPlaneY(ray, 0) || ray.origin.clone().add(ray.direction.clone().multiplyScalar(14)); if (p.length() > 20) p.setLength(20); release(p); k.say(pick(['Jai Hind! 🇮🇳', 'Happy Republic Day! 🇮🇳', 'Vande Mataram! 🇮🇳']), 1800); },
        tick: (t) => {
          const p = geo.attributes.position;
          for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; p.setZ(i, Math.sin(x * 1.25 - t * 4 + y * 0.3) * 0.32 * (x / 6)); p.setY(i, y - (x / 6) * 0.15 * (1 + Math.sin(t * 2))); }
          p.needsUpdate = true; geo.computeVertexNormals();
          flag.rotation.y = Math.sin(t * 0.7) * 0.25;
          for (let i = balloons.length - 1; i >= 0; i--) { const b = balloons[i]; b.position.y += b.userData.v; b.position.x += Math.sin(t * 1.5 + b.userData.ph) * 0.01; if (b.position.y > 30) { scene.remove(b); balloons.splice(i, 1); } }
          if (t > nextPetals) { nextPetals = t + 4; k.burst(new THREE.Vector3(0, 14, 0), { n: 50, colors: COL, speed: 0.05, gravity: 0.0006, size: 0.25, life: 5, additive: false, drag: 0.995 }); }
        }
      };
    }
  };

  /* ───────── Holi: water balloons in the courtyard ───────── */
  S.holi = {
    cam: { dist: 22, pitch: 0.48, target: [0, 1.2, 0], spin: 0.0008, maxPitch: 1.0 },
    build: function (THREE, scene, k) {
      k.sky(0xFFE9C9, 0xFFE9C9, 30, 80); k.hemi.intensity = 1.05; k.sun.intensity = 0.9; k.sun.color.set(0xFFF4E0);
      const tiles = k.paint(256, 256, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#E7B98A' : '#D9A472'; g.fillRect(x * 32, y * 32, 32, 32); } });
      tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(4, 4);
      const floor = k.mesh(new THREE.BoxGeometry(26, 1, 26), new THREE.MeshStandardMaterial({ map: tiles, roughness: 1 }), 0, -0.5, 0); floor.castShadow = false;
      const targets = [];
      const paintable = (obj) => { obj.traverse((m) => { if (m.isMesh) m.material = m.material.clone(); }); targets.push(obj); return obj; };
      // low walls
      [[0, -12.8, 26, 0], [-12.8, 0, 26, Math.PI / 2], [12.8, 0, 26, Math.PI / 2]].forEach(([x, z, w, ry]) => { const g = k.group(x, 0, z); g.rotation.y = ry; k.mesh(new THREE.BoxGeometry(w, 3, 0.5), k.mat(0xFFF8EC), 0, 1.5, 0, g); paintable(g); });
      // matkas on stands
      [[-5, -4], [-1.5, -6], [3, -5], [6, -1], [-6, 2]].forEach(([x, z]) => {
        const g = k.group(x, 0, z);
        k.mesh(new THREE.CylinderGeometry(0.6, 0.8, 1.2, 12), k.mat(0x8B5A2B), 0, 0.6, 0, g);
        k.mesh(k.lathe([[0, 0], [0.5, 0.05], [0.85, 0.5], [0.8, 1], [0.45, 1.3], [0.38, 1.5], [0.45, 1.6], [0, 1.6]], 24), k.mat(0xFFFAF0), 0, 1.2, 0, g);
        paintable(g);
      });
      // white sheets on a line
      [[-3, 4], [2, 5]].forEach(([x, z]) => {
        const g = k.group(x, 0, z);
        [-1.6, 1.6].forEach((px) => k.mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4), k.mat(0x6B4423), px, 1.7, 0, g));
        const sheet = k.mesh(new THREE.PlaneGeometry(3, 2, 10, 6), k.mat(0xFFFFFF, { side: THREE.DoubleSide }), 0, 2.1, 0, g);
        g.userData.sheet = sheet; paintable(g);
      });
      // drifting clouds of gulal
      const puffs = [];
      const GULAL = [0xFF4FA3, 0x3BCEAC, 0xFFD23F, 0x7B61FF, 0xFF7A00, 0x00B4D8];
      for (let i = 0; i < 14; i++) {
        const s = k.glow(pick(GULAL), k.rnd(3, 6), k.rnd(-10, 10), k.rnd(1, 6), k.rnd(-10, 8));
        s.material.blending = THREE.NormalBlending; s.material.opacity = 0.5; s.userData = { v: k.rnd(0.005, 0.015), ph: k.rnd(0, 6) }; puffs.push(s);
      }
      const flying = [], spots = [];
      const throwAt = (point, obj) => {
        const c = pick(GULAL);
        const b = k.mesh(new THREE.SphereGeometry(0.3, 14, 14), k.mat(c, { roughness: 0.2 }), 0, 0, 0); b.scale.y = 1.15;
        const from = k.cam.position.clone().add(new THREE.Vector3(0, -2.5, 0)).lerp(point, 0.15);
        flying.push({ b: b, from: from, to: point.clone(), obj: obj, c: c, t: 0 });
      };
      let hits = 0;
      const splash = (f) => {
        k.burst(f.to, { n: 70, colors: [f.c, 0xFFFFFF], speed: 0.12, gravity: 0.006, size: 0.22, additive: false, life: 1 });
        const col = new THREE.Color(f.c);
        if (f.obj) {
          f.obj.traverse((m) => { if (m.isMesh && m.material.color) m.material.color.lerp(col, 0.6); });
          hits++; if (hits % 3 === 1) k.say(pick(['Bura na mano, Holi hai! 🎨', 'Splash! 💦', 'Rang barse! 🌈', 'Direct hit! 🎯']));
        } else {
          const s = k.mesh(new THREE.CircleGeometry(k.rnd(0.8, 1.6), 20), new THREE.MeshBasicMaterial({ color: f.c, transparent: true, opacity: 0.85 }), f.to.x, 0.02 + spots.length * 0.0005, f.to.z);
          s.rotation.x = -Math.PI / 2; s.castShadow = false; spots.push(s); if (spots.length > 40) scene.remove(spots.shift());
        }
      };
      let autoT = 1.5;
      return {
        targets: targets,
        onTap: (obj, hit) => throwAt(hit.point, obj),
        onMiss: (ray) => { const p = k.onPlaneY(ray, 0); if (p && p.length() < 13) throwAt(p, null); },
        tick: (t, dt) => {
          for (let i = flying.length - 1; i >= 0; i--) {
            const f = flying[i]; f.t += dt / 0.55;
            const u = Math.min(1, f.t); f.b.position.lerpVectors(f.from, f.to, u); f.b.position.y += Math.sin(u * Math.PI) * 2.5;
            if (u >= 1) { k.scene.remove(f.b); splash(f); flying.splice(i, 1); }
          }
          puffs.forEach((p) => { p.position.y += p.userData.v; p.position.x += Math.sin(t * 0.3 + p.userData.ph) * 0.01; if (p.position.y > 9) { p.position.y = 0.5; p.material.color.set(pick(GULAL)); } p.material.opacity = 0.5 * Math.min(1, (9 - p.position.y) / 3); });
          targets.forEach((g) => { if (g.userData.sheet) g.userData.sheet.rotation.y = Math.sin(t * 1.4 + g.position.x) * 0.08; });
          // a friendly throw from someone else now and then
          if (t > autoT) { autoT = t + k.rnd(3, 6); const tg = pick(targets.slice(3)); const p = new THREE.Vector3(); tg.getWorldPosition(p); p.y += 1.6; throwAt(p, tg); }
        }
      };
    }
  };

  /* ───────── Dussehra: Ravana dahan ───────── */
  S.navratri = {
    cam: { dist: 27, pitch: 0.16, yaw: 0, target: [0, 6, 0], spin: 0.0004 },
    build: function (THREE, scene, k) {
      k.sky(0x2B1B3D, 0x3A2347, 30, 90); k.stars(250); k.hemi.intensity = 0.55; k.sun.intensity = 0.45; k.sun.color.set(0xFFB070);
      ground(k, 0xB08A63, 38);
      const faceTex = k.paint(128, 128, (g) => {
        g.fillStyle = '#F2A93B'; g.fillRect(0, 0, 128, 128);
        g.fillStyle = '#FFFFFF'; [[40, 52], [88, 52]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 16, 11, 0, 0, 6.283); g.fill(); });
        g.fillStyle = '#111'; [[40, 52], [88, 52]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, 6.283); g.fill(); });
        g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); g.moveTo(24, 36); g.lineTo(56, 42); g.moveTo(104, 36); g.lineTo(72, 42); g.stroke();
        g.fillStyle = '#111'; g.beginPath(); g.moveTo(30, 88); g.quadraticCurveTo(64, 70, 98, 88); g.quadraticCurveTo(64, 80, 30, 88); g.fill();
        g.fillStyle = '#C0392B'; g.beginPath(); g.ellipse(64, 100, 14, 6, 0, 0, 6.283); g.fill();
        g.fillStyle = '#C0392B'; g.fillRect(58, 14, 12, 18);
      });
      const bodyTex = k.paint(128, 256, (g) => {
        g.fillStyle = '#B3202A'; g.fillRect(0, 0, 128, 256);
        for (let y = 0; y < 256; y += 32) { g.fillStyle = '#FFD23F'; g.fillRect(0, y, 128, 6); g.fillStyle = '#2B9348'; for (let x = 0; x < 128; x += 16) { g.beginPath(); g.moveTo(x, y + 10); g.lineTo(x + 8, y + 22); g.lineTo(x + 16, y + 10); g.fill(); } }
      });
      const effigy = (x, z, sc, heads) => {
        const g = k.group(x, 0, z); g.scale.setScalar(sc);
        const mats = [];
        const M = (c, o) => { const m = k.mat(c, o); mats.push(m); return m; };
        k.mesh(new THREE.ConeGeometry(2.2, 4, 20, 1, true), M(0x2B9348, { side: THREE.DoubleSide }), 0, 2, 0, g);
        k.mesh(new THREE.CylinderGeometry(1.2, 1.6, 4.5, 20), M(0xFFFFFF, { map: bodyTex }), 0, 6.2, 0, g);
        [-1, 1].forEach((sx) => { const a = k.mesh(new THREE.CylinderGeometry(0.35, 0.3, 3.6, 12), M(0xB3202A), sx * 1.9, 6.6, 0, g); a.rotation.z = sx * 0.5; k.mesh(new THREE.BoxGeometry(0.15, 3.2, 0.05), M(0xDDDDDD, { metalness: 0.8, roughness: 0.3 }), sx * 2.9, 6.2, 0.3, g); });
        const n = heads || 1, headsG = k.group(0, 9.4, 0, g);
        for (let i = 0; i < n; i++) {
          const off = i - (n - 1) / 2, big = Math.abs(off) < 0.6 || n === 1;
          const h = k.mesh(new THREE.BoxGeometry(big ? 1.5 : 1.05, big ? 1.6 : 1.15, 0.9), [M(0xF2A93B), M(0xF2A93B), M(0xF2A93B), M(0xF2A93B), M(0xFFFFFF, { map: faceTex }), M(0xF2A93B)], off * 1.12, big ? 0.1 : -0.1, 0, headsG);
          k.mesh(new THREE.ConeGeometry(big ? 0.75 : 0.5, big ? 1.1 : 0.8, 6), M(0xFFD23F, { metalness: 0.6, roughness: 0.4 }), off * 1.12, big ? 1.4 : 0.85, 0, headsG);
        }
        g.userData = { mats: mats, base: mats.map((m) => m.color.clone()), sc: sc };
        return g;
      };
      const ravana = effigy(0, -4, 1, 10), kumbh = effigy(-8.5, -7, 0.65, 1), megh = effigy(8.5, -7, 0.65, 1);
      const all = [ravana, kumbh, megh];
      // the crowd
      const crowd = [];
      const CL = [0xFF6B6B, 0xFFD23F, 0x3A86FF, 0x9D4EDD, 0x2EC4B6, 0xFF9F1C, 0xFFFFFF, 0xEF476F];
      for (let i = 0; i < 70; i++) {
        const a = k.rnd(-1.2, 1.2), R = k.rnd(11, 16), x = Math.sin(a) * R, z = Math.cos(a) * R - 2;
        const p = k.group(x, 0, z);
        k.mesh(new THREE.CylinderGeometry(0.28, 0.35, 1.2, 8), k.mat(pick(CL)), 0, 0.6, 0, p);
        k.mesh(new THREE.SphereGeometry(0.25, 10, 10), k.mat(0x8D5524), 0, 1.45, 0, p);
        p.userData.ph = k.rnd(0, 6); crowd.push(p);
      }
      const fireLight = new THREE.PointLight(0xFF7A1A, 0, 30); fireLight.position.set(0, 7, -2); scene.add(fireLight);
      const fireGlow = k.glow(0xFF7A1A, 1, 0, 7, -3.5); fireGlow.visible = false;
      let state = 'ready', since = 0, arrow = null, nextFire = 0, nextRocket = 0;
      const shoot = () => {
        arrow = k.group(0, 1.6, 9);
        k.mesh(new THREE.CylinderGeometry(0.05, 0.05, 2, 8), k.mat(0x8B5A2B), 0, 0, 0, arrow).rotation.x = Math.PI / 2;
        k.mesh(new THREE.ConeGeometry(0.14, 0.4, 8), k.mat(0xDDDDDD, { metalness: 0.8 }), 0, 0, -1.15, arrow).rotation.x = -Math.PI / 2;
        k.glow(0xFFB347, 1.6, 0, 0, -1.2, arrow);
        arrow.userData = { t: 0, from: new THREE.Vector3(0, 1.6, 9), to: new THREE.Vector3(0, 6.8, -3.2) };
        state = 'flying'; since = 0; k.say('🏹 Jai Shri Ram!', 1500);
      };
      return {
        targets: [],
        onMiss: () => { if (state === 'ready') shoot(); else if (state === 'burning') k.rocket(new THREE.Vector3(k.rnd(-6, 6), 0.5, -4), new THREE.Vector3(k.rnd(-10, 10), k.rnd(14, 20), k.rnd(-8, 0))); },
        tick: (t, dt) => {
          since += dt;
          crowd.forEach((p) => { p.position.y = state === 'burning' ? Math.abs(Math.sin(t * 8 + p.userData.ph)) * 0.35 : 0; });
          if (state === 'flying') {
            const u = Math.min(1, since / 0.9), a = arrow.userData;
            arrow.position.lerpVectors(a.from, a.to, u); arrow.position.y += Math.sin(u * Math.PI) * 3;
            arrow.lookAt(a.to.x, a.to.y + (1 - u) * 3, a.to.z); arrow.rotateY(Math.PI);
            if (u >= 1) { scene.remove(arrow); state = 'burning'; since = 0; fireGlow.visible = true; k.say('Happy Dussehra! 🔥 Good always wins', 3500); }
          } else if (state === 'burning') {
            const heat = Math.min(1, since / 2);
            fireLight.intensity = (2.5 + Math.sin(t * 20) * 0.6) * heat; fireGlow.scale.set(14 * heat, 18 * heat, 1);
            all.forEach((e, i) => {
              if (i > 0 && since < 1.5 + i) return;
              e.userData.mats.forEach((m, j) => m.color.copy(e.userData.base[j]).lerp(new THREE.Color(0x221510), Math.min(1, since / 8)));
              if (since > 7) { const f = Math.min(1, (since - 7) / 3); e.scale.set(e.userData.sc, e.userData.sc * (1 - f * 0.85), e.userData.sc); e.rotation.z = f * 0.15 * (i === 1 ? -1 : 1); }
            });
            if (t > nextFire) {
              nextFire = t + 0.07;
              all.forEach((e, i) => { if (i > 0 && since < 1.5 + i) return; const h = e.position.y + (6 + Math.random() * 4) * e.scale.y; k.burst(new THREE.Vector3(e.position.x + k.rnd(-1.4, 1.4) * e.scale.x, h, e.position.z + 0.5), { n: 12, colors: [0xFFB000, 0xFF5A00, 0xFFE08A], speed: 0.05, gravity: -0.004, size: 0.6, life: 0.9 }); });
            }
            if (since > 3 && t > nextRocket && since < 11) { nextRocket = t + 0.6; k.rocket(new THREE.Vector3(k.rnd(-8, 8), 0.5, -6), new THREE.Vector3(k.rnd(-12, 12), k.rnd(15, 21), k.rnd(-10, -2))); }
            if (since > 13) {
              state = 'ready'; since = 0; fireLight.intensity = 0; fireGlow.visible = false;
              all.forEach((e) => { e.scale.setScalar(e.userData.sc); e.rotation.z = 0; e.userData.mats.forEach((m, j) => m.color.copy(e.userData.base[j])); });
              k.say('Tap to fire the arrow again 🏹', 2200);
            }
          }
        }
      };
    }
  };

  /* ───────── Ganesh Chaturthi: the pandal ───────── */
  S.ganesh = {
    cam: { dist: 21, pitch: 0.2, yaw: 0, target: [0, 3.4, -1], spin: 0.0005, max: 28 },
    build: function (THREE, scene, k) {
      k.sky(0x2A1612, 0x2A1612, 20, 60); k.hemi.intensity = 0.6; k.sun.intensity = 0.6; k.sun.color.set(0xFFE0B0);
      ground(k, 0x3B2A22, 30);
      k.mesh(new THREE.BoxGeometry(12, 0.8, 7), k.mat(0xA4161A), 0, 0.4, -1);
      const cloth = k.paint(256, 256, (g) => { g.fillStyle = '#FF7A00'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#FFD23F'; for (let y = 16; y < 256; y += 40) for (let x = 16; x < 256; x += 40) { g.beginPath(); g.arc(x, y, 7, 0, 6.283); g.fill(); } g.strokeStyle = '#B3202A'; g.lineWidth = 6; for (let x = 0; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } });
      k.mesh(new THREE.PlaneGeometry(12, 9), k.mat(0xFFFFFF, { map: cloth }), 0, 4.5, -4.4);
      const goldM = k.mat(0xFFC93C, { metalness: 0.6, roughness: 0.35 });
      [-5.6, 5.6].forEach((x) => k.mesh(new THREE.CylinderGeometry(0.3, 0.35, 8.5, 16), goldM, x, 4.65, -3.6));
      const arch = k.mesh(new THREE.TorusGeometry(5.6, 0.25, 10, 40, Math.PI), goldM, 0, 8.6, -3.6);
      // the seat: lotus with a glowing halo
      const lotus = k.group(0, 0.8, -2.6);
      for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + ring * 0.3, pt = k.mesh(new THREE.SphereGeometry(0.55, 12, 10), k.mat(ring ? 0xFF8FB1 : 0xFFC2D4), Math.cos(a) * (1.3 - ring * 0.5), 0.3 + ring * 0.25, Math.sin(a) * (1.3 - ring * 0.5), lotus); pt.scale.set(0.6, 0.45, 1.2); pt.rotation.y = -a; }
      const halo = k.mesh(new THREE.TorusGeometry(2, 0.1, 10, 60), k.basic(0xFFD86B), 0, 4.2, -3.9);
      k.glow(0xFFC95A, 7, 0, 4.2, -4.1).material.opacity = 0.7;
      const om = k.mesh(new THREE.CircleGeometry(1.5, 40), k.basic(0xFFE7A0, { transparent: true, opacity: 0.35 }), 0, 4.2, -4.0);
      // marigold garlands
      const garland = (a, b, sagAmt, n) => { for (let i = 0; i <= n; i++) { const u = i / n, p = a.clone().lerp(b, u); p.y -= Math.sin(u * Math.PI) * sagAmt; k.mesh(new THREE.SphereGeometry(0.17, 8, 8), k.mat(i % 2 ? 0xFF8C00 : 0xFFC300, { roughness: 0.9 }), p.x, p.y, p.z); } };
      garland(new THREE.Vector3(-5.6, 8.3, -3.2), new THREE.Vector3(5.6, 8.3, -3.2), 1.6, 44);
      garland(new THREE.Vector3(-5.6, 7.4, -3.1), new THREE.Vector3(5.6, 7.4, -3.1), 2.2, 52);
      [-5.6, -4.2, 4.2, 5.6].forEach((x) => { for (let i = 0; i < 16; i++) k.mesh(new THREE.SphereGeometry(0.15, 8, 8), k.mat(i % 2 ? 0xFF8C00 : 0xFFC300), x + (Math.abs(x) < 5 ? 0 : -Math.sign(x) * 0.4), 8 - i * 0.32, -3.1); });
      // bells
      const bells = [-3.5, 3.5].map((x) => {
        const pivot = k.group(x, 8.2, -2.4);
        k.mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), goldM, 0, -0.6, 0, pivot);
        k.mesh(k.lathe([[0, 0], [0.55, 0], [0.5, 0.15], [0.35, 0.6], [0.25, 0.9], [0.08, 1], [0, 1]], 24), goldM, 0, -2.2, 0, pivot);
        k.mesh(new THREE.SphereGeometry(0.12, 10, 10), goldM, 0, -2.25, 0, pivot);
        pivot.userData = { swing: 0 }; return pivot;
      });
      // diyas along the front of the stage
      const diyas = []; for (let i = 0; i < 7; i++) diyas.push(diya(k, null, -4.5 + i * 1.5, 0.82, 2.1, false));
      // plate of modaks
      const plate = k.group(0, 0.85, 1.1);
      k.mesh(new THREE.CylinderGeometry(1.2, 1.1, 0.1, 32), goldM, 0, 0.05, 0, plate);
      const modakGeo = k.lathe([[0, 0], [0.3, 0.02], [0.36, 0.15], [0.28, 0.35], [0.14, 0.55], [0.03, 0.72], [0, 0.75]], 10);
      const modaks = [];
      [[0, 0], [0.55, 0.2], [-0.55, 0.2], [0.3, -0.45], [-0.3, -0.45], [0.6, -0.25], [-0.6, -0.25]].forEach(([x, z]) => { const m = k.mesh(modakGeo, k.mat(0xFFF1D6), x, 0.1, z, plate); m.userData.home = m.position.clone(); modaks.push(m); });
      const targets = bells.concat(diyas, [plate]);
      let lit = 0, nextPetal = 2;
      return {
        targets: targets,
        onTap: (obj) => {
          if (bells.indexOf(obj) >= 0) { obj.userData.swing = 1; k.say('Ding ding! 🔔 Ganpati Bappa Morya!', 2000); return; }
          if (obj === plate) {
            const m = modaks.find((x) => x.visible); if (!m) return;
            m.visible = false; const p = new THREE.Vector3(); m.getWorldPosition(p); k.burst(p, { n: 30, colors: [0xFFF1D6, 0xFFD23F], up: 1 });
            k.say(pick(['A modak for you! 🥟', 'Sweet! 🥟', 'Bappa shares his modaks 🥟']));
            setTimeout(() => { m.visible = true; }, 5000); return;
          }
          if (diyas.indexOf(obj) >= 0 && !obj.userData.flame.visible) {
            obj.userData.flame.visible = true; lit++;
            k.say(lit === diyas.length ? 'All diyas lit! Ganpati Bappa Morya! 🌺' : 'Diya lit 🪔 ' + lit + ' of ' + diyas.length, 2200);
            if (lit === diyas.length) k.burst(new THREE.Vector3(0, 5, -2), { n: 120, colors: [0xFF8C00, 0xFFC300, 0xFFFFFF], speed: 0.15, up: 0.5 });
          }
        },
        tick: (t) => {
          bells.forEach((b) => { const u = b.userData; if (u.swing > 0.01) { b.rotation.z = Math.sin(t * 9) * 0.5 * u.swing; u.swing *= 0.985; } else b.rotation.z = 0; });
          diyas.forEach((d) => d.userData.flame.flicker(t, d.userData.flame.visible));
          halo.rotation.z = t * 0.3; om.material.opacity = 0.3 + Math.sin(t * 2) * 0.12;
          if (t > nextPetal) { nextPetal = t + 3; k.burst(new THREE.Vector3(k.rnd(-4, 4), 9, -1), { n: 25, colors: [0xFF8C00, 0xFFC300, 0xFF4D6D], speed: 0.03, gravity: 0.0008, size: 0.22, life: 4, additive: false, drag: 0.99 }); }
        }
      };
    }
  };

  /* ───────── Diwali: Ayodhya lights up ───────── */
  S.diwali = {
    cam: { dist: 25, pitch: 0.34, yaw: 0.2, target: [0, 2.5, 0], spin: 0.0007 },
    build: function (THREE, scene, k) {
      k.sky(0x10122E, 0x10122E, 35, 95); k.stars(400); k.hemi.intensity = 0.4; k.sun.intensity = 0.35; k.sun.color.set(0xBFC8FF);
      ground(k, 0x2E2438, 34);
      // the city around the courtyard
      const diyaRow = [];
      const HC = [0xF3E3C3, 0xF2C894, 0xE8A87C, 0xF6D6AD, 0xEAC9C1];
      for (let i = 0; i < 11; i++) {
        const a = Math.PI * 0.95 + (i / 10) * Math.PI * 1.1, R = 15, x = Math.cos(a) * R, z = Math.sin(a) * R;
        const g = k.group(x, 0, z); g.lookAt(0, 0, 0);
        const w = k.rnd(3, 4.4), h = k.rnd(3, 6);
        k.mesh(new THREE.BoxGeometry(w, h, 3), k.mat(pick(HC)), 0, h / 2, 0, g);
        k.mesh(new THREE.BoxGeometry(w + 0.3, 0.3, 3.3), k.mat(0xC98B4F), 0, h + 0.15, 0, g);
        if (i % 3 === 0) { k.mesh(new THREE.SphereGeometry(1.2, 20, 12, 0, 6.283, 0, Math.PI / 2), k.mat(0xFFF5E1), 0, h + 0.3, 0, g); k.mesh(new THREE.ConeGeometry(0.15, 0.7, 8), k.mat(0xFFC93C, { metalness: 0.6 }), 0, h + 1.8, 0, g); }
        else { [-1, 1].forEach((sx) => { [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([px, pz]) => k.mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9), k.mat(0xFFF5E1), sx * w * 0.28 + px * 0.6, h + 0.75, pz * 0.6, g)); k.mesh(new THREE.SphereGeometry(0.5, 14, 8, 0, 6.283, 0, Math.PI / 2), k.mat(0xFFF5E1), sx * w * 0.28, h + 1.2, 0, g); }); }
        // arched glowing windows
        for (let j = 0; j < 2; j++) k.mesh(new THREE.PlaneGeometry(0.6, 1), k.basic(0xFFC56B), (j - 0.5) * w * 0.45, h * 0.45, 1.51, g);
        for (let j = 0; j < 6; j++) diyaRow.push(diya(k, g, -w / 2 + 0.3 + j * (w - 0.6) / 5, h + 0.3, 1.45, false));
      }
      for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; diyaRow.push(diya(k, null, Math.cos(a) * 6.2, 0, Math.sin(a) * 6.2, false)); }
      // rangoli to colour in
      const RC = [[0xFF4D6D, 0xFFB703], [0x8338EC, 0x3A86FF], [0x06D6A0, 0xFFD23F], [0xFB5607, 0xFF006E]];
      const rings = [[0, 0.8, 1], [0.85, 1.9, 8], [1.95, 3, 12], [3.05, 3.9, 16]];
      const sectors = [];
      rings.forEach(([r0, r1, n], ri) => { for (let i = 0; i < n; i++) { const m = k.mesh(new THREE.RingGeometry(r0 + 0.03, r1 - 0.03, Math.max(6, 48 / n), 1, i / n * 6.283 + 0.02, 6.283 / n - 0.04), new THREE.MeshStandardMaterial({ color: 0xF4EEE4, emissive: 0xF4EEE4, emissiveIntensity: 0.25, roughness: 1, side: THREE.DoubleSide }), 0, 0.03, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false; m.userData = { ring: ri, i: i, done: false }; sectors.push(m); } });
      // Pushpak Vimana
      const vimana = k.group(-40, 15, -6);
      const gold = k.mat(0xFFC93C, { metalness: 0.7, roughness: 0.3, emissive: 0x3A2500 });
      k.mesh(new THREE.BoxGeometry(5, 0.5, 3), gold, 0, 0, 0, vimana);
      k.mesh(new THREE.BoxGeometry(4, 0.4, 2.4), k.mat(0xFFF1D0), 0, 0.45, 0, vimana);
      for (let i = 0; i < 4; i++) k.mesh(new THREE.CylinderGeometry(1.3 - i * 0.28, 1.5 - i * 0.28, 0.7, 4), i % 2 ? gold : k.mat(0xFFF1D0), 0, 1 + i * 0.7, 0, vimana).rotation.y = Math.PI / 4;
      k.mesh(new THREE.SphereGeometry(0.45, 12, 10), gold, 0, 3.9, 0, vimana);
      k.mesh(new THREE.ConeGeometry(0.12, 0.8, 8), gold, 0, 4.6, 0, vimana);
      [-2.3, 2.3].forEach((x) => [-1.3, 1.3].forEach((z) => k.glow(0xFFE08A, 1.2, x, 0, z, vimana)));
      k.glow(0xFFD27A, 9, 0, 1.6, 0, vimana).material.opacity = 0.55;
      const flag = k.mesh(new THREE.PlaneGeometry(0.6, 0.4), k.mat(0xFF7A00, { side: THREE.DoubleSide }), 0.3, 4.9, 0, vimana);
      let diyaIdx = 0, nextDiya = 0.5, nextRocket = 3, sectorsDone = 0, vimanaT = -6, announced = false;
      return {
        targets: sectors,
        onTap: (m) => {
          const pal = RC[m.userData.ring];
          const c = pal[(m.userData.i + (m.userData.done ? 1 : 0)) % 2]; m.material.color.set(c); m.material.emissive.set(c); m.material.emissiveIntensity = 0.45;
          if (!m.userData.done) { m.userData.done = true; sectorsDone++; }
          if (sectorsDone === sectors.length) { sectorsDone++; k.burst(new THREE.Vector3(0, 1, 0), { n: 160, colors: [0xFFD23F, 0xFF4D6D, 0x06D6A0, 0x8338EC], speed: 0.16, up: 1 }); k.say('Beautiful rangoli! ✨ Shubh Deepavali', 3000); }
        },
        onMiss: (ray) => { const p = ray.origin.clone().add(ray.direction.clone().multiplyScalar(30)); if (p.y < 9) p.y = 9 + Math.random() * 6; k.rocket(new THREE.Vector3(p.x * 0.5, 0.5, p.z * 0.5), p); },
        tick: (t, dt) => {
          if (t > nextDiya && diyaIdx < diyaRow.length) { nextDiya = t + 0.12; diyaRow[diyaIdx++].userData.flame.visible = true; }
          diyaRow.forEach((d) => d.userData.flame.flicker(t, d.userData.flame.visible));
          if (t > nextRocket) { nextRocket = t + k.rnd(1.6, 3.2); k.rocket(new THREE.Vector3(k.rnd(-14, 14), 0.5, k.rnd(-14, -4)), new THREE.Vector3(k.rnd(-16, 16), k.rnd(14, 22), k.rnd(-16, -4))); }
          // the Vimana glides over the city every 30 s
          vimanaT += dt; if (vimanaT > 30) { vimanaT = 0; announced = false; }
          const u = vimanaT / 14;
          vimana.visible = u >= 0 && u <= 1;
          if (vimana.visible) {
            vimana.position.set(-40 + u * 80, 15 + Math.sin(u * Math.PI) * 3 + Math.sin(t * 2) * 0.3, -6 - Math.sin(u * Math.PI) * 4); vimana.rotation.z = Math.sin(t * 1.5) * 0.04;
            flag.rotation.y = Math.sin(t * 6) * 0.4;
            if (Math.random() < 0.3) k.burst(vimana.position.clone().add(new THREE.Vector3(-2.5, 0, 0)), { n: 6, colors: [0xFFE08A, 0xFFFFFF], speed: 0.03, gravity: 0.001, size: 0.25, life: 1.2 });
            if (!announced && u > 0.35) { announced = true; k.say('Welcome home, Shri Ram! 🏹🪔', 3500); }
          }
        }
      };
    }
  };

  /* ───────── Eid: lanterns under the crescent moon ───────── */
  S.eid = {
    cam: { dist: 24, pitch: 0.14, yaw: 0, target: [0, 5, 0], spin: 0.0005 },
    build: function (THREE, scene, k) {
      k.sky(0x0B1D3A, 0x0B1D3A, 30, 90); const stars = k.stars(500); k.hemi.intensity = 0.4; k.sun.intensity = 0.35; k.sun.color.set(0xC9D8FF);
      ground(k, 0x2E2A44, 34);
      // crescent moon
      const sh = new THREE.Shape(), R = 2.6;
      for (let i = 0; i <= 40; i++) { const a = Math.PI / 2 + i / 40 * Math.PI; i ? sh.lineTo(R * Math.cos(a), R * Math.sin(a)) : sh.moveTo(R * Math.cos(a), R * Math.sin(a)); }
      for (let i = 0; i <= 40; i++) { const a = Math.PI * 1.5 - i / 40 * Math.PI; sh.lineTo(R * 0.45 * Math.cos(a), R * Math.sin(a)); }
      const moon = k.mesh(new THREE.ShapeGeometry(sh, 48), k.basic(0xFFE9A8, { fog: false }), -9, 17, -18); moon.rotation.z = -0.4;
      k.glow(0xFFE9A8, 8, -9.6, 17, -18.5).material.opacity = 0.22;
      const star = k.mesh(new THREE.OctahedronGeometry(0.5), k.basic(0xFFF4C8, { fog: false }), -6.6, 17.8, -18); star.scale.z = 0.2;
      // domes and minarets
      const ivory = k.mat(0xF4EEE1), goldM = k.mat(0xFFC93C, { metalness: 0.7, roughness: 0.3 });
      const cx = 0, cz = -9;
      k.mesh(new THREE.BoxGeometry(12, 5, 6), ivory, cx, 2.5, cz);
      k.mesh(new THREE.CylinderGeometry(2.8, 2.8, 1.2, 32), ivory, cx, 5.6, cz);
      k.mesh(new THREE.SphereGeometry(3, 32, 20, 0, 6.283, 0, Math.PI / 2), k.mat(0xE8F1F2), cx, 6.2, cz);
      k.mesh(new THREE.ConeGeometry(0.2, 1.4, 8), goldM, cx, 9.8, cz);
      [-4, 4].forEach((x) => { k.mesh(new THREE.SphereGeometry(1.3, 24, 14, 0, 6.283, 0, Math.PI / 2), k.mat(0xE8F1F2), cx + x, 5, cz); k.mesh(new THREE.ConeGeometry(0.12, 0.8, 8), goldM, cx + x, 6.6, cz); });
      [-7.5, 7.5].forEach((x) => {
        k.mesh(new THREE.CylinderGeometry(0.55, 0.7, 12, 16), ivory, cx + x, 6, cz);
        k.mesh(new THREE.TorusGeometry(0.85, 0.12, 8, 24), goldM, cx + x, 9.5, cz).rotation.x = Math.PI / 2;
        k.mesh(new THREE.SphereGeometry(0.6, 16, 10, 0, 6.283, 0, Math.PI / 2), k.mat(0xE8F1F2), cx + x, 12, cz);
        k.mesh(new THREE.ConeGeometry(0.1, 0.7, 8), goldM, cx + x, 12.9, cz);
      });
      for (let i = 0; i < 5; i++) { const w = k.mesh(new THREE.PlaneGeometry(0.9, 1.6), k.basic(0xFFC56B), cx - 4 + i * 2, 2.2, cz + 3.01); w.castShadow = false; }
      // lanterns on a string
      const GLASS = [0xFF4D6D, 0x06D6A0, 0xFFD23F, 0x3A86FF, 0xB388FF, 0xFF9F1C];
      const lanterns = [];
      const body = k.lathe([[0, 0], [0.32, 0.05], [0.45, 0.4], [0.45, 0.9], [0.3, 1.2], [0.12, 1.35], [0, 1.4]], 6);
      for (let i = 0; i < 8; i++) {
        const u = i / 7, x = -9 + u * 18, y = 9.5 - Math.sin(u * Math.PI) * 2.2, z = 2;
        const g = k.group(x, y - 1.6, z);
        const glass = new THREE.MeshStandardMaterial({ color: GLASS[i % GLASS.length], emissive: GLASS[i % GLASS.length], emissiveIntensity: 0.05, transparent: true, opacity: 0.9, roughness: 0.4 });
        k.mesh(body, glass, 0, 0, 0, g);
        k.mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 6), goldM, 0, 0.6, 0, g);
        k.mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 12), goldM, 0, 1.5, 0, g);
        k.mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.6), k.mat(0xC9B48A), 0, 2.3, 0, g);
        const gl = k.glow(GLASS[i % GLASS.length], 3.2, 0, 0.7, 0, g); gl.visible = false;
        const pl = new THREE.PointLight(GLASS[i % GLASS.length], 0, 6); pl.position.y = 0.7; g.add(pl);
        g.userData = { glass: glass, glow: gl, light: pl, lit: false, ph: k.rnd(0, 6) }; lanterns.push(g);
      }
      const str = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 30 }, (_, i) => { const u = i / 29; return new THREE.Vector3(-10 + u * 20, 10.3 - Math.sin(u * Math.PI) * 2.4, 2); })), new THREE.LineBasicMaterial({ color: 0xC9B48A })); scene.add(str);
      let lit = 0;
      return {
        targets: lanterns,
        onTap: (g) => {
          const u = g.userData; u.lit = !u.lit;
          u.glass.emissiveIntensity = u.lit ? 1.2 : 0.05; u.glow.visible = u.lit; u.light.intensity = u.lit ? 1.4 : 0;
          lit += u.lit ? 1 : -1;
          if (u.lit) { const p = new THREE.Vector3(); g.getWorldPosition(p); k.burst(p.add(new THREE.Vector3(0, 0.7, 0)), { n: 30, colors: [0xFFF4C8, 0xFFD23F], speed: 0.06 }); }
          if (lit === lanterns.length) { k.say('All lanterns lit! Eid Mubarak 🌙✨', 3200); k.burst(new THREE.Vector3(-8, 17, -17), { n: 120, colors: [0xFFF4C8, 0xFFFFFF], speed: 0.2 }); }
          else if (u.lit) k.say(pick(['Eid Mubarak! 🌙', 'Chand Mubarak! ✨', 'Lantern lit 🏮']), 1600);
        },
        tick: (t) => {
          lanterns.forEach((g) => { g.rotation.z = Math.sin(t * 1.2 + g.userData.ph) * 0.06; if (g.userData.lit) g.userData.light.intensity = 1.3 + Math.sin(t * 7 + g.userData.ph) * 0.15; });
          stars.material.opacity = 0.75 + Math.sin(t * 2) * 0.2; star.rotation.y = t;
        }
      };
    }
  };

  /* ───────── Onam: make the pookalam ───────── */
  S.onam = {
    cam: { dist: 15, pitch: 0.78, yaw: 0, target: [0, 0, 0.5], spin: 0.0007, maxPitch: 1.35, min: 9, max: 24 },
    build: function (THREE, scene, k) {
      k.sky(0xFFF1D6, 0xFFF1D6, 25, 70); k.hemi.intensity = 1.05; k.sun.intensity = 0.95; k.sun.color.set(0xFFF4E0);
      const floor = k.paint(256, 256, (g) => { g.fillStyle = '#A23B2A'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } });
      floor.wrapS = floor.wrapT = THREE.RepeatWrapping; floor.repeat.set(5, 5);
      const f = k.mesh(new THREE.CylinderGeometry(16, 16, 1, 64), new THREE.MeshStandardMaterial({ map: floor, roughness: 0.6 }), 0, -0.5, 0); f.castShadow = false;
      // banana plants around
      [[-9, -6], [9, -6], [-10, 4], [10, 5], [0, -10]].forEach(([x, z]) => {
        const g = k.group(x, 0, z);
        k.mesh(new THREE.CylinderGeometry(0.25, 0.35, 3.2, 10), k.mat(0x7A9A3A), 0, 1.6, 0, g);
        for (let i = 0; i < 5; i++) { const lf = k.mesh(new THREE.PlaneGeometry(0.9, 3.4), k.mat(0x3E8E41, { side: THREE.DoubleSide }), 0, 3.4, 0, g); lf.geometry.translate(0, 1.6, 0); lf.position.y = 3; lf.rotation.set(0.9, i / 5 * 6.283, 0, 'YXZ'); }
      });
      // brass lamp (nilavilakku)
      const brass = k.mat(0xD4A017, { metalness: 0.8, roughness: 0.3 });
      const lamp = k.group(5.8, 0, 2.5);
      k.mesh(k.lathe([[0, 0], [0.9, 0], [0.9, 0.12], [0.25, 0.3], [0.15, 1.6], [0.25, 2.2], [0.12, 2.4], [0.7, 2.5], [0.75, 2.6], [0, 2.6]], 24), brass, 0, 0, 0, lamp);
      const flames = [0, 1, 2, 3, 4].map((i) => flame(k, lamp, Math.cos(i / 5 * 6.283) * 0.6, 2.6, Math.sin(i / 5 * 6.283) * 0.6, 1, i === 0));
      // the pookalam
      const FL = [[0xFFD60A, 0xFFFFFF], [0xFF7A00, 0xFFC300], [0xC1121F, 0xFFD60A], [0x7B2CBF, 0xFFFFFF], [0xFF7A00, 0x2D6A4F]];
      const rings = [[0, 0.7, 1], [0.75, 1.6, 8], [1.65, 2.55, 12], [2.6, 3.5, 16], [3.55, 4.4, 24]];
      const parts = [];
      rings.forEach(([r0, r1, n], ri) => { for (let i = 0; i < n; i++) { const m = k.mesh(new THREE.RingGeometry(r0 + 0.03, r1 - 0.03, Math.max(6, 72 / n), 1, i / n * 6.283 + 0.02, 6.283 / n - 0.04), new THREE.MeshStandardMaterial({ color: 0xEBDCC6, roughness: 1, side: THREE.DoubleSide }), 0, 0.02, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false; m.userData = { ring: ri, i: i, done: false, ang: (i + 0.5) / n * 6.283, r: (r0 + r1) / 2 }; parts.push(m); } });
      const edge = k.mesh(new THREE.RingGeometry(4.42, 4.6, 96), k.basic(0x2D6A4F, { side: THREE.DoubleSide }), 0, 0.021, 0); edge.rotation.x = -Math.PI / 2;
      let done = 0;
      return {
        targets: parts,
        onTap: (m) => {
          if (m.userData.done) return false;
          m.userData.done = true; done++;
          const c = FL[m.userData.ring][m.userData.i % 2]; m.material.color.set(c);
          const p = new THREE.Vector3(Math.cos(m.userData.ang) * m.userData.r, 0.2, -Math.sin(m.userData.ang) * m.userData.r);
          k.burst(p, { n: 24, colors: [c, 0xFFFFFF], speed: 0.06, up: 1, gravity: 0.004, additive: false, size: 0.18 });
          if (done === parts.length) { k.say('Happy Onam! 🌼 Your pookalam is complete', 3500); k.burst(new THREE.Vector3(0, 1, 0), { n: 200, colors: [0xFFD60A, 0xFF7A00, 0xC1121F, 0x7B2CBF, 0xFFFFFF], speed: 0.18, up: 1, additive: false, size: 0.22, gravity: 0.004 }); }
          else if (done % 6 === 0 || done === 1) k.say('🌼 ' + done + ' of ' + parts.length + ' filled', 1600);
        },
        tick: (t) => { flames.forEach((fl) => fl.flicker(t)); }
      };
    }
  };

  /* ───────── Raksha Bandhan: the rakhi box ───────── */
  S.rakhi = {
    cam: { dist: 12, pitch: 0.36, yaw: 0, target: [0, 1.6, 0], spin: 0.0005, min: 8, max: 20 },
    build: function (THREE, scene, k) {
      k.sky(0x3D1F33, 0x3D1F33, 18, 50); k.hemi.intensity = 0.75; k.sun.intensity = 0.8; k.sun.color.set(0xFFE6F0);
      k.mesh(new THREE.CylinderGeometry(5.5, 5.5, 0.4, 48), k.mat(0x8B5A2B, { roughness: 0.6 }), 0, -0.2, 0);
      ground(k, 0x2A1424, 24, -0.4);
      // gift box
      const box = k.group(0, 0, 0);
      k.mesh(new THREE.BoxGeometry(2, 1.4, 2), k.mat(0xFF7AA8), 0, 0.7, 0, box);
      k.mesh(new THREE.BoxGeometry(2.04, 1.42, 0.3), k.mat(0xFFD23F, { metalness: 0.4 }), 0, 0.7, 0, box);
      k.mesh(new THREE.BoxGeometry(0.3, 1.42, 2.04), k.mat(0xFFD23F, { metalness: 0.4 }), 0, 0.7, 0, box);
      const lid = k.group(0, 1.4, 0, box);
      k.mesh(new THREE.BoxGeometry(2.2, 0.35, 2.2), k.mat(0xFF7AA8), 0, 0.17, 0, lid);
      [-0.35, 0.35].forEach((x) => { const b = k.mesh(new THREE.TorusGeometry(0.32, 0.1, 10, 20), k.mat(0xFFD23F, { metalness: 0.4 }), x, 0.55, 0, lid); b.rotation.y = Math.PI / 2; b.scale.x = 1.3; });
      // aarti thali
      const thali = k.group(-3.2, 0, 1.2);
      k.mesh(new THREE.CylinderGeometry(1.1, 1, 0.08, 32), k.mat(0xD4A017, { metalness: 0.8, roughness: 0.3 }), 0, 0.04, 0, thali);
      k.mesh(new THREE.SphereGeometry(0.22, 12, 8, 0, 6.283, 0, Math.PI / 2), k.mat(0xC1121F), 0.4, 0.08, 0.3, thali);
      [[0.2, -0.4], [-0.1, -0.5], [0.45, -0.25]].forEach(([x, z]) => k.mesh(new THREE.SphereGeometry(0.17, 12, 12), k.mat(0xFFB703), x, 0.25, z, thali));
      const tdiya = diya(k, thali, -0.45, 0.08, 0.1, true);
      // the wrist the rakhi gets tied on
      const skin = k.mat(0xC68642);
      const arm = k.mesh(new THREE.CylinderGeometry(0.42, 0.5, 4, 20), skin, 4.6, 1.1, 0.6); arm.rotation.z = Math.PI / 2;
      k.mesh(new THREE.SphereGeometry(0.55, 16, 14), skin, 2.4, 1.1, 0.6).scale.set(0.9, 0.75, 1);
      [0, 1, 2, 3].forEach((i) => k.mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 8), skin, 1.85, 1.3 - i * 0.18, 0.6 + 0.2, null).rotation.z = Math.PI / 2);
      const wrist = new THREE.Vector3(3.1, 1.1, 0.6);
      // rakhis
      const RK = [[0xC1121F, 0xFFD23F], [0xFF7A00, 0x06D6A0], [0x7B2CBF, 0xFFD23F], [0xFF4D6D, 0xFFFFFF], [0x118AB2, 0xFFD166], [0x2D6A4F, 0xFF7AA8]];
      const rakhis = RK.map(([c1, c2], i) => {
        const g = k.group(0, 1, 0); g.visible = false;
        k.mesh(new THREE.TorusGeometry(0.5, 0.035, 8, 40), k.mat(c1), 0, 0, 0, g);
        const flower = k.group(0, 0.5, 0, g);
        k.mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 24), k.mat(c2, { metalness: 0.5, roughness: 0.3 }), 0, 0, 0, flower).rotation.x = Math.PI / 2;
        for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283; k.mesh(new THREE.SphereGeometry(0.09, 10, 10), k.mat(c1), Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0, flower); }
        k.mesh(new THREE.SphereGeometry(0.1, 12, 12), k.mat(0xFFFFFF, { metalness: 0.9, roughness: 0.1 }), 0, 0, 0.06, flower);
        g.userData = { i: i, state: 'hidden', t: 0 }; return g;
      });
      let open = 0, tied = null;
      const ringPos = (i, t) => { const a = i / rakhis.length * 6.283 + t * 0.4; return new THREE.Vector3(Math.cos(a) * 2.1, 3 + Math.sin(t * 1.5 + i) * 0.15, Math.sin(a) * 2.1 * 0.6); };
      return {
        targets: [box].concat(rakhis),
        onTap: (obj) => {
          if (obj === box) { if (!open) { open = 0.001; k.say('Pick a rakhi to tie 🎀', 2200); } return; }
          const u = obj.userData; if (u.state !== 'float') return false;
          if (tied) { tied.userData.state = 'back'; tied.userData.t = 0; }
          u.state = 'tie'; u.t = 0; u.from = obj.position.clone(); tied = obj;
        },
        tick: (t, dt) => {
          tdiya.userData.flame.flicker(t);
          if (open && open < 1) {
            open = Math.min(1, open + dt * 1.2); lid.position.set(0, 1.4 - open * 1.22 + Math.sin(open * Math.PI) * 1.6, -open * 2.6); lid.rotation.x = -open * Math.PI * 2;
            if (open >= 1) rakhis.forEach((r) => { r.visible = true; r.userData.state = 'rise'; r.userData.t = 0; r.position.set(0, 1.2, 0); });
          }
          rakhis.forEach((r) => {
            const u = r.userData; u.t += dt;
            if (u.state === 'rise') { const e = Math.min(1, u.t / 1.2); r.position.lerpVectors(new THREE.Vector3(0, 1.2, 0), ringPos(u.i, t), e); r.scale.setScalar(0.3 + e * 0.7); if (e >= 1) u.state = 'float'; }
            else if (u.state === 'float') { r.position.copy(ringPos(u.i, t)); r.rotation.set(0, Math.sin(t + u.i) * 0.4, 0); }
            else if (u.state === 'tie') {
              const e = Math.min(1, u.t / 0.8); r.position.lerpVectors(u.from, wrist, e); r.position.y += Math.sin(e * Math.PI) * 0.8;
              r.rotation.set(0, e * Math.PI / 2, 0); r.scale.setScalar(1 - e * 0.05);
              if (e >= 1) { u.state = 'tied'; k.burst(wrist.clone(), { n: 80, colors: [0xFFD23F, 0xFFFFFF, 0xFF7AA8], speed: 0.1 }); k.say(pick(['Rakhi tied! 🎀 Happy Raksha Bandhan', 'A bond of love 💛', 'Tied with love 🎀'])); }
            } else if (u.state === 'tied') { r.position.copy(wrist); r.rotation.set(0, Math.PI / 2, 0); }
            else if (u.state === 'back') { const e = Math.min(1, u.t / 0.8); r.position.lerpVectors(wrist, ringPos(u.i, t), e); r.rotation.set(0, (1 - e) * Math.PI / 2, 0); if (e >= 1) u.state = 'float'; }
          });
        }
      };
    }
  };

  /* ───────── Birthday: blow out the candles ───────── */
  S.birthday = {
    cam: { dist: 12, pitch: 0.32, yaw: 0, target: [0, 2.2, 0], spin: 0.0007, min: 8, max: 20 },
    build: function (THREE, scene, k) {
      k.sky(0x2B1B48, 0x2B1B48, 20, 60); k.hemi.intensity = 0.7; k.sun.intensity = 0.75; k.sun.color.set(0xFFE6F6);
      ground(k, 0x231536, 30, -0.4);
      k.mesh(new THREE.CylinderGeometry(4, 4, 0.3, 48), k.mat(0xFFFFFF, { roughness: 0.5 }), 0, -0.15, 0);
      // cake
      const pink = k.mat(0xFF8FB1), cream = k.mat(0xFFF4E6), choc = k.mat(0x6B3E26);
      k.mesh(new THREE.CylinderGeometry(2.2, 2.2, 1.3, 48), pink, 0, 0.65, 0);
      k.mesh(new THREE.TorusGeometry(2.2, 0.14, 10, 60), cream, 0, 1.3, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, d = k.mesh(new THREE.SphereGeometry(0.16, 10, 10), cream, Math.cos(a) * 2.22, 1.15 - (i % 3) * 0.12, Math.sin(a) * 2.22); d.scale.y = 1.6; }
      k.mesh(new THREE.CylinderGeometry(1.5, 1.5, 1.1, 48), cream, 0, 1.85, 0);
      k.mesh(new THREE.TorusGeometry(1.5, 0.12, 10, 50), choc, 0, 2.4, 0).rotation.x = Math.PI / 2;
      const SPR = [0xFF4D6D, 0x06D6A0, 0xFFD23F, 0x3A86FF, 0xB388FF];
      for (let i = 0; i < 40; i++) { const a = k.rnd(0, 6.283), r = Math.sqrt(Math.random()) * 1.35, sp = k.mesh(new THREE.BoxGeometry(0.16, 0.04, 0.05), k.basic(pick(SPR)), Math.cos(a) * r, 2.42, Math.sin(a) * r); sp.rotation.y = k.rnd(0, 3); sp.castShadow = false; }
      // candles
      const stripe = k.paint(32, 128, (g) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 32, 128); g.fillStyle = '#FF4D6D'; for (let y = -32; y < 160; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(32, y + 16); g.lineTo(32, y + 26); g.lineTo(0, y + 10); g.fill(); } });
      const candles = [];
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * 6.283 + 0.3, g = k.group(Math.cos(a) * 0.9, 2.4, Math.sin(a) * 0.9);
        k.mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 12), new THREE.MeshStandardMaterial({ map: stripe }), 0, 0.45, 0, g);
        const fl = flame(k, g, 0, 0.92, 0, 1.3, i % 2 === 0);
        g.userData = { flame: fl, out: false }; candles.push(g);
      }
      // balloons around the room
      const balloons = [];
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * 6.283, R = k.rnd(13, 16), g = k.group(Math.cos(a) * R, k.rnd(3, 7), Math.sin(a) * R);
        k.mesh(new THREE.SphereGeometry(0.55, 16, 16), k.mat(pick(SPR), { roughness: 0.25 }), 0, 0, 0, g).scale.y = 1.2;
        const s = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -0.65, 0), new THREE.Vector3(0, -3, 0)]), new THREE.LineBasicMaterial({ color: 0xDDDDDD })); g.add(s);
        g.userData.ph = k.rnd(0, 6); g.userData.y = g.position.y; balloons.push(g);
      }
      let out = 0, relight = 0;
      return {
        targets: candles,
        onTap: (c) => {
          if (c.userData.out) return false;
          c.userData.out = true; out++;
          const p = new THREE.Vector3(); c.getWorldPosition(p); p.y += 1;
          k.burst(p, { n: 20, colors: [0xBBBBBB, 0x888888], speed: 0.02, gravity: -0.002, size: 0.3, additive: false, life: 1.6 });
          if (out === candles.length) { k.say('Happy Birthday! 🎂 Make a wish!', 3500); for (let i = 0; i < 4; i++) setTimeout(() => k.burst(new THREE.Vector3(k.rnd(-2, 2), 5, k.rnd(-2, 2)), { n: 90, colors: SPR, speed: 0.14, gravity: 0.003, size: 0.2, additive: false, life: 2.5 }), i * 250); relight = 7; }
          else k.say('💨 ' + (candles.length - out) + ' to go!', 1200);
        },
        tick: (t, dt) => {
          candles.forEach((c) => c.userData.flame.flicker(t, !c.userData.out));
          balloons.forEach((b) => { b.position.y = b.userData.y + Math.sin(t * 0.9 + b.userData.ph) * 0.3; b.rotation.z = Math.sin(t * 0.7 + b.userData.ph) * 0.1; });
          if (relight > 0) { relight -= dt; if (relight <= 0) { candles.forEach((c) => { c.userData.out = false; }); out = 0; k.say('Candles are lit again 🕯️', 1600); } }
        }
      };
    }
  };

  /* ───────── Work anniversary: the trophy shelf ───────── */
  S.anniversary = {
    cam: { dist: 13, pitch: 0.12, yaw: 0, target: [0, 3, 0], spin: 0, auto: false, minPitch: 0, maxPitch: 0.6, min: 9, max: 18 },
    build: function (THREE, scene, k) {
      k.sky(0x1A353C, 0x1A353C, 20, 60); k.hemi.intensity = 0.8; k.sun.intensity = 0.6;
      ground(k, 0x14292E, 24);
      k.mesh(new THREE.BoxGeometry(14, 8, 0.4), k.mat(0x234851), 0, 4, -1.4);
      const wood = k.mat(0x8B5A2B, { roughness: 0.5 });
      [1.2, 3.2, 5.2].forEach((y) => k.mesh(new THREE.BoxGeometry(11, 0.25, 1.6), wood, 0, y, -0.6));
      [-5.6, 5.6].forEach((x) => k.mesh(new THREE.BoxGeometry(0.25, 6.2, 1.6), wood, x, 3.6, -0.6));
      [-3.5, 0, 3.5].forEach((x) => { const sp = new THREE.SpotLight(0xFFF1D0, 1.1, 16, 0.5, 0.6); sp.position.set(x, 8.5, 3); sp.target.position.set(x, 3, -0.6); scene.add(sp); scene.add(sp.target); });
      const GOLD = k.mat(0xFFC93C, { metalness: 0.3, roughness: 0.3, emissive: 0x3A2A00 }), SILVER = k.mat(0xE3E8EC, { metalness: 0.3, roughness: 0.25, emissive: 0x202428 }), BRONZE = k.mat(0xD98A3D, { metalness: 0.3, roughness: 0.35, emissive: 0x2A1400 });
      const base = (g, m) => { k.mesh(new THREE.BoxGeometry(0.8, 0.25, 0.6), k.mat(0x2B2B2B), 0, 0.12, 0, g); k.mesh(new THREE.BoxGeometry(0.55, 0.3, 0.45), k.mat(0x3A3A3A), 0, 0.4, 0, g); };
      const cup = (x, y, m) => { const g = k.group(x, y, -0.6); base(g); k.mesh(k.lathe([[0, 0], [0.12, 0], [0.08, 0.3], [0.1, 0.5], [0.45, 0.75], [0.5, 1.25], [0.46, 1.27], [0, 0.9]], 28), m, 0, 0.55, 0, g); [-1, 1].forEach((s) => { const h = k.mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 16, Math.PI), m, s * 0.5, 1.5, 0, g); h.rotation.z = s * -Math.PI / 2; }); return g; };
      const starT = (x, y, m) => { const g = k.group(x, y, -0.6); base(g); const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.22 : 0.5, a = i / 10 * 6.283 + Math.PI / 2; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } k.mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5), m, 0, 0.8, 0, g); k.mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), m, 0, 1.5, -0.06, g); return g; };
      const medal = (x, y, m, c) => { const g = k.group(x, y, -0.6); base(g); [-0.12, 0.12].forEach((sx) => { const rb = k.mesh(new THREE.BoxGeometry(0.16, 0.7, 0.02), k.mat(c), sx, 1.05, 0, g); rb.rotation.z = sx * 1.6; }); k.mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 32), m, 0, 0.75, 0.05, g).rotation.x = Math.PI / 2; return g; };
      const plaque = (x, y, text) => { const g = k.group(x, y, -0.6); const tx = k.paint(256, 320, (c) => { c.fillStyle = '#5A3A22'; c.fillRect(0, 0, 256, 320); c.fillStyle = '#FFC93C'; c.fillRect(24, 40, 208, 240); c.fillStyle = '#5A3A22'; c.textAlign = 'center'; c.font = '700 64px Fredoka, sans-serif'; c.fillText(text, 128, 150); c.font = '600 34px Fredoka, sans-serif'; c.fillText('YEARS', 128, 210); }); const p = k.mesh(new THREE.BoxGeometry(0.9, 1.15, 0.1), [wood, wood, wood, wood, new THREE.MeshStandardMaterial({ map: tx, metalness: 0.3, roughness: 0.4 }), wood], 0, 0.62, 0, g); p.rotation.x = -0.12; return g; };
      const items = [cup(-3.8, 5.32, GOLD), starT(-1.3, 5.32, SILVER), plaque(1.3, 5.32, '5'), cup(3.8, 5.32, BRONZE),
        medal(-3.8, 3.32, GOLD, 0xC1121F), plaque(-1.3, 3.32, '3'), cup(1.3, 3.32, SILVER), starT(3.8, 3.32, GOLD),
        starT(-3.8, 1.32, BRONZE), cup(-1.3, 1.32, GOLD), medal(1.3, 1.32, SILVER, 0x118AB2), plaque(3.8, 1.32, '1')];
      items.forEach((g) => { g.userData = { spin: 0, ph: k.rnd(0, 6) }; });
      const cheers = ['Here’s to many more years! 🥂', 'Team legend! 🏆', 'Thank you for all you do 💛', 'Another year of awesome! 🎉', 'MVP of the year! ⭐', 'Proud to work with you! 🙌'];
      let c = 0, nextConf = 3;
      return {
        targets: items,
        onTap: (g) => {
          if (g.userData.spin > 0) return false;
          g.userData.spin = 0.001;
          const p = new THREE.Vector3(); g.getWorldPosition(p); p.y += 1.2; p.z += 0.4;
          k.burst(p, { n: 60, colors: [0xFFD23F, 0xFFFFFF], speed: 0.09 });
          k.say(cheers[c++ % cheers.length], 2200);
        },
        tick: (t, dt) => {
          items.forEach((g) => {
            const u = g.userData;
            if (u.spin > 0) { u.spin += dt / 1.1; const e = Math.min(1, u.spin); g.rotation.y = e * Math.PI * 2; g.position.y = g.userData.y0 + Math.sin(e * Math.PI) * 0.5; if (e >= 1) { u.spin = 0; g.rotation.y = 0; g.position.y = g.userData.y0; } }
            else { if (g.userData.y0 == null) g.userData.y0 = g.position.y; }
          });
          if (t > nextConf) { nextConf = t + 6; k.burst(new THREE.Vector3(k.rnd(-4, 4), 8, 1), { n: 60, colors: [0xFFD23F, 0x9DCC2F, 0xFF7AA8, 0x7FD3E8], speed: 0.06, gravity: 0.0015, size: 0.18, additive: false, life: 4, drag: 0.99 }); }
        }
      };
    }
  };

  T.SCENES3D = S;
})();
