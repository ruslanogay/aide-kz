/* Тетрадь: решение задачи и есть управление броском.
   1. С блоков собираем нужные джоули. 2. Считаем энергию броска или находим v, h, x. 3. Ответ натягивает рогатку или поднимает кран. */
(function () {
  const U = UI, S = SIM, $ = U.$, f = U.f, fr = U.fr, B = window.BOOK = {}, coarse = matchMedia('(pointer:coarse)').matches;
  let st = null, H = null;                     // st — состояние решения, H — связь с игрой
  const tk = (v, c, u = '') => `<b class="tk ${c}">${v}${u}</b>`, inp = (id, w = 4) => `<input id="${id}" class="slot" size="${w}" inputmode="${coarse ? 'none' : 'decimal'}" autocomplete="off" enterkeyhint="done" aria-label="Жауап">`, ok = v => `<b class="slot done">${v}</b>`;
  const near = (a, b) => Math.abs(a - b) <= Math.max(.011, Math.abs(b) * .03), num = s => parseFloat(String(s).replace(',', '.').replace(/\s/g, ''));
  B.bind = h => { H = h; };
  B.state = () => st;
  /* новый бросок: преграды, которые ещё стоят на пути */
  B.start = L => { const live = L.mode === 'live'; st = { L, tapped: new Set(), sum: false, E: null, par: null, tries: 0, hint: 0, clean: st && st.L === L ? st.clean : true, live }; refreshNeed(); if (live) for (const d of st.need) st.tapped.add(d.i); B.draw(); };
  function refreshNeed() { const k = st.need ? st.need.map(d => d.i).join() : ''; st.need = H.need(); const n = st.need.map(d => d.i).join(); if (n !== k) { st.sum = false; if (!st.live) { st.E = null; st.par = null; } else for (const d of st.need) st.tapped.add(d.i); } }
  B.total = () => st.need.reduce((a, d) => a + d.S, 0); B.collected = () => st.need.length > 0 && st.need.every(d => st.tapped.has(d.i)); B.needKnown = () => B.collected() && (st.live || st.need.length < 2 || st.sum);
  B.ready = () => !st || !st.L || st.live || (st.L.mode === 'calc' ? st.E != null : st.par != null) || !st.need.length;
  B.locked = () => st && !st.live && st.L.mode === 'inv';
  B.tap = d => { if (!st || st.tapped.has(d.i) || !st.need.includes(d)) return false; st.tapped.add(d.i); st.tries = 0; H.tip(); msg(''); B.draw(); focus(); return true; };
  B.changed = () => { if (!st) return; refreshNeed(); if (st.L.mode === 'calc' && !st.live) { st.E = null; st.tries = 0; msg(''); } B.draw(); };
  const msg = (t, good) => { $('#msg').textContent = t; $('#msg').className = good ? 'ok' : ''; }; B.msg = msg;
  const focus = () => { const i = $('#book input:not(:disabled)'); if (i && !coarse) i.focus({ preventScroll: true }); if (i && coarse && i.id !== 'sE') B.keys(i); };

  B.draw = () => {
    if (!st) return; const L = st.L, p = H.param(), K = L.kind, T = B.total(), n = st.need.length, all = B.collected(), old = $('#book input'), val = old ? old.value : '', oid = old ? old.id : '', foc = old && window.SAKA_ROOT.activeElement === old;
    let a = ''; const names = { glass: 'шыны', wood: 'тақтай', stone: 'тас' };
    if (!n) a = L.items.some(i => i.S) ? 'Жолда кедергі жоқ' : 'Кедергі жоқ, кез келген энергия жетеді';
    else { a = '<span class="lb">Керегі</span> ' + st.need.map(d => st.tapped.has(d.i) ? tk(f(d.S), d.t) : `<button class="tk q" data-tap="${d.i}" aria-label="Беріктігін жазу: ${names[d.t]}">?</button>`).join(' + '); if (!all) a += `<span class="ask">мынаны бас: ${st.need.filter(d => !st.tapped.has(d.i)).map(d => ({ glass: 'шыны', wood: 'тақтай', stone: 'тас' })[d.t]).join(' және ')}</span>`; else if (n > 1) a += ' = ' + (st.sum || st.live ? ok(f(T)) : inp('sSum', 3)); if (all && (n < 2 || st.sum)) a += ' Дж'; const g = H.cap(); if (B.needKnown() && g) a += `<span class="ask">алтын асық: ең көбі ${f(T)} + ${f(g)} = ${f(T + g)} Дж</span>`; }
    $('#l1').innerHTML = a;
    const m = tk(f(p.m), 'm'), g = '9,8'; let b = '';
    if (L.mode !== 'inv' || !n) {
      const E = H.energy(), e = st.live || !n ? ok(f(E, E < 100 ? 1 : 0)) : st.E != null ? ok(f(st.E, st.E < 100 ? 1 : 0)) : inp('sE', 4);
      b = K === 'v' ? `${U.EK} = ${fr('<i>mv</i>²', '2')} = ${fr(`${m} · ${tk(f(p.v, 1), 'v')}²`, '2')} = ${e} Дж` : K === 'k' ? `${U.EP} = ${fr('<i>kx</i>²', '2')} = ${fr(`${tk(f(p.k), 'k')} · ${tk(f(p.x, 2), 'xx')}²`, '2')} = ${e} Дж` : `${U.EP} = <i>mgh</i> = ${m} · ${g} · ${tk(f(p.h, 2), 'xx')} = ${e} Дж`;
      if (n && !st.live && !B.needKnown()) b = `<span class="dim">${b}</span>`;
    } else { const F = { v: `${U.EK} = ${fr('<i>mv</i>²', '2')}`, h: `${U.EP} = <i>mgh</i>`, k: `${U.EP} = ${fr('<i>kx</i>²', '2')}` }[K], N = B.needKnown() ? tk(f(T), 'e') : '<b class="tk q">?</b>'; const u = K === 'v' ? 'м/с' : 'м', s = st.par != null ? ok(f(st.par, 2)) : inp('sP', 4);
      b = K === 'v' ? `<span class="lead">${F} <span class="ar"></span></span> <span><i>v</i>² = ${fr(`2 · ${N}`, m)}</span> <span class="ar"></span> <i>v</i> = ${s} ${u}` : K === 'h' ? `${F} <span class="ar"></span> <i>h</i> = ${fr(N, `${m} · ${g}`)} = ${s} ${u}` : `<span class="lead">${F} <span class="ar"></span></span> <span><i>x</i>² = ${fr(`2 · ${N}`, tk(f(p.k), 'k'))}</span> <span class="ar"></span> <i>x</i> = ${s} ${u}`; if (!B.needKnown()) b = `<span class="dim">${b}</span>`; }
    $('#l2').innerHTML = b; const dis = !B.needKnown(); const q = $('#sE') || $('#sP'); if (q) q.disabled = dis; const i = $('#book input:not(:disabled)'); if (i) { if (i.id === oid) i.value = val; i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); B.check(); } }); if (foc && !coarse) i.focus({ preventScroll: true }); if (coarse) i.addEventListener('focus', () => B.keys(i)); }
    $('#bHint').hidden = st.live || B.ready() || !n; if (!i) $('#keys').hidden = true; scale();
  };
  /* что должно стоять в пустой клетке */
  const want = () => { const L = st.L, p = H.param(), T = B.total(); if (B.collected() && st.need.length > 1 && !st.sum) return { id: 'sSum', a: T }; if (L.mode === 'calc') return { id: 'sE', a: H.energy() }; return { id: 'sP', a: L.kind === 'v' ? Math.sqrt(2 * T / p.m) : L.kind === 'k' ? Math.sqrt(2 * T / p.k) : T / (p.m * 9.8) }; };
  const help = (n) => { const L = st.L, p = H.param(), T = B.total(), w = want(), K = L.kind; if (w.id === 'sSum') return n < 2 ? 'Барлық кедергінің джоульдерін қос.' : st.need.map(d => f(d.S)).join(' + ') + ' = ' + f(T);
    if (L.mode === 'calc') return K === 'v' ? ['Алдымен жылдамдықты квадратта, содан кейін массаға көбейтіп, 2-⁠ге бөл.', `${f(p.v, 1)}² = ${f(p.v * p.v, 2)}. Енді ${f(p.m)} · ${f(p.v * p.v, 2)}, содан кейін екіге бөл.`, `${f(p.m)} · ${f(p.v * p.v, 2)} = ${f(p.m * p.v * p.v, 2)}. Енді 2-⁠ге бөлу қалды.`][Math.min(n, 2)] : K === 'k' ? ['Алдымен созылуды квадратта, содан кейін қатаңдыққа көбейтіп, 2-⁠ге бөл.', `${f(p.x, 2)}² = ${f(p.x * p.x, 4)}. Енді ${f(p.k)} · ${f(p.x * p.x, 4)}, содан кейін екіге бөл.`, `${f(p.k)} · ${f(p.x * p.x, 4)} = ${f(p.k * p.x * p.x, 2)}. Енді 2-⁠ге бөлу қалды.`][Math.min(n, 2)] : ['Үш санды көбейт: масса, g және кедергіден биіктік.', `${f(p.m)} · 9,8 = ${f(p.m * 9.8, 1)}. Енді мынаған көбейт: ${f(p.h, 2)}.`, `${f(p.m * 9.8, 1)} · ${f(p.h, 2)}: бағандап есепте.`][Math.min(n, 2)];
    return K === 'h' ? ['Энергияны mg-ге бөл.', `${f(p.m)} · 9,8 = ${f(p.m * 9.8, 1)}. Енді бөл: ${f(T)} : ${f(p.m * 9.8, 1)}.`, `${f(T)} : ${f(p.m * 9.8, 1)} нәтижесі ${f(Math.floor(w.a))} санынан сәл үлкен. Жүздікке дейін дөңгелекте.`][Math.min(n, 2)] : ['Энергияны 2-⁠ге көбейтіп, бөл.', `${K === 'v' ? 'v' : 'x'}² = ${f(2 * T)} : ${f(K === 'v' ? p.m : p.k)} = ${f(w.a * w.a, 2)}`, `Қай санның квадраты ${f(w.a * w.a, 2)} болады?`][Math.min(n, 2)]; };
  const why = (x, a) => { const L = st.L, K = L.kind, w = want(); if (w.id === 'sSum') return 'Қосынды басқа. Қайта есепте.'; if (L.mode === 'calc' && K !== 'h' && near(x, a * 2)) return '2-⁠ге бөлу ұмыт қалған сияқты.'; const p = H.param(); if (L.mode === 'calc' && K === 'v' && near(x, p.m * p.v / 2)) return 'Жылдамдықты квадраттау керек.'; if (L.mode === 'calc' && K === 'k' && near(x, p.k * p.x / 2)) return 'Созылуды квадраттау керек.'; if (L.mode === 'calc' && K === 'h' && near(x, p.m * p.h)) return 'g = 9,8 көбейткіші ұмыт қалған сияқты.'; if (L.id === '2-3' && near(x, p.m * 9.8 * 7)) return 'Бұл – жерден биіктік. Шыныдан биіктік керек.'; if (L.mode === 'inv' && K !== 'h' && near(x, a * a)) return 'Бұл – санның квадраты. Санның өзін тап.'; if (L.mode === 'inv' && K === 'h' && near(x, a * 9.8)) return 'Тағы g = 9,8-⁠ге бөл.'; return x > a ? 'Керектен көп шықты.' : 'Керектен аз шықты.'; };
  B.check = () => {
    const i = $('#book input:not(:disabled)'); if (!i) return; const x = num(i.value), w = want(); if (!isFinite(x)) { msg('Санды жаз.'); return; }
    if (near(x, w.a)) { accept(w); return true; } st.tries++; H.sound('no'); i.classList.remove('bad'); void i.offsetWidth; i.classList.add('bad'); msg(why(x, w.a) + (st.tries > 1 ? ' ' + help(Math.min(2, st.tries - 2)) : '')); if (st.tries > 4) { st.clean = false; msg('Жауабы: ' + f(w.a, 2) + '. ' + help(2)); }
  };
  function accept(w) { st.tries = st.hint = 0; $('#keys').hidden = true; if (w.id === 'sSum') { st.sum = true; msg(''); H.sound('tick'); B.draw(); focus(); return; } if (w.id === 'sE') { st.E = w.a; H.sound('ok'); verdict(w.a); } else { st.par = Math.ceil(w.a * 100 - .5) / 100; H.sound('ok'); msg(st.L.kind === 'h' ? 'Дұрыс. Кран сақаны көтеріп жатыр.' : 'Дұрыс. Сақпан созылып жатыр.', 1); H.apply(st.par); } B.draw(); H.ready(); }
  const verdict = E => { const T = B.total(), g = H.cap(); if (E < T - .6) msg(`Дұрыс, бірақ ${f(E, 1)} Дж аз: ${f(T)} керек. Лақтыруды өзгерт.`); else if (g && E > T + g + .5) msg(`Дұрыс, бірақ ${f(E, 1)} Дж көп: алтын асық шыдамайды.`); else msg('Дұрыс. Энергия жетеді, көздей бер.', 1); };
  $('#bHint').addEventListener('click', () => { if (!B.collected()) return msg('Ойындағы кедергілерді бас: олардың джоульдері осында жазылады.'); const n = st.hint++; if (n > 2) { st.clean = false; msg('Жауабы: ' + f(want().a, 2)); } else msg(help(n)); focus(); });
  B.clean = () => st && st.clean;

  /* шкала энергии: преграды по порядку, зелёная зона, стрелка броска */
  let used = 0; B.use = v => { used = v; scale(); };
  function scale() {
    const e = $('#scale'), L = st.L, T = B.total(), n = st.need; if (!L.items.some(i => i.S)) { e.hidden = true; return; } const src = st.shot || { need: n, T, cap: H.cap() }, kn = st.shot || B.needKnown(), M = Math.max(src.T + (src.cap || src.T * .5) * 1.25, H.max() * 1.04, st.shot ? st.shot.E * 1.06 : 0); e.hidden = false; let x = 0; const pc = v => (v / M * 100).toFixed(2) + '%'; let h = '';
    for (const d of src.need) { const on = st.shot || st.tapped.has(d.i); h += `<i class="${on ? d.t : 'un'} ${st.shot && used >= x + d.S - .5 ? 'hit' : ''}" style="left:${pc(x)};width:${pc(d.S)}"><u>${on ? f(d.S) : '?'}</u></i>`; x += d.S; }
    if (kn) h += `<i class="zone" style="left:${pc(x)};width:${src.cap ? pc(src.cap) : `calc(100% - ${pc(x)})`}"><u>${'жетеді'}</u></i>` + (src.cap ? `<i class="over" style="left:${pc(x + src.cap)};right:0"><u>алтын асық сынады</u></i>` : '');
    const E = st.shot ? st.shot.E : st.live ? H.energy() : L.mode === 'calc' ? st.E : st.par != null ? T : null; if (E != null) h += `<s style="left:${pc(Math.min(E, M * .995))}"><em>${f(E, E < 100 ? 1 : 0)} Дж</em></s>`; if (st.shot) h += `<i class="fill" style="width:${pc(Math.min(M, st.shot.E))}"></i>`; e.innerHTML = h;
  }
  B.next = () => { if (!st) return; st.shot = null; used = 0; refreshNeed(); if (st.L.mode === 'inv' && st.par == null) msg(''); B.draw(); };
  B.scale = scale; B.fire = E => { st.shot = { E, need: st.need.slice(), T: B.total(), cap: H.cap() }; used = 0; $('#keys').hidden = true; scale(); }; B.land = () => { st.shot = null; used = 0; };

  /* клавиатура для телефона */
  B.keys = i => { const k = $('#keys'); if (!k.innerHTML) { k.innerHTML = ['1', '2', '3', '4', '5', ',', '6', '7', '8', '9', '0', '←'].map(q => `<button data-k="${q}">${q}</button>`).join('') + '<button data-k="ok" class="go">Дайын</button>'; k.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); const q = $('#book input:not(:disabled)'); if (!q) { k.hidden = true; return; } const v = b.dataset.k; H.sound('tick'); if (v === 'ok') { B.check(); return; } q.value = v === '←' ? q.value.slice(0, -1) : (q.value + v).slice(0, 7); }); } k.hidden = false; const pt = H.phone(); k.className = pt ? 'dock' : ''; if (pt) { k.style.bottom = 0; k.style.height = Math.max(112, Math.min(150, innerHeight - $('#book').getBoundingClientRect().bottom - 4)) + 'px'; } else { k.style.height = ''; k.style.bottom = (innerHeight - $('#bot').getBoundingClientRect().top + 6) + 'px'; } };
  $('#book').addEventListener('click', e => { const q = e.target.closest('[data-tap]'); if (q) { const d = st.need.find(o => o.i === +q.dataset.tap); if (d && B.tap(d)) { H.sound('ok'); H.view(); } return; } if (e.target.matches('input')) { if (coarse) B.keys(e.target); } });
})();
