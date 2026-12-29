/* Физика «Сақа»: бросок, удар, прочность блоков в джоулях. Только формулы §30–31 учебника.
   E = mv²/2, E = mgh, E = kx²/2; g = 9,8 Н/кг. Сопротивления воздуха нет. */
(function (root) {
  const P = root.planck || require('../vendor/planck.min.js'), V = P.Vec2, g = 9.8;
  const S = root.SIM = { g, H: 1 / 240 };
  S.Ek = (m, v) => m * v * v / 2; S.Eh = (m, h) => m * g * h; S.Ex = (k, x) => k * x * x / 2;
  S.R = { 1: .35, 2: .41, 4: .48 };                 // радиус саки, м (игровой)
  S.NAME = { glass: 'шыны', wood: 'ағаш', stone: 'тас' };
  S.ASYK = [.33, .5];                              // полуширина и полувысота асыка
  const DENS = { glass: 90, wood: 110, stone: 240 };

  class Sim {
    constructor(L) {
      this.L = L; this.t = 0; this.ev = []; this.saka = null; this.thrown = 0; this.kill = []; this.trail = [];
      const w = this.w = new P.World({ gravity: V(0, -g), allowSleep: true });
      const gr = w.createBody(); gr.createFixture(P.Edge(V(-60, 0), V(80, 0)), { friction: .8 }); gr.d = { t: 'ground' };
      this.items = L.items.map((o, i) => {
        const a = o.t === 'red' || o.t === 'gold', hw = a ? S.ASYK[0] : o.w / 2, hh = a ? S.ASYK[1] : o.h / 2;
        const b = w.createBody({ type: o.t === 'plinth' ? 'static' : 'dynamic', position: V(o.x, o.y + hh) });
        b.createFixture(P.Box(hw, hh), { density: o.t === 'plinth' ? 0 : a ? .8 / (4 * hw * hh) : DENS[o.t], friction: a ? .7 : .75, restitution: a ? .12 : .02 });
        const d = { i, t: o.t, S: o.S, cap: o.cap, hw, hh, b, x0: o.x, y0: o.y + hh, alive: true, down: false, o }; b.d = d; if (a) b.setAngularDamping(1.2); return d;
      });
      w.on('begin-contact', c => this.touch(c));
      w.on('pre-solve', c => { const a = c.getFixtureA().getBody(), b = c.getFixtureB().getBody(); if ((a.d && a.d.dead) || (b.d && b.d.dead)) c.setEnabled(false); });
      for (let i = 0; i < 60; i++) w.step(S.H * 2, 8, 4);
    }
    get E() { const v = this.saka.b.getLinearVelocity(); return S.Ek(this.saka.m, Math.hypot(v.x, v.y)); }
    touch(c) {
      const a = c.getFixtureA().getBody(), b = c.getFixtureB().getBody(), s = this.saka; if (!s || (a !== s.b && b !== s.b)) return;
      const d = (a === s.b ? b : a).d; if (!d || d.dead || d.t === 'ground' || d.t === 'plinth') { if (!s.landed) { s.landed = this.t; this.ev.push({ k: 'land', E: this.E, x: s.b.getPosition().x, y: s.b.getPosition().y }); } return; }
      /* До первой преграды и внутри ниши считаем по расчётной энергии: мишень стоит на уровне рогатки, поэтому E при ударе = E при броске.
         Если сака сначала стукнулась снаружи, энергия берётся настоящая. */
      const real = this.E, p = s.b.getPosition(), hk = this.L.kind === 'h', E = hk ? (d.t === 'gold' && s.in ? s.nom : real + s.m * .4 + .3) : s.in ? (real > .1 ? s.nom : 0) : s.landed ? Math.min(real, s.nom) : s.nom;
      if (d.t === 'red') { if (!d.down) { this.knock(d, 'saka'); d.dead = true; this.kill.push(d); } return; }   // асык лёгкий: отлетает, энергию саки почти не меняет
      if (d.t === 'gold') { if (E > d.cap + .5 && !d.down) { d.dead = d.down = true; this.kill.push(d); this.ev.push({ k: 'gold', d, E, cap: d.cap, x: d.b.getPosition().x, y: d.b.getPosition().y }); } else if (E > 1 && !d.hit) { d.hit = 1; this.ev.push({ k: 'goldok', d, E, cap: d.cap, x: p.x, y: p.y }); } return; }
      if (E < 1 || s.landed && E < d.S) return;
      if (E >= d.S - .01) {                                // энергии хватило: блок ломается, сака теряет ровно S джоулей
        const v = s.b.getLinearVelocity(), q = Math.max(.16, Math.sqrt(Math.max(0, E - d.S) / E)); s.in = 1; s.nom = Math.max(0, s.nom - d.S); d.dead = true; this.kill.push(d); s.b.setLinearVelocity(V(v.x * q, v.y * q)); s.lost += d.S; for (const o of this.items) if (o.t === 'red' && o.alive && !o.down && Math.hypot(o.b.getPosition().x - d.b.getPosition().x, o.b.getPosition().y - d.b.getPosition().y) < d.hw + .62 && !hk) { this.knock(o, 'saka'); o.dead = true; this.kill.push(o); }   // асык у самой преграды сбивают осколки
        if (!hk && !this.items.some(o => o.S && o.alive && !o.dead && Math.abs(o.x0 - d.x0) < 3)) { const o = this.items.find(q => q.t === 'gold' && q.alive && Math.abs(q.x0 - d.x0) < 3); if (o && s.nom > o.cap + .5) this.doom = { d: o, at: this.t + .16, E: s.nom }; }
        this.ev.push({ k: 'break', d, E, S: d.S, left: s.nom, x: d.b.getPosition().x, y: d.b.getPosition().y, px: p.x, py: p.y, vx: v.x, vy: v.y });
      } else { if (d.last && this.t - d.last < .4) return; d.last = this.t; d.crack = Math.max(d.crack || 0, E / d.S); this.ev.push({ k: 'hold', d, E, S: d.S, x: p.x, y: p.y }); }
    }
    knock(d, by) { d.down = true; d.at = this.t; const p = d.b.getPosition(), v = this.saka.b.getLinearVelocity(); this.ev.push({ k: 'knock', d, by, x: p.x, y: p.y, vx: v.x, vy: v.y, a: d.b.getAngle() }); }
    launch(m, x, y, vx, vy, nom) {
      if (this.saka) this.w.destroyBody(this.saka.b); const r = S.R[m], b = this.w.createBody({ type: 'dynamic', position: V(x, y), bullet: true, angularDamping: 1.5 });
      b.createFixture(P.Circle(r), { density: m / (Math.PI * r * r), friction: .5, restitution: .18 }); b.setLinearVelocity(V(vx, vy)); b.setAngularVelocity(-vx * .5); this.saka = { b, m, r, t0: this.t, landed: 0, lost: 0, E0: S.Ek(m, Math.hypot(vx, vy)), nom: nom == null ? S.Ek(m, Math.hypot(vx, vy)) : nom, y0: y }; b.d = { t: 'saka' }; this.thrown++; this.trail = [[x, y]]; this.quiet = 0;
    }
    step() {
      this.w.step(S.H, 8, 4); this.t += S.H; if (this.doom && this.t > this.doom.at) { const { d, E } = this.doom; this.doom = null; if (d.alive && !d.dead) { const p = d.b.getPosition(); d.dead = d.down = true; this.kill.push(d); this.ev.push({ k: 'gold', d, E, cap: d.cap, x: p.x, y: p.y }); } } for (const d of this.kill) { d.alive = false; this.w.destroyBody(d.b); } this.kill.length = 0;
      if (this.thrown) for (const d of this.items) if (d.t === 'red' && d.alive) {
        const p = d.b.getPosition(); if (!d.down && (Math.abs(d.b.getAngle()) > .95 || d.y0 - p.y > .3 || Math.abs(p.x - d.x0) > .9)) this.knock(d, 'fall');
        if (d.down && this.t - d.at > 1.5) { d.alive = false; this.w.destroyBody(d.b); this.ev.push({ k: 'gone', d, x: p.x, y: p.y }); }
      }
      const s = this.saka; if (s) { const p = s.b.getPosition(); if (!s.landed && (this.trail.length < 400) && Math.hypot(p.x - this.trail[this.trail.length - 1][0], p.y - this.trail[this.trail.length - 1][1]) > .3) this.trail.push([p.x, p.y]); }
      let e = 0; for (const d of this.items) if (d.alive && d.t !== 'plinth' && d.b.isAwake()) { const v = d.b.getLinearVelocity(); e = Math.max(e, Math.hypot(v.x, v.y), Math.abs(d.b.getAngularVelocity()) * .5); }
      if (s) { const v = s.b.getLinearVelocity(), p = s.b.getPosition(); if (Math.abs(p.x) < 34) e = Math.max(e, Math.hypot(v.x, v.y) * .4); } this.quiet = e < .12 ? (this.quiet || 0) + S.H : 0;
    }
    get left() { return this.items.filter(d => d.t === 'red' && !d.down).length; }
    get lostGold() { return this.items.some(d => d.t === 'gold' && d.dead); }
    get done() { return this.saka && (this.quiet > .45 || this.t - this.saka.t0 > 8) && !this.items.some(d => d.t === 'red' && d.down && d.alive); }
    /* первая опора под точкой: от неё отсчитывают высоту h */
    below(x, y, r) { let top = 0; for (const d of this.items) if (d.alive) { const p = d.b.getPosition(), up = Math.abs(Math.cos(d.b.getAngle())) > .7, hw = up ? d.hw : d.hh, hh = up ? d.hh : d.hw; if (Math.abs(p.x - x) < hw + r * .3 && p.y + hh <= y + .02) top = Math.max(top, p.y + hh); } return top; }
  }
  /* путь саки до первого препятствия: пунктир при прицеливании */
  S.path = (sim, m, x, y, vx, vy) => { const r = S.R[m], out = []; for (let t = 0; t < 6; t += .02) { const X = x + vx * t, Y = y + vy * t - g * t * t / 2; if (Y < r) break; let hit = false; for (const d of sim.items) if (d.alive && d.t !== 'red') { const p = d.b.getPosition(); if (Math.abs(p.x - X) < d.hw + r * .9 && Math.abs(p.y - Y) < d.hh + r * .9) hit = true; } out.push([X, Y]); if (hit) break; } return out; };
  S.Sim = Sim; if (typeof module !== 'undefined') module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
