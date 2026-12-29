/* Герой и детали. */
(function () {
  const T = THREE, W = WORLD, col = W.col, A = window.ACT = {};
  /* ---------- блок со снятыми фасками ---------- */
  function rounded(w, h, d, r, s = 3) {
    const g = new T.BoxGeometry(w, h, d, s, s, s).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3();
    const snap = (a, H) => { const q = Math.round((a / H + 1) / 2 * s); return q === 0 ? -H : q === s ? H : q === 1 ? -(H - r) : q === s - 1 ? (H - r) : a; };
    for (let i = 0; i < p.count; i++) {
      v.set(snap(p.getX(i), w / 2), snap(p.getY(i), h / 2), snap(p.getZ(i), d / 2));
      c.set(T.MathUtils.clamp(v.x, -w / 2 + r, w / 2 - r), T.MathUtils.clamp(v.y, -h / 2 + r, h / 2 - r), T.MathUtils.clamp(v.z, -d / 2 + r, d / 2 - r));
      v.sub(c); const L = v.length() || 1; v.multiplyScalar(1 / L); n.setXYZ(i, v.x, v.y, v.z); c.addScaledVector(v, r); p.setXYZ(i, c.x, c.y, c.z);
    }
    return g;
  }
  A.rounded = rounded;
  function merge(list) {
    const o = { position: [], normal: [], uv: [] };
    for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; for (const k in o) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i++) o[k].push(a[i]); } }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(o.position, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(o.normal, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(o.uv, 2)); return b;
  }
  A.blockG = rounded(1, 1, 1, .05); A.merge = merge;

  const M = (h, o = {}) => new T.MeshStandardMaterial({ color: col(h), roughness: .5, ...o });
  const MW = h => { const w = MATLIB.get('wood'); return M(h, { map: w.map, normalMap: w.normalMap, roughness: .7 }); }, MM = h => { const w = MATLIB.get('metal'); return M(h, { map: w.map, normalMap: w.normalMap, roughness: .32, metalness: .6 }); };
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; return q; };
  const cyl = (a, b, h, s = 16) => new T.CylinderGeometry(a, b, h, s);
  /* ---------- персонаж ---------- */
  const faceTex = old => W.tex(W.cv(256, 256, g => {
    g.clearRect(0, 0, 256, 256); g.lineCap = 'round'; g.fillStyle = '#17181c';
    for (const x of [92, 164]) { g.beginPath(); g.ellipse(x, 112, 10.5, 17, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + 3.5, 105, 3.8, 5, 0, 0, 7); g.fill(); g.fillStyle = '#17181c'; }
    g.lineWidth = 8; g.strokeStyle = old ? '#e9e9ea' : '#3a2417'; for (const [x, d] of [[92, 1], [164, -1]]) { g.beginPath(); g.moveTo(x - 15, 80 + d * 2); g.quadraticCurveTo(x, 72, x + 15, 80 - d * 2); g.stroke(); }
    if (!old) { g.strokeStyle = '#17181c'; g.lineWidth = 7; g.beginPath(); g.moveTo(96, 150); g.quadraticCurveTo(128, 182, 162, 148); g.stroke(); }
  }));
  /* одежда нарисована на деталях тела, как классическая рубашка */
  const cloth = (w, h, f) => { const n = MATLIB.get('fabric'); return new T.MeshStandardMaterial({ map: W.tex(W.cv(w, h, f)), roughness: .85 }); };
  const headG = () => { const p = [], R = .285, H = .52, e = .11; p.push(new T.Vector2(.0001, 0)); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI / 2; p.push(new T.Vector2(R - e + Math.cos(a) * e, e + Math.sin(a) * e)); } for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; p.push(new T.Vector2(R - e + Math.cos(a) * e, H - e + Math.sin(a) * e)); } p.push(new T.Vector2(.0001, H)); return new T.LatheGeometry(p, 32); };
  A.person = (o = {}) => {
    const g = new T.Group(), b = new T.Group(); g.add(b);
    const skin = M(o.skin || 0xe8b48a, { roughness: .55 }), shirtC = o.old ? '#f1ede4' : (o.shirt || '#2d7fd0'), pantsM = M(o.old ? 0xeee9de : 0x2c3a55, { roughness: .8 }), shoe = M(o.old ? 0x8a5f36 : 0xe9ecef);
    const front = cloth(256, 256, c => { c.fillStyle = shirtC; c.fillRect(0, 0, 256, 256); if (o.old) { c.strokeStyle = 'rgba(120,105,80,.35)'; c.lineWidth = 5; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(30 + i * 36, 0); c.quadraticCurveTo(10 + i * 34, 130, 40 + i * 32, 256); c.stroke(); } c.fillStyle = '#b83226'; c.beginPath(); c.moveTo(0, 0); c.lineTo(74, 0); c.lineTo(256, 210); c.lineTo(256, 256); c.lineTo(206, 256); c.lineTo(0, 40); c.fill(); }
      else { c.fillStyle = '#ff7a1c'; c.fillRect(0, 26, 104, 204); c.fillRect(152, 26, 104, 204); c.fillStyle = '#e4660c'; for (const y of [92, 156]) { c.fillRect(0, y, 104, 5); c.fillRect(152, y, 104, 5); } c.fillStyle = '#ece9df'; c.fillRect(0, 118, 104, 16); c.fillRect(152, 118, 104, 16); c.fillStyle = '#22262e'; for (const y of [74, 178]) { c.fillRect(96, y, 64, 11); c.fillStyle = '#c9ced6'; c.fillRect(118, y - 4, 20, 19); c.fillStyle = '#22262e'; } c.fillStyle = '#1f5f9e'; c.beginPath(); c.moveTo(96, 0); c.lineTo(160, 0); c.lineTo(128, 34); c.fill(); } });
    const back = cloth(128, 128, c => { c.fillStyle = shirtC; c.fillRect(0, 0, 128, 128); if (o.old) { c.fillStyle = '#b83226'; c.beginPath(); c.moveTo(128, 0); c.lineTo(91, 0); c.lineTo(0, 105); c.lineTo(0, 128); c.lineTo(25, 128); c.lineTo(128, 20); c.fill(); } else { c.fillStyle = '#ff7a1c'; c.fillRect(0, 13, 128, 102); c.fillStyle = '#ece9df'; c.fillRect(0, 59, 128, 8); } });
    const side = cloth(64, 128, c => { c.fillStyle = shirtC; c.fillRect(0, 0, 64, 128); if (!o.old) { c.fillStyle = '#ff7a1c'; c.fillRect(0, 13, 64, 102); c.fillStyle = '#ece9df'; c.fillRect(0, 59, 64, 8); } });
    const top = M(o.old ? 0xf1ede4 : new T.Color(shirtC).getHex(), { roughness: .85 });
    const box = (w, h, d, mats, y) => { const G = rounded(w, h, d, .018); const n = G.attributes.position.count / 6; G.clearGroups(); for (let i = 0; i < 6; i++) G.addGroup(i * n, n, i); const q = new T.Mesh(G, mats); q.position.y = y; q.castShadow = q.receiveShadow = true; return q; };
    b.add(box(.72, .74, .36, [side, side, top, top, front, back], 1.11));
    const head = new T.Group(); head.position.y = 1.485; head.add(mesh(headG(), skin));
    const fg = new T.CylinderGeometry(.289, .289, .52, 24, 1, true, -.95, 1.9), f = new T.Mesh(fg, new T.MeshStandardMaterial({ map: faceTex(o.old), transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 })); f.position.y = .26; head.add(f); b.add(head);
    const sleeve = c2 => cloth(64, 128, c => { c.fillStyle = '#' + new T.Color(o.skin || 0xe8b48a).getHexString(); c.fillRect(0, 0, 64, 128); c.fillStyle = shirtC; c.fillRect(0, 0, 64, c2); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, c2 - 4, 64, 4); });
    const arm = sleeve(o.old ? 46 : 66), limb = (x, y, m, foot) => { const p = new T.Group(); p.position.set(x, y, 0); p.add(box(.355, .74, .355, m, -.33)); if (foot) { const q = mesh(rounded(.362, .16, .4, .02), shoe, 0, -.63, .02); p.add(q); } b.add(p); return p; };
    const LA = limb(-.54, 1.44, [arm, arm, top, skin, arm, arm]), RA = limb(.54, 1.44, [arm, arm, top, skin, arm, arm]), LL = limb(-.181, .72, pantsM, 1), RL = limb(.181, .72, pantsM, 1);
    const hair = (pts, m) => { for (const [x, y, z, a, c, d, e = .06] of pts) head.add(mesh(rounded(a, c, d, e, 4), m, x, y, z)); };
    if (!o.old) {
      const hc = o.hat || 0xffc21f, hm = M(hc, { roughness: .35 });
      head.add(mesh(new T.SphereGeometry(.345, 28, 14, 0, 6.284, 0, 1.57).scale(1, .86, 1.04), hm, 0, .37)); head.add(mesh(new T.CylinderGeometry(.385, .4, .05, 28), hm, 0, .37, .02)); head.add(mesh(rounded(.09, .05, .7, .02), hm, 0, .655, 0));
      head.add(mesh(rounded(.17, .15, .08, .03), M(0x2b3038), 0, .5, .335)); const lp = mesh(cyl(.062, .062, .04, 16), new T.MeshBasicMaterial({ color: 0xfff6d0 }), 0, .5, .385); lp.rotation.x = Math.PI / 2; head.add(lp);
      if (o.stache) hair([[-.08, .13, .29, .17, .07, .07, .03], [.08, .13, .29, .17, .07, .07, .03]], M(0x3a2417));
    } else if (o.old) {
      const w = M(0xf2f2f3, { roughness: .9 }); hair([[0, .06, .2, .5, .24, .22, .09], [0, -.12, .22, .4, .3, .18, .08], [0, -.3, .21, .24, .22, .13, .06], [0, .19, .295, .3, .06, .07, .03], [0, .3, -.17, .6, .36, .32, .1], [-.27, .27, .02, .12, .26, .34, .05], [.27, .27, .02, .12, .26, .34, .05]], w);
      const lf = M(0x5f9a3a); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, l = mesh(rounded(.05, .08, .17, .02), lf, Math.sin(a) * .305, .43, Math.cos(a) * .305); l.rotation.set(0, a + 1.2, .4); head.add(l); }
      b.add(box(.75, .5, .4, M(0xf1ede4, { roughness: .9 }), .56));
    }
    if (o.name) { const c = W.cv(384, 96, q => { q.font = '700 54px Rubik, Arial'; q.textAlign = 'center'; q.lineWidth = 9; q.lineJoin = 'round'; q.strokeStyle = 'rgba(0,0,0,.6)'; q.strokeText(o.name, 192, 66); q.fillStyle = '#fff'; q.fillText(o.name, 192, 66); }), t = new T.Sprite(new T.SpriteMaterial({ map: W.tex(c), depthTest: true, fog: false })); t.scale.set(2.2, .55, 1); t.position.y = 2.55; g.add(t); }
    g.userData = { LA, RA, LL, RL, b, head }; return g;
  };
  A.walk = (g, t, v, air) => { const u = g.userData, a = Math.sin(t * 11) * Math.min(1, v / 5) * .95; const k = .35; const to = (o, x) => o.rotation.x += (x - o.rotation.x) * k; if (air) { to(u.LA, -2.7); to(u.RA, -2.7); to(u.LL, .35); to(u.RL, -.35); } else { to(u.LA, a); to(u.RA, -a); to(u.LL, -a); to(u.RL, a); } };

  Object.assign(A, { M, MW, MM, mesh, cyl });
  /* кирка: голова цветом по уровню */
  A.pickaxe = hex => { const g = new T.Group(), hm = M(hex, { roughness: .3, metalness: .35 }); g.add(mesh(rounded(.1, 1.15, .1, .03), MW(0x9a6236), 0, .3)); g.add(mesh(rounded(.24, .2, .2, .04), hm, 0, .84)); for (const s of [-1, 1]) { const a = mesh(rounded(.42, .16, .15, .04), hm, s * .27, .81); a.rotation.z = -s * .22; g.add(a); const b = mesh(new T.ConeGeometry(.085, .3, 4), hm, s * .57, .7); b.rotation.z = -s * (Math.PI / 2 + .45); g.add(b); } return g; };
  A.nugget = hex => M(hex, { roughness: .22, metalness: .25, flatShading: true, emissive: col(hex), emissiveIntensity: .22 });
})();
