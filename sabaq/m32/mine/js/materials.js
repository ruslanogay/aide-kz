/* Материалы: текстуры и карты нормалей считаются при загрузке, файлов картинок нет. */
(function () {
  const T = THREE, X = window.MATLIB = {};
  X.rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  /* бесшовный шум: fx, fy — число клеток на текстуру */
  X.fbm = (S, fx, fy, oct, seed) => {
    const o = new Float32Array(S * S), r = X.rng(seed); let amp = 1, sum = 0;
    for (let k = 0; k < oct; k++) {
      const L = new Float32Array(fx * fy); for (let i = 0; i < L.length; i++) L[i] = r();
      const ix = new Int32Array(S), wx = new Float32Array(S); for (let x = 0; x < S; x++) { const p = x / S * fx, i = Math.floor(p), f = p - i; ix[x] = i; wx[x] = f * f * (3 - 2 * f); }
      for (let y = 0; y < S; y++) { const p = y / S * fy, j = Math.floor(p), f = p - j, w = f * f * (3 - 2 * f), a = j * fx, b = (j + 1) % fy * fx; for (let x = 0; x < S; x++) { const i = ix[x], n = (i + 1) % fx, q = wx[x], u = L[a + i] + (L[a + n] - L[a + i]) * q, v = L[b + i] + (L[b + n] - L[b + i]) * q; o[y * S + x] += (u + (v - u) * w) * amp; } }
      sum += amp; amp *= .5; fx *= 2; fy *= 2;
    }
    for (let i = 0; i < o.length; i++) o[i] /= sum; return o;
  };
  const canvas = S => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const wrap = (c, srgb) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.encoding = T.sRGBEncoding; return t; };
  X.pixels = (S, f) => { const c = canvas(S), g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data; for (let i = 0; i < S * S; i++) { const p = f(i, i % S, i / S | 0); d[i * 4] = p[0] * 255; d[i * 4 + 1] = p[1] * 255; d[i * 4 + 2] = p[2] * 255; d[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); return c; };
  X.normal = (h, S, k) => { const c = canvas(S), g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x, dx = (h[y * S + (x + 1) % S] - h[y * S + (x + S - 1) % S]) * k, dy = (h[(y + 1) % S * S + x] - h[(y + S - 1) % S * S + x]) * k, l = 1 / Math.sqrt(dx * dx + dy * dy + 1); d[i * 4] = (-dx * l * .5 + .5) * 255; d[i * 4 + 1] = (dy * l * .5 + .5) * 255; d[i * 4 + 2] = (l * .5 + .5) * 255; d[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); return c; };
  const lum = (c, S) => { const d = c.getContext('2d').getImageData(0, 0, S, S).data, h = new Float32Array(S * S); for (let i = 0; i < h.length; i++) h[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 765; return h; };
  const strokes = (c, S, n, seed, draw) => { const g = c.getContext('2d'), r = X.rng(seed); g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, q = draw(i / n, r), m = 26; for (const a of x < m ? [0, S] : x > S - m ? [0, -S] : [0]) for (const b of y < m ? [0, S] : y > S - m ? [0, -S] : [0]) q(g, x + a, y + b); } };

  const set = {};
  X.get = n => set[n] || (set[n] = make[n]());
  const pack = (c, h, S, k, scale, o) => ({ map: wrap(c, true), normalMap: wrap(X.normal(h, S, k)), scale, canvas: c, ...o });
  const make = {
    grass() { const S = 512, n = X.fbm(S, 5, 5, 4, 3), c = X.pixels(S, i => { const v = .40 + n[i] * .28; return [v * .98, v, v * .86]; });
      strokes(c, S, 11000, 8, (q, r) => { const a = r() * 6.283, l = 7 + r() * 13, v = (90 + q * 120 + r() * 42) | 0, w = 1.1 + r() * 1.3, b = (r() - .5) * 8; return (g, x, y) => { g.strokeStyle = `rgb(${v},${v + 3},${v * .8 | 0})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + b, y + Math.sin(a) * l * .5 - b, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }; });
      return pack(c, lum(c, S), S, 2.6, 3.4, { roughness: .95 }); },
    leaf() { const S = 256, c = X.pixels(S, () => [.34, .36, .3]); strokes(c, S, 1700, 4, (q, r) => { const a = r() * 6.283, l = 6 + r() * 8, v = (95 + q * 135 + r() * 25) | 0; return (g, x, y) => { g.fillStyle = `rgb(${v},${v},${v * .84 | 0})`; g.beginPath(); g.ellipse(x, y, l, l * .5, a, 0, 7); g.fill(); g.strokeStyle = `rgba(60,70,50,.35)`; g.lineWidth = 1; g.stroke(); }; }); return pack(c, lum(c, S), S, 3, 2.2, { roughness: .9 }); },
    sand() { const S = 512, a = X.fbm(S, 6, 6, 3, 11), f = X.fbm(S, 90, 90, 2, 12), h = new Float32Array(S * S), c = X.pixels(S, (i, x, y) => { const q = Math.sin((y / S * 13 + a[i] * 2.6) * 6.283) * .5 + .5; h[i] = q * .16 + f[i] * .20 + a[i] * .3; const v = .74 + f[i] * .17 + (q - .5) * .05 + (a[i] - .5) * .14; return [v, v * .985, v * .95]; }); return pack(c, h, S, 5, 5, { roughness: .96 }); },
    rock() { const S = 512, a = X.fbm(S, 4, 9, 5, 21), b = X.fbm(S, 7, 7, 5, 22), f = X.fbm(S, 60, 60, 2, 23), h = new Float32Array(S * S), c = X.pixels(S, i => { const r = 1 - Math.abs(b[i] * 2 - 1), cr = Math.pow(clamp(r), 10), st = Math.abs((a[i] * 7) % 1 - .5) * 2; h[i] = a[i] * .9 + st * .16 - cr * .38 + f[i] * .07; const v = .50 + a[i] * .40 + st * .09 - cr * .3 + (f[i] - .5) * .16; return [v, v * .985, v * .96]; }); return pack(c, h, S, 5.5, 7, { roughness: .92 }); },
    wood() { const S = 512, a = X.fbm(S, 2, 26, 4, 31), w = X.fbm(S, 3, 5, 3, 32), h = new Float32Array(S * S), c = X.pixels(S, (i, x, y) => { const g = Math.sin((y / S * 22 + w[i] * 1.8) * 6.283) * .5 + .5; h[i] = a[i] * .5 + g * .05; const v = .70 + a[i] * .32 - g * .05; return [v, v * .965, v * .92]; }); return pack(c, h, S, 3, 2.6, { roughness: .72 }); },
    plastic() { const S = 256, f = X.fbm(S, 64, 64, 2, 41), c = X.pixels(S, i => { const v = .965 + (f[i] - .5) * .05; return [v, v, v]; }); return pack(c, f, S, .55, 1.4, { roughness: .46 }); },
    concrete() { const S = 512, a = X.fbm(S, 5, 5, 5, 51), f = X.fbm(S, 110, 110, 1, 52), h = new Float32Array(S * S), c = X.pixels(S, (i, x, y) => { const e = Math.min(x, y, S - 1 - x, S - 1 - y), s = e < 3 ? .5 : e < 6 ? .8 : 1; h[i] = a[i] * .22 + f[i] * .1 + (s - 1) * .5; const v = (.76 + a[i] * .24 + (f[i] - .5) * .12) * (s * .35 + .65); return [v, v, v * .99]; }); return pack(c, h, S, 4, 4, { roughness: .88 }); },
    bricks() { const S = 512, a = X.fbm(S, 8, 8, 4, 61), f = X.fbm(S, 80, 80, 2, 62), r = X.rng(6), R = Array.from({ length: 64 }, r), h = new Float32Array(S * S), c = X.pixels(S, (i, x, y) => { const row = y / 64 | 0, X0 = (x + (row % 2) * 64) % S, col = X0 / 128 | 0, u = X0 % 128, v = y % 64, e = Math.min(u, v, 127 - u, 63 - v), m = e < 4 ? 0 : e < 8 ? (e - 4) / 4 : 1; h[i] = m * .42 + a[i] * .2 + f[i] * .08; const q = (.72 + R[row * 4 + col] * .22 + (a[i] - .5) * .25) * (.62 + .38 * m) + (f[i] - .5) * .08; return [q, q * .985, q * .965]; }); return pack(c, h, S, 4.5, 4, { roughness: .9 }); },
    metal() { const S = 256, a = X.fbm(S, 2, 80, 3, 71), b = X.fbm(S, 4, 4, 3, 72), c = X.pixels(S, i => { const v = .84 + (a[i] - .5) * .18 + (b[i] - .5) * .1; return [v, v, v]; }); return pack(c, a, S, 1.1, 2, { roughness: .38, metalness: .55 }); },
    fabric() { const S = 256, f = X.fbm(S, 40, 40, 2, 81), h = new Float32Array(S * S), c = X.pixels(S, (i, x, y) => { h[i] = (Math.sin(x * .8) + Math.sin(y * .8)) * .1 + f[i] * .2; const v = .9 + (f[i] - .5) * .1; return [v, v, v]; }); return pack(c, h, S, 2, 1, { roughness: .95 }); }
  };
  X.std = (n, o = {}) => { const s = X.get(n); return new T.MeshStandardMaterial({ vertexColors: true, map: s.map, normalMap: s.normalMap, roughness: s.roughness, metalness: s.metalness || 0, ...o }); };
  // шум для облаков, воды и крупных пятен: r, g — два разных fbm
  X.noise = () => set.noise || (set.noise = (() => { const S = 256, a = X.fbm(S, 5, 5, 6, 91), b = X.fbm(S, 9, 9, 5, 92), st = q => { let lo = 9, hi = -9; for (const v of q) { lo = Math.min(lo, v); hi = Math.max(hi, v); } return v => (v - lo) / (hi - lo); }, A = st(a), B = st(b); return wrap(X.pixels(S, i => [A(a[i]), B(b[i]), 0]), false); })());
  X.ripple = () => set.ripple || (set.ripple = (() => { const S = 256, a = X.fbm(S, 9, 9, 4, 95), h = a.map(v => 1 - Math.abs(v * 2 - 1)); return wrap(X.normal(h, S, 4), false); })());

  /* блоки лодки: каждая сторона — 1 м */
  const plank = (S, n, seed, base, dark, vert, gapDark = .45) => { const a = X.fbm(S, vert ? 20 : 2, vert ? 2 : 20, 4, seed), w = X.fbm(S, 3, 3, 3, seed + 1), r = X.rng(seed + 2), t = Array.from({ length: n }, () => r()), h = new Float32Array(S * S), c = X.pixels(S, (i, x, y) => { const p = (vert ? x : y) / S * n, b = p | 0, f = p - b, e = Math.min(f, 1 - f) * S / n, m = e < 2.2 ? 0 : e < 5 ? (e - 2.2) / 2.8 : 1, g = Math.sin(((vert ? x : y) / S * 9 + w[i] * 3.2 + t[b] * 5) * 6.283) * .5 + .5, k = clamp(.62 + (a[i] - .5) * 1.1 - g * .26 + (t[b] - .5) * .34); h[i] = m * .5 + a[i] * .22 - g * .05; const s = gapDark + (1 - gapDark) * m; return [0, 1, 2].map(q => clamp((dark[q] + (base[q] - dark[q]) * k) * s)); }); return [c, h]; };
  const B = 256;
  X.block = {
    pine: () => plank(B, 3, 101, [.96, .76, .48], [.70, .44, .20]),
    oak: () => plank(B, 3, 111, [.56, .34, .18], [.24, .125, .055], true),
    birch: () => { const [c, h] = plank(B, 2, 121, [.99, .96, .88], [.86, .80, .68]), g = c.getContext('2d'), r = X.rng(9); for (let i = 0; i < 26; i++) { const x = r() * B, y = r() * B, w = 10 + r() * 34; g.fillStyle = `rgba(48,42,38,${.55 + r() * .4})`; g.beginPath(); g.ellipse(x, y, w / 2, 1.4 + r() * 2.2, 0, 0, 7); g.fill(); } return [c, h]; },
    cork: () => { const c = X.pixels(B, () => [.62, .42, .26]), r0 = [[214, 164, 112], [186, 132, 84], [150, 98, 58], [228, 182, 132], [120, 76, 46]]; strokes(c, B, 1500, 14, (q, r) => { const p = r0[r() * 5 | 0], a = r() * 3, w = 2.5 + r() * 6; return (g, x, y) => { g.fillStyle = `rgb(${p})`; g.beginPath(); g.ellipse(x, y, w, w * .7, a, 0, 7); g.fill(); }; }); return [c, lum(c, B)]; },
    ice: () => { const a = X.fbm(B, 4, 4, 5, 131), h = new Float32Array(B * B); return [X.pixels(B, i => { const r = 1 - Math.abs(a[i] * 2 - 1), k = Math.pow(clamp(r), 16); h[i] = a[i] * .5 + k * .2; return [clamp(.62 + k * .36 + a[i] * .1), clamp(.85 + k * .15), 1]; }), h]; },
    brick: () => { const a = X.fbm(B, 8, 8, 4, 141), f = X.fbm(B, 60, 60, 2, 142), r = X.rng(5), R = Array.from({ length: 32 }, r), h = new Float32Array(B * B); return [X.pixels(B, (i, x, y) => { const row = y / 64 | 0, u0 = (x + (row % 2) * 64) % B, col = u0 / 128 | 0, u = u0 % 128, v = y % 64, e = Math.min(u, v, 127 - u, 63 - v), m = e < 3 ? 0 : e < 6 ? (e - 3) / 3 : 1, q = .8 + R[row * 2 + col] * .28 + (a[i] - .5) * .4 + (f[i] - .5) * .2; h[i] = m * .55 + a[i] * .18 + f[i] * .1; return m < .5 ? [.74, .70, .65] : [clamp(.70 * q), clamp(.27 * q), clamp(.19 * q)]; }), h]; },
    alu: () => { const a = X.fbm(B, 2, 90, 3, 151), h = new Float32Array(B * B); return [X.pixels(B, (i, x, y) => { const e = Math.min(x, y, B - 1 - x, B - 1 - y), m = e < 7 ? e / 7 : 1, v = .80 + (a[i] - .5) * .24; h[i] = m * .4 + a[i] * .06; return [v * .98, v, v * 1.03].map(q => clamp(q * (.8 + .2 * m))); }), h]; },
    iron: () => { const a = X.fbm(B, 6, 6, 4, 161), h = new Float32Array(B * B); return [X.pixels(B, (i, x, y) => { const cx = x / 32 | 0, cy = y / 32 | 0, u = x % 32 - 16, v = y % 32 - 16, s = (cx + cy) % 2 ? 1 : -1, p = (u + v * s) * .707, q = (u * s - v) * .707, d = p * p / 121 + q * q / 14, m = d < 1 ? Math.min(1, (1 - d) * 2.2) : 0, r = clamp(a[i] * 2.4 - 1.45); h[i] = m * .4 + a[i] * .1; const w = .30 + m * .17 + (a[i] - .5) * .12; return [clamp(w + r * .22), clamp(w * 1.01 + r * .06), clamp(w * 1.05 - r * .06)]; }), h]; },
    pont: () => { const a = X.fbm(B, 5, 5, 4, 171), h = new Float32Array(B * B); return [X.pixels(B, (i, x, y) => { const e = Math.min(x, y, B - 1 - x, B - 1 - y), rv = [24, 88, 168, 232].some(p => [24, 232].some(q => Math.hypot(x - p, y - q) < 6 || Math.hypot(x - q, y - p) < 6)), rib = Math.abs(x - 128) < 5 || Math.abs(y - 128) < 5, m = e < 5 ? e / 5 : 1; h[i] = m * .3 + (rv ? .3 : 0) + (rib ? .28 : 0) + a[i] * .05; const v = .86 + (a[i] - .5) * .3, str = Math.abs(y - 128) > 58 && Math.abs(y - 128) < 78; return (str ? [.95, .95, .95] : [.13, .42, .74]).map(q => clamp(q * v * (rv || rib ? 1.12 : 1) * (.7 + .3 * m))); }), h]; }
  };
  X.blockMat = (t, o) => { const [c, h] = X.block[t](), m = new T.MeshStandardMaterial({ map: wrap(c, true), normalMap: wrap(X.normal(h, B, 4.5)), ...o }); return [m, c]; };
})();
