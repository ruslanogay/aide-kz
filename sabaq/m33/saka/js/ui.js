/* Окна: формулы, расчёт, итоги, список уровней. */
(function () {
  const U = window.UI = {}, $ = U.$ = q => window.SAKA_ROOT.querySelector(q), sheet = $('#sheet'), inn = sheet.firstElementChild;
  const f = U.f = (n, d = 0) => { let t = Math.abs(n).toFixed(d); if (d) t = t.replace(/\.?0+$/, ''); return (n < 0 && +t ? '−' : '') + t.replace('.', ','); };
  const v = (l, s) => `<i class="q">${l}</i>${s ? `<sub>${s}</sub>` : ''}`, fr = U.fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const EK = U.EK = `<span class="ek">${v('E', 'к')}</span>`, EP = U.EP = `<span class="ep">${v('E', 'п')}</span>`;
  const FORM = U.FORM = { v: `${EK} = ${fr('<i class="q">mv</i>²', '2')}`, h: `${EP} = <i class="q">mgh</i>`, k: `${EP} = ${fr('<i class="q">kx</i>²', '2')}` };
  const LET = { v: [['m', 'масса, кг'], ['v', 'жылдамдық, м/с']], h: [['m', 'масса, кг'], ['g', '9,8 Н/кг'], ['h', 'таңдалған беттен биіктік, м']], k: [['k', 'қатаңдық, Н/м'], ['x', 'созылу, м']] };
  U.open = (html, act, lock) => { inn.innerHTML = html; inn.scrollTop = 0; sheet.hidden = false; U.lock = lock; U.act = act || {}; inn.focus({ preventScroll: true }); return inn; };
  U.close = () => { sheet.hidden = true; inn.innerHTML = ''; U.act = {}; }; U.isOpen = () => !sheet.hidden;
  inn.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && U.act[b.dataset.a]) U.act[b.dataset.a](b); });
  sheet.addEventListener('click', e => { if (e.target === sheet && !U.lock) { const c = U.act.x; c ? c() : U.close(); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !GAME.paused && U.isOpen() && !U.lock) { const c = U.act.x; c ? c() : U.close(); } });
  const card = k => `<div class="f">${FORM[k]}</div><dl>${LET[k].map(([a, b]) => `<dt>${v(a)}</dt><dd>${b}</dd>`).join('')}</dl>`;

  /* вступление к главе: одна мысль и формула */
  U.intro = (ch, go) => U.open({
    1: `<h2>Масса және жылдамдық</h2><p>Энергия дененің қандай жұмыс істей алатынын көрсетеді. Қозғалған дененің энергиясын <b>кинетикалық</b> деп атайды.</p>${card('v')}<p>Массаны екі есе арттырсаң, энергия 2 есе артады. Жылдамдықты екі есе арттырсаң, энергия 4 есе артады.</p>`,
    2: `<h2>Биіктік</h2><p>Көтерілген сақа қозғалмайды, бірақ құлағанда жұмыс істей алады. Оның <b>потенциалдық</b> энергиясы бар.</p>${card('h')}<p>Биіктікті таңдалған беттен есептейді. Ойында бұл – сақаның астындағы блоктың үсті.</p>`,
    3: `<h2>Сақпан</h2><p>Созылған резеңкенің де <b>потенциалдық</b> энергиясы бар. Резеңкені жібергенде, оның серпімділік күші жұмыс істеп, сақаны үдетеді.</p>${card('k')}<p>Созылуды екі есе арттырсаң, энергия 4 есе артады.</p>`
  }[ch] + '<div class="row"><button class="go" data-a="ok">Деңгейге</button></div>', { ok: () => { U.close(); go(); }, x: () => { U.close(); go(); } });

  U.ref = (snd, gfx, turn) => U.open(`<button class="alt x" data-a="x">Жабу</button><h2>Формулалар</h2><h3>Кинетикалық энергия</h3><p>Қозғалған дененің энергиясы.</p>${card('v')}<h3>Көтерілген дененің потенциалдық энергиясы</h3>${card('h')}<h3>Серпімді дененің потенциалдық энергиясы</h3>${card('k')}<h3>Бірлігі</h3><p>Энергияны да жұмыс сияқты джоульмен өлшейді: 1 Дж = 1 Н · м.</p><h3>Орысша</h3><dl><dt>энергия</dt><dd>энергия</dd><dt>кинетикалық энергия</dt><dd>кинетическая энергия</dd><dt>потенциалдық энергия</dt><dd>потенциальная энергия</dd><dt>жылдамдық</dt><dd>скорость</dd><dt>биіктік</dt><dd>высота</dd><dt>қатаңдық</dt><dd>жёсткость</dd><dt>сақа</dt><dd>бита, которой сбивают асыки</dd></dl><h3>Дыбыс және графика</h3><button class="alt" data-a="g">Сапасы: ${gfx}</button> <button class="alt" data-a="s">Дыбыс: ${snd.on ? 'қосулы' : 'өшірулі'}</button><h3>Ойында не жеңілдетілген</h3><p>Ауаның кедергісі жоқ. Блоктардың беріктігі, сақаның массасы және асықтың өлшемі ойын үшін ойдан алынған. Нысаналар сақпан деңгейінде тұр, сондықтан соғылғандағы энергия лақтырғандағыдай.</p>`, { x: U.close, s: b => { b.textContent = 'Дыбыс: ' + (snd.turn() ? 'қосулы' : 'өшірулі'); }, g: b => { b.textContent = 'Сапасы: ' + turn(); } });

  const token = (cv, on) => { const c = cv.getContext('2d'), p = U.gold; c.save(); if (!on) { c.filter = 'grayscale(1) brightness(.55)'; c.globalAlpha = .5; } if (p) c.drawImage(p, 0, 0, 160, 150); c.restore(); };
  U.end = (o, act) => { const s = o.st; U.open(`<h2>${o.h}</h2>${o.txt ? `<p>${o.txt}</p>` : ''}${o.led || ''}${o.win ? `<div class="star">${[['Асықтар атылды', s[0]], [o.par === 1 ? 'Бір лақтырумен' : `Ең көбі ${o.par} лақтыру`, s[1]], ['Дайын жауапсыз', s[2]]].map(([t, q]) => `<div class="${q ? 'on' : ''}"><canvas width="160" height="150" data-s="${q ? 1 : ''}"></canvas>${t}</div>`).join('')}</div>` : ''}<div class="row">${o.win ? `<button class="go" data-a="next">${o.last ? 'Барлық деңгей' : 'Әрі қарай'}</button>` : '<button class="go" data-a="re">Тағы бір рет</button>'}${o.win ? '<button class="alt" data-a="re">Тағы бір рет</button>' : '<button class="alt" data-a="map">Деңгейлер</button>'}</div>`, act, true); inn.querySelectorAll('.star canvas').forEach(c => token(c, !!c.dataset.s)); };

  U.map = (done, go, x) => { const lv = id => done[id] || [0, 0, 0], tot = Object.values(done).reduce((a, q) => a + q[0] + q[1] + q[2], 0);
    U.open(`${x ? '<button class="alt x" data-a="x">Жабу</button>' : ''}<h2>Деңгейлер</h2><p>Жиналған марапат: ${tot} / ${LEVELS.length * 3}</p>${CHAPTERS.map(c => `<section class="ch c${c.n}"><h3>${c.n}. ${c.name}</h3><p>${c.sub}</p>${c.lock ? '' : `<div class="lv">${LEVELS.filter(l => l.ch === c.n).map(l => { const s = lv(l.id), open = l.n === 1 || lv(l.ch + '-' + (l.n - 1))[0]; return `<button data-a="go" data-id="${l.id}" ${open ? '' : 'disabled'} aria-label="${l.n}-деңгей: ${l.name}">${l.n}<span>${s.map(q => `<i class="${q ? 'on' : ''}"></i>`).join('')}</span></button>`; }).join('')}</div>`}</section>`).join('')}`, { x: x || (() => {}), go: b => go(b.dataset.id) }, !x); };
})();
