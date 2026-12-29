/* Основа мира: пакет геометрии, деревья, камни, юрта, небо, карта отражений. */
(function () {
  const T = THREE, W = window.WORLD = {};
  const col = W.col = h => new T.Color(h).convertSRGBToLinear();
  W.THEMES = [{ sky: [0x8d9ad8, 0xffe0b8], cloud: .6, fog: 0x241f3f, sun: 0xfff0d2, ground: 0x6a5f90, rock: 0x9aa0a8, night: 0 }];
  W.height = () => 0;

  /* ---------- текстуры ---------- */
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const tex = W.tex = (c, rep) => { const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  W.cv = cv;
  W.rng = MATLIB.rng; const _r = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- пакет геометрии: неподвижные детали, одна сетка на материал ---------- */
  const MATN = ['plastic', 'wood', 'concrete', 'bricks', 'metal', 'fabric', 'rock', 'sand', 'grass', 'leaf'];
  W.M = {};
  W.initMats = () => { for (const n of MATN) W.M[n] = MATLIB.std(n, { envMapIntensity: .55 }); W.M.neon = new T.MeshBasicMaterial({ vertexColors: true }); W.M.neon.color.setScalar(1.7); W.M.rock.flatShading = true; W.M.foliage = MATLIB.std('leaf', { side: T.DoubleSide }); };
  class Batch {
    constructor() { this.o = {}; }
    b(m) { m = typeof m === 'string' ? m : 'plastic'; return this.o[m] || (this.o[m] = { p: [], n: [], c: [], u: [], s: m === 'neon' ? 1 : MATLIB.get(m === 'foliage' ? 'leaf' : m).scale }); }
    quad(o, v, n, c, uv, lo) { for (const i of [0, 1, 2, 0, 2, 3]) { const k = i < 2 ? lo : 1; o.p.push(...v[i]); o.n.push(...n); o.c.push(c.r * k, c.g * k, c.b * k); o.u.push(uv[i][0] / o.s, uv[i][1] / o.s); } }
    box(cx, y, cz, w, h, d, hex, mat) {       // y — низ; у основания стенки чуть темнее, как при мягком затенении
      const o = this.b(mat), c = col(hex), x0 = cx - w / 2, x1 = cx + w / 2, y1 = y + h, z0 = cz - d / 2, z1 = cz + d / 2, lo = mat === 'neon' ? 1 : h > 1.2 ? .72 : h > .5 ? .84 : 1, turn = mat === 'wood';
      const T2 = turn && d > w ? (x, z) => [z, x] : (x, z) => [x, z], SX = (x, yy) => turn && h > w ? [yy, x] : [x, yy], SZ = (z, yy) => turn && h > d ? [yy, z] : [z, yy];
      this.quad(o, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], c, [T2(x0, z1), T2(x1, z1), T2(x1, z0), T2(x0, z0)], 1);
      this.quad(o, [[x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], c, [SX(x0, y), SX(x1, y), SX(x1, y1), SX(x0, y1)], lo);
      this.quad(o, [[x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], c, [SX(x1, y), SX(x0, y), SX(x0, y1), SX(x1, y1)], lo);
      this.quad(o, [[x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], c, [SZ(z1, y), SZ(z0, y), SZ(z0, y1), SZ(z1, y1)], lo);
      this.quad(o, [[x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], c, [SZ(z0, y), SZ(z1, y), SZ(z1, y1), SZ(z0, y1)], lo);
      this.quad(o, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, -1, 0], c, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 1);
    }
    geo(g, x, y, z, hex, rx = 0, ry = 0, rz = 0, sc = 1, mat) {
      const o = this.b(mat), q = g.index ? g.toNonIndexed() : g, c = col(hex);
      const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), typeof sc === 'number' ? new T.Vector3(sc, sc, sc) : new T.Vector3(...sc));
      const nm = new T.Matrix3().getNormalMatrix(m), P = q.attributes.position, N = q.attributes.normal, v = new T.Vector3(), n = new T.Vector3();
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
        o.p.push(v.x, v.y, v.z); o.n.push(n.x, n.y, n.z); o.c.push(c.r, c.g, c.b);
        const a = Math.abs(n.x), b = Math.abs(n.y), e = Math.abs(n.z); const uv = b > a && b > e ? [v.x, v.z] : a > e ? [v.z, v.y] : [v.x, v.y]; o.u.push(uv[0] / o.s, uv[1] / o.s);
      }
    }
    build(cast = true) {
      const g = new T.Group();
      for (const k in this.o) { const o = this.o[k]; if (!o.p.length) continue;
        const b = new T.BufferGeometry(); for (const [a, q, n] of [['position', 'p', 3], ['normal', 'n', 3], ['color', 'c', 3], ['uv', 'u', 2]]) b.setAttribute(a, new T.Float32BufferAttribute(o[q], n));
        const m = new T.Mesh(b, W.M[k]); m.castShadow = cast && k !== 'neon'; m.receiveShadow = k !== 'neon'; g.add(m); }
      return g;
    }
  }
  W.Batch = Batch;
  const cyl = (a, b, h, s = 20) => new T.CylinderGeometry(a, b, h, s), cone = (r, h, s = 16) => new T.ConeGeometry(r, h, s), sph = (r, a = 20, b = 14) => new T.SphereGeometry(r, a, b);
  W.G = { cyl, cone, sph };

  /* ---------- формы: камни, кроны, пальмы ---------- */
  const lat = {}; const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y, z = 0) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = x - X, g = y - Y, h = z - Z, s = t => t * t * (3 - 2 * t), a = s(f), b = s(g), c = s(h), L = (p, q, t) => p + (q - p) * t; const F = k => L(L(hash(X, Y, k), hash(X + 1, Y, k), a), L(hash(X, Y + 1, k), hash(X + 1, Y + 1, k), a), b); return c ? L(F(Z), F(Z + 1), c) : F(Z); };
  W.vn = vn;
  const blob = (det, amp, fr, seed, sy = 1, smooth = true, cutB = 0) => { const g = new T.IcosahedronGeometry(1, det), p = g.attributes.position, v = new T.Vector3(); const f = (v) => 1 + (vn(v.x * fr + seed, v.y * fr + seed * 2, v.z * fr + 9) - .5) * amp; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const k = f(v); let y = v.y * k * sy; if (cutB) y = Math.max(-cutB, y); p.setXYZ(i, v.x * k, y, v.z * k); } g.computeVertexNormals(); if (smooth) { const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); n.setXYZ(i, v.x, v.y * .9 + .25, v.z); } } return g; };
  let rockG, leafG;
  W.initGeo = () => { rockG = [1, 2, 3, 4].map(i => blob(2, 1.05, 1.5, i * 7.3, .82, false, .55)); leafG = [1, 2, 3].map(i => blob(2, .62, 2.2, i * 5.1, .86)); for (const g of [...rockG, ...leafG]) g.userData.keep = 1; };
  W.rock = (b, x, y, z, s, hex, r, mat = 'rock') => b.geo(rockG[r() * 4 | 0], x, y, z, hex, (r() - .5) * .3, r() * 6.28, (r() - .5) * .3, Array.isArray(s) ? s : [s, s, s], mat);

  /* ---------- небо: один и тот же код для купола и отражения в воде ---------- */
  W.time = { value: 0 };
  W.wave = (A, x, z, t) => A * (Math.sin(x * .28 + z * .21 + t * 1.25) * .55 + Math.sin(z * .37 - x * .11 - t * 1.6) * .45);
  W.fog = { color: { value: new T.Color() }, near: { value: 70 }, far: { value: 260 } };
  W.skyU = { top: { value: new T.Color() }, bot: { value: new T.Color() }, night: { value: 0 }, cloud: { value: .5 }, sunC: { value: new T.Color(1, 1, 1) } };
  W.sunDir = new T.Vector3(.46, .74, .39).normalize();
  const skyUni = () => ({ sT: W.skyU.top, sB: W.skyU.bot, sN: W.skyU.night, sCl: W.skyU.cloud, sC: W.skyU.sunC, t: W.time, nz: { value: MATLIB.noise() } });
  const SKY = `uniform vec3 sT,sB,sC; uniform float sN,sCl,t; uniform sampler2D nz; const vec3 SD=vec3(${W.sunDir.x.toFixed(4)},${W.sunDir.y.toFixed(4)},${W.sunDir.z.toFixed(4)});
    vec3 skyAt(vec3 d,float q){ float h=max(d.y,0.); vec3 c=mix(sB,sT,pow(smoothstep(0.,.75,h),.62)); c+=sC*(pow(max(dot(d,SD),0.),8.)*.10);
      vec2 u=d.xz/(h+.16)*.055+vec2(t*.0009,0.); float n=texture2D(nz,u).r*.62+texture2D(nz,u*2.7+.3).r*.28+(q>.5?texture2D(nz,u*7.1).g*.10:.05);
      float cv=smoothstep(.86-sCl*.52,1.02-sCl*.42,n)*smoothstep(.015,.2,d.y);
      float s2=texture2D(nz,u+SD.xz*.02).r*.62+texture2D(nz,u*2.7+.3+SD.xz*.05).r*.28+.05; float sh=clamp((n-s2)*2.6+.62,0.,1.);
      vec3 cl=mix(mix(sT,vec3(.62,.66,.74),.7),mix(vec3(1.),sC,.35)*1.12,sh); cl=mix(cl,sB*.9+vec3(.05,.04,.09),sN*.75);
      return mix(c,cl,cv*(.92-.35*sN)); }`;
  const bark = 0x8a6a4c, P4 = Math.PI / 2;
  const D = W.D = {
    tree(b, x, y, z, r, k, c = [0x5f9438, 0x74a340, 0x4a7f38]) {
      const s = .95 + r() * .75, h = 2.6 + r() * 1.6; b.geo(cyl(.26, .46, h + 1, 9), x, y + (h + 1) / 2 * s - .3, z, bark, 0, r() * 6, (r() - .5) * .08, s, 'wood');
      const t = c[r() * c.length | 0]; for (const [a, e, i, q] of [[0, h + 1.6, 0, 2.1], [1.25, h + .7, .5, 1.45], [-1.15, h + .9, -.6, 1.5], [.1, h + .5, -1.25, 1.3], [-.3, h + 2.9, .3, 1.35]]) b.geo(leafG[r() * 3 | 0], x + a * s, y + e * s, z + i * s, t, r(), r() * 6.28, r(), q * s, 'leaf');
    },
    pine(b, x, y, z, r) { const s = 1 + r() * .7; b.geo(cyl(.2, .4, 3, 8), x, y + 1.3 * s, z, bark, 0, 0, 0, s, 'wood'); for (let i = 0; i < 4; i++) b.geo(leafG[r() * 3 | 0], x, y + (2.5 + i * 1.35) * s, z, [0x3f7d3a, 0x4a8a3c][i % 2], 0, r() * 6, 0, [(2.1 - i * .46) * s, (1.05 - i * .08) * s, (2.1 - i * .46) * s], 'leaf'); },
    bush(b, x, y, z, r) { const c = [0x6aa53a, 0x86b944][r() * 2 | 0]; for (let i = 0; i < 3; i++) b.geo(leafG[i], x + (r() - .5) * 1.4, y + .35, z + (r() - .5) * 1.4, c, 0, r() * 6, 0, .6 + r() * .55, 'leaf'); },
    flower(b, x, y, z, r) { const c = [0xff5c7a, 0xffd23e, 0xffffff, 0xb57bff][r() * 4 | 0]; for (let i = 0; i < 4; i++) { const X = x + (r() - .5) * 1.8, Z = z + (r() - .5) * 1.8, Y = W.height(X, Z); b.geo(cyl(.03, .03, .6, 5), X, Y + .3, Z, 0x4d8f35); b.geo(sph(.15, 8, 6), X, Y + .63, Z, c, 0, 0, 0, [1.4, .7, 1.4]); } },
    stone(b, x, y, z, r, k) { const s = .6 + r() * 1.7; W.rock(b, x, y + s * .15, z, s, W.THEMES[k].rock, r); if (r() < .5) W.rock(b, x + s, y, z + s * .6, s * .5, W.THEMES[k].rock, r); },
    yurt(b, x, y, z) {
      b.geo(cyl(2.7, 2.7, 2.6, 28), x, y + .9, z, 0xf4eedf, 0, 0, 0, 1, 'fabric'); b.geo(cyl(2.74, 2.74, .5, 28), x, y + 1.6, z, 0xb83226, 0, 0, 0, 1, 'fabric'); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; b.geo(new T.BoxGeometry(.3, .3, .06), x + Math.cos(a) * 2.76, y + 1.6, z + Math.sin(a) * 2.76, 0xf0c24a, 0, -a + P4, Math.PI / 4, 1, 'fabric'); }
      b.geo(cyl(.6, 2.9, 1.7, 28), x, y + 3, z, 0xe9dfc8, 0, 0, 0, 1, 'fabric'); b.geo(cyl(.7, .7, .2, 20), x, y + 3.9, z, 0xb83226); const s = x > 0 ? -1 : 1; b.box(x + s * 2.6, y - .3, z, .3, 2.1, 1.3, 0x2f6fa8, 'wood');
    },
  };
  W.sky = scene => {
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...skyUni(), fc: W.fog.color }, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: SKY + `uniform vec3 fc; varying vec3 p; void main(){ vec3 d=normalize(p); vec3 c=skyAt(d,1.); c+=sC*pow(max(dot(d,SD),0.),900.)*3.; c=mix(fc,c,smoothstep(-.01,.13,d.y)); gl_FragColor=vec4(c,1.);
      #include <encodings_fragment>
      }` });
    const sky = new T.Mesh(new T.SphereGeometry(420, 32, 20), m); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
    const r = W.rng(5), p = []; for (let i = 0; i < 700; i++) { const a = r() * 6.283, h = .1 + r() * .9, q = Math.sqrt(1 - h * h); p.push(Math.cos(a) * q * 400, h * 400, Math.sin(a) * q * 400); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(stars);
    W.skyObjs = [sky, stars]; W.starM = stars.material;
  };
  /* карта окружения: из неё берутся отражения и рассеянный свет */
  W.envFor = (R, th) => { const s = new T.Scene(), g = new T.SphereGeometry(10, 32, 24), p = g.attributes.position, c = [], a = col(th.sky[0]), b = col(th.sky[1]), e = col(th.ground).multiplyScalar(.42), sc = col(th.sun), q = new T.Color(), v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); if (v.y > 0) q.copy(b).lerp(a, Math.pow(v.y, .6)).multiplyScalar(th.night ? 1.6 : .82); else q.copy(b).lerp(e, Math.min(1, -v.y * 5)); const l = Math.pow(Math.max(0, v.dot(W.sunDir)), 40) * 3; c.push(q.r + sc.r * l, q.g + sc.g * l, q.b + sc.b * l); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }))); const pm = new T.PMREMGenerator(R), rt = pm.fromScene(s, .03); pm.dispose(); return rt.texture; };
})();
