/* Окна: расчёт подъёма, задачи у плит, магазин, формулы. */
(function () {
  const P = PH, U = window.UI = {}, $ = s => window.MINE_ROOT.querySelector(s), { v, frac, eq, fmt } = P;
  const sheet = $('#sheet'), box = $('#sheet .in'); let onClose = null;
  U.isOpen = () => !sheet.hidden; U.mode = '';
  U.open = (mode, cls, html, close) => { U.mode !== mode && U.onOpen && U.onOpen(); U.mode = mode; sheet.className = cls; box.innerHTML = html; sheet.hidden = false; box.scrollTop = 0; onClose = close || null; box.querySelectorAll('[data-x]').forEach(b => b.onclick = U.close); box.focus({ preventScroll: true }); };
  U.close = () => { if (sheet.hidden) return; sheet.hidden = true; box.innerHTML = ''; U.mode = ''; const f = onClose; onClose = null; f && f(); if (window.MINE_ROOT.activeElement) window.MINE_ROOT.activeElement.blur(); };
  const head = (t, c = '') => `<div class="hd ${c}"><h2>${t}</h2><button class="x" data-x aria-label="Жабу">✕</button></div>`;
  let tt; U.toast = (t, ms = 2600) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), ms); };
  U.hint = t => { const e = $('#hint p'); if (e.innerHTML !== t) e.innerHTML = t; };
  U.pop = (t, x, y, c) => { const b = document.createElement('b'); b.textContent = t; b.style.left = x + 'px'; b.style.top = y + 'px'; if (c) b.style.color = c; $('#pop').append(b); setTimeout(() => b.remove(), 1300); };

  /* поле ответа: число или выражение, своя клавиатура */
  const KEYS = ['7', '8', '9', '·', '⌫', '4', '5', '6', ':', 'C', '1', '2', '3', '(', ')', '0', ',', '+', '−', '='];
  const field = u => `<div class="ans"><input id="ans" inputmode="none" autocomplete="off" aria-label="Жауап" placeholder="Сан немесе өрнек"><span>${u}</span></div><div class="ev" aria-live="polite"></div><div class="pad">${KEYS.map(k => `<button type="button" class="${/[\d,]/.test(k) ? '' : 'op'}" aria-label="${{ '⌫': 'Өшіру', C: 'Тазалау', '=': 'Есептеу' }[k] || k}">${k}</button>`).join('')}</div>`;
  function bind(submit) {
    const i = box.querySelector('#ans'), e = box.querySelector('.ev'), val = () => P.parse(i.value), show = () => { const x = val(); e.textContent = /[·*:/+−()-]/.test(i.value.slice(1)) && isFinite(x) ? `= ${fmt(x, 3)}` : ''; };
    i.oninput = show; i.onkeydown = q => { q.stopPropagation(); if (q.key === 'Enter') submit(val()); if (q.key === 'Escape') U.close(); };
    box.querySelectorAll('.pad button').forEach(b => b.onclick = () => { const k = b.textContent; if (k === '⌫') i.value = i.value.slice(0, -1); else if (k === 'C') i.value = ''; else if (k === '=') { const x = val(); if (isFinite(x)) i.value = String(+x.toFixed(4)).replace('.', ','); } else i.value += k; show(); if (matchMedia('(hover:hover)').matches) i.focus(); });
    if (matchMedia('(hover:hover)').matches) i.focus(); return val;
  }

  /* ---------- подъём ---------- */
  U.lift = (o, api) => { // o: kind, h, max, cap, Nmax, auto, seed
    let m = o.m || o.max, hint = 0; const step = 10;
    const draw = (keep = '') => {
      const L = o.L = P.lift(o.kind, { m, h: o.h, Nmax: o.Nmax, rnd: MATLIB.rng(o.seed) }); if (o.t) { L.t = o.t; L.N = L.A / L.t; } else if (o.kind[0] === 'N') o.t = L.t;
      if (o.Ab) { L.Ab = o.Ab; L.mx = L.Ab / (P.G * L.h); } else if (o.kind === 'M') o.Ab = L.Ab;
      const [t, q] = P.ask(L), free = o.kind !== 'M' && o.max > 20, H = P.hints(L);
      U.open('lift', 'side', head(t, 'steel') + `<p class="q">${q}</p><div class="giv">${P.given(L).map(p => `<span>${p[0]} = ${p[1]}</span>`).join('')}</div>`
        + (o.kind[0] === 'N' ? `<p>Моторыңның ең үлкен қуаты: ${P.powTxt(o.Nmax)}.</p>` : '') + (o.kind === 'M' ? `<p>Төменде ${fmt(o.max)} кг кен жатыр.</p>` : '')
        + (free ? `<div class="ld"><button class="b grey" id="mm" aria-label="Жүкті азайту" ${m <= 20 ? "disabled" : ""}>−</button><b>Жүк ${fmt(m)} / ${fmt(o.cap)} кг</b><button class="b grey" id="mp" aria-label="Жүкті көбейту" ${m >= o.max ? "disabled" : ""}>+</button></div>` : '')
        + field(P.UNIT[o.kind]) + `<div id="hn">${hintHTML(H)}</div><div class="row"><button class="b green" id="ok">Жүкшығырды қосу</button>${hint < 2 ? '<button class="b blue" id="hb">Көмек</button>' : ''}${o.auto ? '<button class="b grey" id="au">Автомат</button>' : ''}</div>`
        + (o.auto ? '<p class="ev">Автомат өзі есептейді, бірақ бағаға 50 % қосылмайды.</p>' : ''));
      const val = bind(go); box.querySelector('#ans').value = keep;
      const ch = d => { m = Math.max(20, Math.min(o.max, m + d)); m = Math.round(m); draw(); }; if (free) { box.querySelector('#mm').onclick = () => ch(-(o.max > 400 ? 50 : step)); box.querySelector('#mp').onclick = () => ch(o.max > 400 ? 50 : step); }
      box.querySelector('#ok').onclick = () => go(val()); const hb = box.querySelector('#hb'); if (hb) hb.onclick = () => { hint++; box.querySelector('#hn').innerHTML = hintHTML(H); if (hint > 1) hb.remove(); };
      const au = box.querySelector('#au'); if (au) au.onclick = () => { const a = P.answer(L); if (a * (o.kind === 'NK' ? 1000 : 1) > o.Nmax * 1.0001 && o.kind[0] === 'N') return U.toast('Бұл жүкке мотор әлсіз. Кенді азырақ ал.'); api.start(L, a, true); };
      function go(x) { if (!isFinite(x) || x <= 0) return U.toast('Нөлден үлкен сан жаз'); const R = P.run(L, x); if (R.refuse) return note(R.refuse + ' Жүкті азырақ алуға болады.'); api.start(L, x, false); }
      function note(t) { let n = box.querySelector('.note.r'); if (!n) { n = document.createElement('div'); n.className = 'note r'; box.querySelector('.pad').after(n); } n.textContent = t; }
    };
    const hintHTML = H => hint ? `<div class="note">${H.slice(0, hint).map(h => /class="f"/.test(h) ? h : `<p>${h}</p>`).join('')}</div>` : '';
    draw();
  };
  /* разбор после ошибки */
  U.fail = (L, R, next, btn) => { U.open('fail', 'side', head('Талдайық') + `<p class="q">${R.say}</p>${R.why ? `<p>${R.why}</p>` : ''}<div class="note"><b>Дұрысы</b>${P.sol(L)}</div><div class="row"><button class="b green" id="nx">${btn}</button></div>`, next); box.querySelector('#nx').onclick = U.close; };

  /* ---------- плита ---------- */
  U.gate = (k, done) => {
    let g = P.gate(k, Math.random), hint = false, pic = null;
    const draw = (msg = '', solved = false) => {
      U.open('gate', 'mid', head(`${(k + 1) * P.LAYER} м тереңдіктегі плита`, 'blue') + `<div id="pc"></div><p class="q" style="margin-top:12px">${g.q}</p>` + msg
        + (solved ? `<div class="row"><button class="b green" id="nx">Плитаны жару</button></div>` : msg ? `<div class="row"><button class="b green" id="nx">Жаңа сандар</button></div>`
          : (g.ch ? `<div class="opts">${g.ch.map((c, i) => `<button class="b grey" data-i="${i}">${c}</button>`).join('')}</div>` : field(g.u) + '<div class="row"><button class="b green" id="ok">Тексеру</button></div>') + `<div id="hn"></div><div class="row"><button class="b blue" id="hb">Көмек</button></div>`), solved ? done : null);
      try { pic = pic || MINE.pic(g); pic.className = 'pic'; pic.setAttribute('role', 'img'); pic.setAttribute('aria-label', 'Есептің суреті'); box.querySelector('#pc').append(pic); } catch (e) { console.warn(e); }
      const nx = box.querySelector('#nx'); if (nx) { nx.onclick = () => { if (solved) return U.close(); g = P.gate(k, Math.random); pic = null; draw(); }; return; }
      box.querySelector('#hb').onclick = e => { box.querySelector('#hn').innerHTML = `<div class="note">${g.hint}</div>`; e.target.remove(); };
      const right = () => draw(`<div class="note good"><b>Дұрыс!</b>${g.sol}</div>`, true), wrong = w => { pic = pic; draw(`<div class="note"><b>Дұрыс емес.</b> ${w || ''}${g.sol}</div>`); };
      if (g.ch) box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => +b.dataset.i === g.right ? right() : wrong(g.no[+b.dataset.i]));
      else { const go = x => { if (!isFinite(x)) return U.toast('Санды жаз'); if (P.near(x, g.a)) return right(); const b = g.bad.find(q => P.near(x, q[0], .012)); wrong(b && b[1]); }, val = bind(go); box.querySelector('#ok').onclick = () => go(val()); }
    }; draw(); U.cur = () => g;
  };

  /* ---------- магазин ---------- */
  const ic = {}; const icon = (k, f) => { if (!ic[k]) ic[k] = f(); const c = document.createElement('canvas'), s = ic[k]; c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); return c; };
  const PICKC = U.PICKC = [0x9aa3b2, 0xdfe5ee, 0x4f7fc4, 0x7fe0ff, 0xff7a35, 0x6ff7ff];
  U.pickIcon = i => icon('p' + i % 6, () => { const g = ACT.pickaxe(PICKC[i % 6]); g.rotation.z = -.6; return MINE.icon(g, 180, .38, 3); });
  U.shop = (st, buy) => {
    const pk = P.pick(st.pick + 1), mo = P.MOTORS[st.motor + 1], bu = P.BUCKETS[st.bucket + 1], b = P.biome((st.pick + 1) * P.LAYER), A = st.lastA || P.work(100, 6), sec = N => A / N, big = sec(P.MOTORS[st.motor].N);
    const card = (t, d, p, id) => `<section data-c="${id}"><h3>${t}</h3><p>${d}</p>${p === null ? '<button class="b" disabled>Бұдан жақсысы жоқ</button>' : `<button class="b ${st.coins >= p ? 'green' : ''}" data-b="${id}" ${st.coins >= p ? '' : 'disabled'}><i class="coin"></i>${fmt(p)}</button>`}</section>`;
    U.open('shop', 'mid wide', head('Дүкен', 'pink') + `<div class="shop">${card(`${pk.n} қайла`, `Алатын жынысы: ${b.n.toLowerCase()}.`, pk.p, 'pick')}${mo ? card(`Мотор ${P.powTxt(mo.N)}`, `Қазір ${P.powTxt(P.MOTORS[st.motor].N)}. Тезірек көтереді.`, mo.p, 'motor') : card('Мотор', '', null, 'motor')}${bu ? card(`${fmt(bu.m)} кг шелек`, `Қазір ${fmt(P.BUCKETS[st.bucket].m)} кг. Бір жолы көбірек кен сыяды.`, bu.p, 'bucket') : card('Шелек', '', null, 'bucket')}</div>`
      + (mo ? `<h3>Бір жүкті көтеру, жұмыс ${fmt(A)} Дж</h3><div class="cmp">${[P.MOTORS[st.motor], mo].map(q => `<div><span>${P.powTxt(q.N)}</span><s><b style="width:${sec(q.N) / big * 100}%"></b></s><em>${fmt(sec(q.N))} с</em></div>`).join('')}</div><p>Жұмыс өзгерген жоқ. Қуатты мотор оны аз уақытта істейді.</p>` : ''));
    const S = id => box.querySelector(`[data-c=${id}]`); S('pick').prepend(U.pickIcon(st.pick + 1)); S('motor').prepend(icon('m' + (st.motor + 1), () => MINE.icon(MINE.motorModel(Math.min(8, st.motor + 1)), 180, .8, 5))); S('bucket').prepend(icon('b', () => { const q = MINE.bucketModel(); q.traverse(o => { if (o.isInstancedMesh) o.visible = false; }); return MINE.icon(q, 180, .8, 5.2); }));
    box.querySelectorAll('[data-b]').forEach(q => q.onclick = () => buy(q.dataset.b));
  };

  /* ---------- формулы ---------- */
  U.ref = () => U.open('ref', 'mid', head('Формулалар', 'blue') + `<div class="rf">
    <section><h3>Механикалық жұмыс</h3>${eq(v('A'), `${v('F')} · ${v('s')}`)}<p>${v('A')} – жұмыс, Дж<br>${v('F')} – күш, Н<br>${v('s')} – күш бағытындағы жол, м</p><p>1 Дж = 1 Н · 1 м</p></section>
    <section><h3>Қуат</h3>${eq(v('N'), frac(v('A'), v('t')))}<p>${v('N')} – қуат, Вт<br>${v('A')} – жұмыс, Дж<br>${v('t')} – уақыт, с</p><p>1 Вт = 1 с ішінде 1 Дж</p></section>
    <section><h3>Шелекті көтеру</h3>${eq(v('A'), `${v('m')} · ${v('g')} · ${v('h')}`)}<p>Шелек жоғары бірқалыпты көтеріледі, сондықтан жүкшығырдың күші ауырлық күшіне тең: ${v('F')} = ${v('m')} · ${v('g')}, ал жол тереңдікке тең: ${v('h')}. ${v('g')} = 9,8 Н/кг.</p></section>
    <section><h3>Жұмыс қашан нөлге тең</h3><ul><li>Күш бар, бірақ дене қозғалмайды: жәшік арқанда ілініп тұр.</li><li>Дене бүйірге жүреді, ал күш төмен бағытталған.</li></ul></section></div>
    <h3>Бірліктері</h3><table><tr><td>1 кДж</td><td>1000 Дж</td></tr><tr><td>1 кВт</td><td>1000 Вт</td></tr></table>
    <h3>Сөздер</h3><table><tr><th>Қазақша</th><th>Орысша</th></tr><tr><td>Механикалық жұмыс</td><td>Механическая работа</td></tr><tr><td>Қуат</td><td>Мощность</td></tr><tr><td>Күш</td><td>Сила</td></tr><tr><td>Ауырлық күші</td><td>Сила тяжести</td></tr></table>
    <h3>Дыбыстар</h3><p>Kenney, SFX Kit by Wyzowl, Freesound және OpenGameArt жазбалары, CC0 лицензиясы.</p><h3>Ойында не жеңілдетілген</h3><p>Бос шелектің салмағын қарсы жүк теңестіреді, үйкелісті ескермейміз. Кеннің массасы, бағасы және жыныстың беріктігі ойын үшін ойдан алынған.</p>`);
})();
