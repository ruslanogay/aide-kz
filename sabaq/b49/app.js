/* AIDE урок 49: маршрут, проверки, наклейки, сцены */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='aide-l49';let st={};try{st=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
st.done=st.done||{};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const STOPS=[
 {id:'s1',t:'1. Мидың ішіндегі сағат',x:'Уақытты жылжытып, мидың түн белгісін қашан қосатынын көр.',img:'img/c1.jpg',st:'img/st1.jpg',sn:'Ми сағаты',pn:'Кеш',px:'11%',py:'46%',mo:[0,0]},
 {id:'s2',t:'2. Екі түрлі ұйқы',x:'Ұйықтап жатқан адамның ішіне үңіл.',img:'img/c2.jpg',st:'img/st2.jpg',sn:'Екі ұйқы',pn:'Түн',px:'50%',py:'70%',mo:[0,0]},
 {id:'s3',t:'3. Ми сабақ жаттайды',x:'Он сөз жаттап, таңертең қаншасы қалатынын көр.',img:'img/c3.jpg',st:'img/st3.jpg',sn:'Берік ес',pn:'Терең түн',px:'84%',py:'38%',mo:[0,0],lp:'pl-l'},
 {id:'s4',t:'4. Ұйқың қанбаса',x:'9 сағат және 5 сағат ұйқыдан кейін мидың «үш» бағасына қалай жауап беретінін салыстыр.',img:'img/c4.jpg',st:'img/st4.jpg',sn:'Сабырлы бас',pn:'Таң',px:'20%',py:'93%',mo:[0,0]},
 {id:'practice',t:'5. Практика',x:'Дамирдің кешін жөндеп, досыңды түні бойы отырудан айныт.',img:'img/c5.jpg',st:'img/st5.jpg',sn:'Ұйқы шебері',pn:'Практика',px:'66%',py:'88%',mo:[0,0],lp:'pl-l'}];
let selStop=null;
function nDone(){return STOPS.filter(s=>st.done[s.id]).length}
function curIdx(){const i=STOPS.findIndex(s=>!st.done[s.id]);return i<0?STOPS.length-1:i}
function renderProgress(){const n=nDone();$('#progTxt').textContent=`Өтті: ${n} / 5`;$('#progShort').textContent=`${n}/5`;$('#progBar').style.width=n*20+'%';$('#albCount').textContent=`${n}/5`;$('#mapProg').textContent=`Өтті: ${n} / 5`;
 const strip=$('#strip');strip.querySelectorAll('.sdot').forEach(e=>e.remove());const ci=curIdx();
 STOPS.forEach((s,i)=>{const b=document.createElement('button');b.className='sdot'+(st.done[s.id]?'':i===ci?' cur':' lock')+((selStop??ci)===i?' sel':'');b.type='button';b.setAttribute('aria-label',s.t);b.innerHTML=`<img src="${s.img}" alt=""><b>${i+1}</b>`;b.onclick=()=>{selStop=i;renderProgress()};strip.appendChild(b)});
 $('#stripFill').style.width=`calc(${Math.min(n,4)*25}% - ${n?30:0}px)`;
 const i=selStop??ci,s=STOPS[i];$('#scImg').src=s.img;$('#scImg').alt='Аялдама суреті: '+s.t.replace(/^\d+\. /,'');$('#scTitle').textContent=s.t;$('#scText').textContent=s.x;$('#scRew').src=s.st;$('#scRewName').textContent=s.sn;
 const bd=$('#scBadge');if(st.done[s.id]){bd.textContent='Өтті:';bd.className='badge done'}else if(i===ci){bd.textContent='Сен осындасың';bd.className='badge'}else{bd.textContent='Әрі қарай';bd.className='badge lock'}
 const go=$('#scGo');go.href='#'+s.id;go.textContent=st.done[s.id]?`${i+1}-қадамды қайталау`:`${i+1}-қадамды бастау`;
 const mi=$('#mapImg');mi.querySelectorAll('.mpin').forEach(e=>e.remove());STOPS.forEach((s,k)=>{const a=document.createElement('a');a.className='mpin'+(st.done[s.id]?' done':k===ci?' cur':'')+(s.lp?' '+s.lp:'');a.href='#'+s.id;a.style.setProperty('--x',s.px);a.style.setProperty('--y',s.py);if(s.mo){a.style.setProperty('--mdx',s.mo[0]+'px');a.style.setProperty('--mdy',s.mo[1]+'px')}const L0=s.mo||[0,0];a.style.setProperty('--len',Math.hypot(...L0).toFixed(1)+'px');a.style.setProperty('--ang',Math.atan2(-L0[1],-L0[0]).toFixed(3)+'rad');a.innerHTML=`<s></s>${k+1}<span>${esc(s.pn)}</span>`;mi.appendChild(a)});
 renderAlbum();renderReflect()}
function complete(id){if(st.done[id])return;st.done[id]=1;save();const s=STOPS.find(x=>x.id===id);renderProgress();
 const al=$(`.stk[data-id="${id}"]`);if(al){al.classList.add('new')}
 $('#toastImg').src=s.st;$('#toastTxt').textContent=`«${s.sn}» жапсырмасы альбомда`;const t=$('#toast');t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3200)}
function renderAlbum(){$('#albumGrid').innerHTML=STOPS.map((s,i)=>`<div class="stk ${st.done[s.id]?'':'off'}" data-id="${s.id}" style="--r:${[-5,4,-3,6,-4][i]}deg"><div class="s"><img src="${s.st}" alt="${esc(s.sn)}"></div>${esc(s.sn)}${st.done[s.id]?'':`<small>${i+1}-қадамнан өт</small>`}</div>`).join('')}

/* линии выносок обложки */
function coverLines(){$$('.cover .cl,.chainimg .cl,.emimg .cl').forEach(c=>{if(getComputedStyle(c).display==='none')return;const b=c.querySelector('b'),i=c.querySelector('i');let l=c.querySelector('s');if(!l){l=document.createElement('s');c.prepend(l)}
 const px=i.offsetLeft,py=i.offsetTop,x0=b.offsetLeft,y0=b.offsetTop,w=b.offsetWidth,h=b.offsetHeight;const ex=Math.max(x0,Math.min(x0+w,px))-px,ey=Math.max(y0,Math.min(y0+h,py))-py;
 l.style.width=Math.hypot(ex,ey)+'px';l.style.transform='translateY(-50%) rotate('+Math.atan2(ey,ex)+'rad)'})}
addEventListener('resize',coverLines);addEventListener('load',coverLines);if(document.fonts)document.fonts.ready.then(coverLines);coverLines();

/* прогноз */
const PRED=[['off','Түнде ми ұйықтайды, ешқандай бұйрық бермейді.','Олай емес. Түсіңде қимылдап жатсаң, мидың қимылға жауап беретін бөлігі ояу кездегідей дерлік қосылады.'],
 ['know','Ми мұның түс екенін түсініп, аяққа бұйрық бермейді.','Әдетте ми түс көріп жатқанын байқамайды. Ол ояу кездегідей дерлік «жүгір» деп бұйырады.'],
 ['blood','Түнде аяққа қан аз келеді.','Аяққа қан түнде де жетеді. Бір түнде көп рет аунап түсесің, аяғың тіл алады.'],
 ['rem','«Жүгір» деген бұйрық аяққа жетпейді.','']];
function renderPred(){$('#predOpts').innerHTML=PRED.map(([k,t])=>`<button class="opt${st.pred===k?' sel':''}" data-k="${k}" aria-pressed="${st.pred===k}">${t}</button>`).join('');$('#predFb').hidden=!st.pred;
 $$('#predOpts .opt').forEach(b=>b.onclick=()=>{st.pred=b.dataset.k;save();renderPred();renderReflect()})}
function renderReflect(){const c=$('#reflCard');const p=PRED.find(x=>x[0]===st.pred);const right=st.pred==='rem';
 c.innerHTML=(p?`<p class="step">Сабақ басындағы болжамың</p><p style="font-size:20px;font-weight:800">${esc(p[1])}</p><p class="fb ${right?'ok':'neutral'}">${right?'Дұрыс! Енді бұйрықты кім тоқтатқаны да түсінікті.':esc(p[2])}</p>`:`<p>Сабақтың басында болжам жасалмаған. <a class="btn ghost" href="#predCard">Сұраққа оралу</a></p>`)+
 `<h3 style="margin-top:14px">Аяқты ми діңі ұстап тұрды</h3><p>Анық түс <b class="mot">жылдам ұйқыда</b> көрінеді. Ми «жүгір» деп бұйырады, ал ми діңі бұл бұйрықты бұлшықеттерге жібермейді. Солай болғаны жақсы, әйтпесе ұйықтап жатып шкафқа соғылып қалуға болар еді.</p><p>Ғалымдар мидың түсте шынымен бұйрық беретінін тексерген. Адам түсінде жұдырығын түйген, сонда мидың қолға жауап беретін бөлігі ояу кездегідей дерлік қосылған.</p><h3 style="margin-top:14px">Ал түсте аяқ неге мақтадай болады?</h3><p>Оны әзірге ешкім нақты білмейді. Бір болжам бар: ми «жүгір» деп бұйырады, бірақ аяқтан жауап алмайды.</p>`;
 if(nDone()===5)c.innerHTML+=`<p class="done-note">5 қадамның бәрінен өттің. Альбом толды!</p>`}

/* проверки: по две на шаг, шаг пройден после обеих */
const CHECKS={
 '1a':{q:'Ұйықтар алдында телефонды неге қойған жақсы?',ord:[1,0,2],o:[
   ['Оның жарығы ми сағатына «әлі күндіз» деп айтады.',1,'Дұрыс. Мелатонин аз бөлініп, ұйықтау қиындайды. Лентадан ажырап көрудің өзі де оңай емес.'],
   ['Ол басты қыздырып, ми суи алмайды.',0,'Телефон басты қыздырмайды дерлік. Бірақ ол көзге жарық түсіреді, ал ми тәулік уақытын жарықтан біледі.'],
   ['Одан саусақ шаршайды.',0,'Саусақ шаршаса да ұйықтауға болады. Ал жарықтан эпифиз мелатонинді аз бөледі.']]},
 '1b':{q:'Ми өз сағатын неге қарап түзейді?',ord:[2,1,0],o:[
   ['Көзге түсетін жарыққа қарап.',1,'Дұрыс. Сондықтан таңертең пердені ашып қой, ояну оңайырақ болады.'],
   ['Оятқыштың дыбысына қарап.',0,'Оятқыш оятады. Бірақ ми уақытты негізінен жарықтан біледі.'],
   ['Қабырға сағатының тіліне қарап.',0,'Сағат тіліне қанша қарасаң да, ми сағаты содан жылжымайды. Оған жарық керек.']]},
 '2a':{q:'Әсел түсінде жүгіріп барады. Ол неге төсегінде қалады?',ord:[0,2,1],o:[
   ['Бұлшықеттері күндіз тым шаршаған.',0,'Ондай түс диванда жатқан күннен кейін де көрінеді, ал аяқ бәрібір қозғалмайды. Басқа себебін ізде.'],
   ['Ми діңі бұйрықтарды бұлшықеттерге өткізбейді.',1,'Дұрыс. Ми «жүгір» деп бұйырады, бірақ бұйрық аяққа жетпейді.'],
   ['Ұйықтап жатқан ми бұйрық бермейді.',0,'Береді, әрі қандай: жылдам ұйқыда ми өте белсенді. Тек ми діңі бұйрықтарды әрі қарай жібермейді.']]},
 '2b':{q:'Таңға жақын көрген түсімізді неге жиірек есте сақтаймыз?',ord:[1,0,2],o:[
   ['Таңға қарай жылдам ұйқы көбейеді.',1,'Дұрыс. Графикте қызғылт сары бөліктер таңға қарай ұзарады, біз көбіне жылдам ұйқыдан бірден оянамыз.'],
   ['Түс тек таңға жақын көрінеді.',0,'Жылдам ұйқы бір түнде бірнеше рет болады, тек басында ол қысқа.'],
   ['Таңға қарай ми ұйықтамайды, тек дене ұйықтайды.',0,'Жоқ, ми да ұйықтайды. Бірақ таңға жақын жылдам ұйқы көбірек, ал ең анық түс сонда көрінеді.']]},
 '3a':{q:'Ертең бақылау жұмысы. Қай жоспар жақсырақ?',ord:[2,0,1],o:[
   ['Бәріне үлгеру үшін түнгі үшке дейін жаттау.',0,'Көбірек оқисың, бірақ ол бекіп үлгермейді. Таңертең ойың да баяу болады.'],
   ['Ұйықтауға жатып, параграфтың жазбасын қосып қою.',0,'Жаңа параграфты бұлай жаттай алмайсың. Ұйқыда күндіз түсінгенің бекиді.'],
   ['Кешке қайталап, уақытында жату.',1,'Дұрыс. Түнде жаттағаның бекиді, таңертең басың сергек болады.']]},
 '3b':{q:'Түнде ми жаңа сөздерді не істейді?',ord:[1,2,0],o:[
   ['Қайталап, қыртыстағы байланыстарды бекітеді.',1,'Дұрыс. Гиппокамп сөздерді қыртысқа қайта-қайта береді.'],
   ['Орын босату үшін бәрін өшіреді.',0,'Кейбір ұсақ нәрселер шынымен ұмытылады. Бірақ жаттағаныңды ми дәл осы кезде бекітеді.'],
   ['Ештеңе: түнде ес жұмыс істемейді.',0,'Жұмыс істейді. Баяу ұйқыда гиппокамп күндіз білгеніңді қайталайды.']]},
 '4a':{q:'Әлия 5 сағат ұйықтап, таңертең болмашы нәрсеге бола інісіне айқайлап жіберді. Оның миында не болды?',ord:[2,1,0],o:[
   ['Маңдай қыртысы мазасыздықты нашар басты.',1,'Дұрыс. Қысқа түннен кейін бұл тежегіш әлсіз болады. Оған ұйқысын қандырып, кешірім сұрау керек.'],
   ['Бадамшалар ерте ұйықтап қалды.',0,'Керісінше, ұйқы болмаса, бадамшалар әдеттегіден қаттырақ жауап береді.'],
   ['Ештеңе болған жоқ, мінезі нашар ғой.',0,'Екіталай. Ұйқысы қанбаса, өте сабырлы адам да айқайлап жіберуі мүмкін.']]},
 '4b':{q:'7:00-де тұру керек. 13 жастағы жетінші сынып оқушысы қай уақытта ұйықтауы керек?',ord:[0,2,1],o:[
   ['Түн ортасында.',0,'Небәрі 7 сағат болады. 13 жаста шамамен тоғыз сағат керек.'],
   ['Шамамен 22:00-де.',1,'Дұрыс, 22:00-ден 7:00-ге дейін тура 9 сағат. Ал ұйықтауға одан да ерте дайындалу керек.'],
   ['Қалаған кезде, тек сенбіде ұйқысын қандырса болды.',0,'Бұлай ми сағаты шатасады. Күн сайын шамамен 22:00-де ұйықтаған жақсы.']]}};
st.ck=st.ck||{};
function renderChecks(){$$('.check').forEach(c=>{const id=c.dataset.c,C=CHECKS[id],sid='s'+id[0];c.querySelector('.q').textContent=C.q;const o=c.querySelector('.opts');const fb=c.querySelector('.fbw');
 o.innerHTML=C.ord.map(i=>`<button class="opt" data-i="${i}">${C.o[i][0]}</button>`).join('');
 o.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const x=C.o[+b.dataset.i];o.querySelectorAll('.opt').forEach(e=>e.classList.remove('ok','bad'));b.classList.add(x[1]?'ok':'bad');
  let t=x[2];if(x[1]){st.ck[id]=1;save();const other=id[0]+(id[1]==='a'?'b':'a');if(!st.ck[other])t+=`<span class="more"> ${id[1]==='a'?'екінші':'бірінші'} сұраққа да жауап бер.</span>`}
  fb.innerHTML=`<p class="fb ${x[1]?'ok':'bad'}">${t}</p>`;if(st.ck[id[0]+'a']&&st.ck[id[0]+'b']){$$('#'+sid+' .more').forEach(e=>e.remove());complete(sid)}});
 if(st.ck[id])fb.innerHTML='<p class="done-note">Бұл сұраққа дұрыс жауап берілді.</p>'})}

/* практика: медленный или быстрый сон */
const CARDS=[
 ['Жұмулы қабақ астында көз жылдам қозғалады.','l','Дұрыс. Ағылшынша ол солай аталады: көз жылдам қозғалатын ұйқы.','Баяу ұйқыда көз қозғалмайды дерлік. Ол жылдам ұйқыда жылдам қозғалады.'],
 ['Ми толқындары баяу әрі биік.','b','Дұрыс. Атауы да осы баяу толқындардан шыққан.','Жылдам ұйқыда толқындар жиі әрі ұсақ. Баяу әрі биік толқындар баяу ұйқыда болады.'],
 ['Жүрек бірқалыпты, күндізгіден сирек соғады.','b','Дұрыс. Баяу ұйқыда жүрек пен тыныс баяулайды.','Жылдам ұйқыда жүрек біркелкі соқпайды: бірде жиі, бірде сирек. Бірқалыпты соғатыны — баяу ұйқыда.'],
 ['Түсінде қуып келе жатыр, ал аяғы тіл алмайды.','l','Дұрыс. Ми «жүгір» деп бұйырады, ал бұйрық бұлшықеттерге жетпейді.','Анық түс жылдам ұйқыда көрінеді, ол кезде бұлшықеттер өшірулі.'],
 ['Сәбиді көліктен төсекке көтеріп апарды, ол оянған жоқ.','b','Дұрыс. Терең баяу ұйқыда осылай қатты ұйықтайды.','Көтеріп апарса да оянған жоқ. Терең баяу ұйқыда осылай қатты ұйықтайды.'],
 ['Таңға қарай бұл ұйқы көбейеді.','l','Дұрыс. Сондықтан таңертең түсімізді жиірек есте сақтаймыз.','Терең баяу ұйқы басында көбірек. Таңға қарай жылдам ұйқы көбейеді.']];
st.srt=st.srt||{};
function renderSort(){$('#srtList').innerHTML=CARDS.map((c,i)=>{const d=st.srt[i];return `<li class="srt${d?' done '+c[1]:''}" data-i="${i}"><p>${esc(c[0])}</p><div class="seg" role="group" aria-label="Бұл қандай ұйқы"><button type="button" data-v="b" aria-pressed="${!!d&&c[1]==='b'}"${d?' disabled':''}>Баяу</button><button type="button" data-v="l" aria-pressed="${!!d&&c[1]==='l'}"${d?' disabled':''}>Жылдам</button></div><div class="sfb" aria-live="polite">${d?`<p class="fb ok">${esc(c[2])}</p>`:''}</div></li>`}).join('');
 $$('#srtList button').forEach(b=>b.onclick=()=>{const li=b.closest('li'),i=+li.dataset.i,c=CARDS[i];if(b.dataset.v===c[1]){st.srt[i]=1;save();renderSort();const nx=$(`#srtList li[data-i="${i}"]`);nx&&nx.setAttribute('tabindex','-1');nx&&nx.focus({preventScroll:true})}else li.querySelector('.sfb').innerHTML=`<p class="fb bad">${esc(c[3])}</p>`;sortState()});sortState()}
function sortState(){const n=Object.keys(st.srt).length;$('#srtN').textContent=n===CARDS.length?'Барлық карточка өз орнында!':`Орналасқаны: ${n} / ${CARDS.length}`;st.sitOk=n===CARDS.length;save();practiceDone()}
/* практика: почини вечер. [время, что делает, картинка, полезно?, замена, картинка замены, минуты сна, пояснение, ответ на ошибку] */
const EVE=[
 ['17:00','Велосипед тебеді','r_bike',1,'','',0,'Дұрыс, қалдырамыз. Күндіз қимылдаған адам кешке оңай ұйықтайды.','Бұл — пайдалы. Күндізгі қимыл кешке ұйықтауға көмектеседі.'],
 ['19:00','Бір кесе кофе ішеді','t_coffee',0,'Су ішеді','t_water',30,'Дұрыс. Кофеин көп сағат сергітеді, ал Дамир жақында ұйықтауы керек.','Қалдырмаған жөн. Кофеин көп сағат әсер етіп, ұйықтатпайды.'],
 ['20:30','Бөлмені желдетеді','t_room',1,'','',0,'Дұрыс, қалдырамыз. Салқын бөлмеде ұйықтау оңайырақ.','Бұл — пайдалы. Салқында ұйықтау оңайырақ.'],
 ['21:00','Төсекте телефон ақтарады','r_phone',0,'Қағаз кітап оқиды','t_book',60,'Дұрыс. Экрансыз мелатонин уақытында көтеріледі.','Қалдырмаған жөн. Экранның кесірінен ми сағаты әлі күндіз деп ойлайды.'],
 ['22:00','Параграф жаттауға отырады','t_study',0,'Параграфты күндіз, демалғаннан кейін жаттайды','t_day',60,'Дұрыс. Ал жаттағанын түнде ұйқы бекітеді.','Қалдырмаған жөн. Ол аз ұйықтайды, жаттағаны да нашар бекиді.']];
st.eve=st.eve||{};const dur=m=>{const h=Math.floor(m/60),r=m%60;return h+' сағ'+(r?` ${r} мин`:'')};
function renderEve(){$('#eveList').innerHTML=EVE.map((e,i)=>{const d=st.eve[i],sw=d&&!e[3];return `<li class="ev${d?' done':''}" data-i="${i}"><img src="img/${sw?e[5]:e[2]}.jpg" alt="" loading="lazy"><div><time>${sw&&i===4?'Ертең 16:30-да':e[0]}</time><p>${sw?`<s>${esc(e[1])}</s> ${esc(e[4])}`:esc(e[1])}</p><div class="seg" role="group" aria-label="Не істейміз"><button type="button" data-v="1" aria-pressed="${!!d&&!!e[3]}"${d?' disabled':''}>Қалдыру</button><button type="button" data-v="0" aria-pressed="${!!d&&!e[3]}"${d?' disabled':''}>Ауыстыру</button></div><div class="sfb" aria-live="polite">${d?`<p class="fb ok">${esc(e[7])}</p>`:''}</div></div></li>`}).join('');
 const m=390+EVE.reduce((a,e,i)=>a+(st.eve[i]?e[6]:0),0);$('#damV').textContent=dur(m);$('#damB').style.width=(m-300)/240*100+'%';$('#damB').style.background=m>=540?'#2E7D3A':'#F6C453';
 $$('#eveList button').forEach(b=>b.onclick=()=>{const li=b.closest('li'),i=+li.dataset.i,e=EVE[i];if(+b.dataset.v===e[3]){st.eve[i]=1;save();renderEve();const nx=$(`#eveList li[data-i="${i}"]`);nx.setAttribute('tabindex','-1');nx.focus({preventScroll:true})}else li.querySelector('.sfb').innerHTML=`<p class="fb bad">${esc(e[8])}</p>`;eveState()});eveState()}
function eveState(){st.sortOk=Object.keys(st.eve).length===EVE.length;save();practiceDone()}
function practiceDone(){if(st.sortOk&&st.sitOk&&st.explOk)complete('practice');const l=[];if(!st.sitOk)l.push('карточкаларды орналастыр');if(!st.sortOk)l.push('кешті жөнде');if(!st.explOk)l.push('досыңа жауап бер');const e=$('#pracLeft');if(e)e.textContent=l.length?'Жапсырмаға дейін қалғаны: '+l.join(', ')+'.':'Үш тапсырманың бәрі орындалды!'}
$('#explainBtn').onclick=()=>{const w=($('#explain').value.trim().match(/\S+/g)||[]).length;const ok=w>=8;$('#explainFb').hidden=ok;$('#explainModel').hidden=!ok;if(ok){st.explOk=1;save();practiceDone()}};
$('#explain').value=st.expl||'';$('#explain').addEventListener('input',e=>{st.expl=e.target.value;save()});

/* источники */
{const c=(f,t)=>`<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replace(/ /g,'_'))}">${t}</a>`,L=(k,v)=>`<a href="https://creativecommons.org/licenses/${k}/${v}/">CC ${k.toUpperCase()} ${v}</a>`;
$('#credits').innerHTML='<li>Дененің, бұлшықеттердің, сүйектердің және мидың 3D-модельдері: <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html">BodyParts3D</a>, © The Database Center for Life Science, лицензиясы <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Модельдер жеңілдетіліп, боялған. Ми сағатын, жасушалар байланысын, жүгірген мүсінді, жарықты және мелатонин тамшыларын AIDE қосқан.</li>'+
'<li>Фото (Wikimedia Commons, кадрлар қиылған): '+[
 c('Platzkart (Unsplash).jpg','мұқабадағы пойыз')+': Kalegin Michail, Пенза, Ресей, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>',
 c('Kitten sleeping.jpg','марғау')+': Pixabay, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>',
 c('Закат лошади.jpg','төбе үстіндегі күн')+': Andrey Shishkalov, '+L('by-sa','4.0'),
 c('Polysomnography model.jpg','ұйқы датчиктері')+': Clinique Somnomed, '+L('by-sa','4.0'),
 c('Cat sleep.jpg','мысық')+': Broc, '+L('by-sa','3.0'),
 c('Female student writing and studying at dorm room desk.jpg','үстелдегі қыз')+': English106, '+L('by','2.0'),
 c('Bedtime reading.jpg','кітап ұстаған бала')+': woodleywonderworks, '+L('by','2.0'),
 c('Chica Estudiando.jpg','күндізгі оқушы қыз')+': StarDream23, '+L('by-sa','4.0'),
 c('Classic alarm clock 20180513.jpg','оятқыш')+': Santeri Viinamäki, '+L('by-sa','4.0'),
 c('Вело поездка по аманкаргайскому лес.png','велосипед')+': NikitaSN, '+L('by-sa','4.0'),
 c('Түрген тауы (Қазақстан, Алматы облысы).JPG','Түрген шатқалы')+': Parmanova.ulbolsyn, '+L('by-sa','3.0'),
 c('A laid table full of Kazakh national dishes.jpg','дастархан')+': Symbat Bolatova, '+L('by-sa','4.0'),
 c('Clean water (30313108598).jpg','бір стақан су')+': Alachua County, қоғамдық игілік',
 c('Thai girl reading a book.JPG','кітап ұстаған қыз')+': Mattes, '+L('by-sa','3.0'),
 c('A small cup of coffee.JPG','кофе')+': Julius Schorzman, '+L('by-sa','2.0'),
 c('Bedroom hotel interior with open door window. (51536308276).jpg','жатын бөлме')+': Nenad Stojkovic, '+L('by','2.0')].join('; ')+'.</li>'}

/* 3D-сцены */
function seg(group,fn){const bs=group.querySelectorAll('button');bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));fn(b.dataset.m)}))}
const GL=window.LAB&&LAB.GL&&'DecompressionStream' in window;if(!GL){document.body.classList.add('nogl');[].forEach(s=>$(s).hidden=true)}
function scene(id,name,cb){if(!GL)return null;try{return LAB.scenes[name]($(id),cb)}catch(e){console.error(e);$(id).classList.add('nogl1');return null}}
/* модели тяжёлые: создаём сцену, когда до неё осталось полтора экрана */
function lazy(id,fn){const el=$(id);const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();fn()}},{rootMargin:'150% 0px'});io.observe(el)}

const isReady=id=>$(id).classList.contains('ready');const RMQ=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),smo=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const bindSeg=(id,fn)=>$$(id+' button').forEach(b=>b.addEventListener('click',()=>{$$(id+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));fn(b.dataset.m)}));
/* чёткий холст под плотность экрана */
function fitC(c,ar){const w=c.clientWidth||600,d=Math.min(devicePixelRatio||1,2);const W=Math.round(w*d),H=Math.round(w*ar*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return[x,w,w*ar]}

/* шаг 1: часы мозга. Время на ползунке считается от полудня */
let ck=null,cv=3,cph=false;const mela=(h,ph)=>{const x=h<12?h+24:h;const up=ph?smo(22.6,26.6,x)*.96:smo(20.4,24.6,x);return up*(1-smo(28.2,32.4,x))},dayl=h=>smo(5.6,8.2,h)*(1-smo(18.6,21,h));
const hh=h=>{const m=Math.round(h*60)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
function drawMel(){const[x,w,h]=fitC($('#melC'),.30),p=8,b=h-22,X=q=>p+(w-2*p)*q/24,Y=v=>b-(b-12)*v;x.clearRect(0,0,w,h);
 const g=x.createLinearGradient(X(0),0,X(24),0);[[0,'#FFE7A8'],[.28,'#FFD9A0'],[.38,'#4A5F86'],[.5,'#22345A'],[.7,'#22345A'],[.79,'#F3C79A'],[.86,'#FFE7A8'],[1,'#FFE7A8']].forEach(a=>g.addColorStop(a[0],a[1]));x.fillStyle=g;x.beginPath();x.roundRect?x.roundRect(p,6,w-2*p,b-6,10):x.rect(p,6,w-2*p,b-6);x.fill();
 const line=(ph,c,lw,da)=>{x.beginPath();for(let i=0;i<=96;i++){const q=i/4,v=mela((12+q)%24,ph);i?x.lineTo(X(q),Y(v)):x.moveTo(X(q),Y(v))}x.strokeStyle=c;x.lineWidth=lw;x.setLineDash(da||[]);x.stroke();x.setLineDash([])};
 if(cph)line(false,'rgba(255,255,255,.75)',2,[5,5]);line(cph,'#0E5A41',6);line(cph,'#8FF0C8',3.5);
 const v=mela((12+cv)%24,cph);x.strokeStyle='#14201A';x.lineWidth=2;x.beginPath();x.moveTo(X(cv),6);x.lineTo(X(cv),b);x.stroke();x.fillStyle='#F6C453';x.beginPath();x.arc(X(cv),Y(v),7,0,7);x.fill();x.stroke();
 x.fillStyle='#33443B';x.font="700 14px 'Ysabeau Infant',sans-serif";x.textBaseline='bottom';[[0,'12:00','left'],[6,'18:00','center'],[12,'00:00','center'],[18,'06:00','center'],[24,'12:00','right']].forEach(a=>{x.textAlign=a[2];x.fillText(a[1],X(a[0]),h-2)})}
function clockUI(){const h=(12+cv)%24,ph=cph&&h>20.4&&h<23.5,L=Math.max(dayl(h),ph?.7:0),m=mela(h,cph);$('#hrV').textContent=hh(h);$('#hr').setAttribute('aria-valuetext',hh(h));$('#liB').style.width=Math.max(3,L*100)+'%';$('#meB').style.width=Math.max(3,m*100)+'%';
 const late=cph&&(h>=23.5||h<2);
 $('#clTxt').innerHTML=ph?'<b>Экран көзге жарық түсіріп тұр.</b> Ми сағаты әлі күндіз деп ойлайды. Мелатонин аз, ұйқы келмейді.':late&&m<.75?'<b>Телефон өшірулі, бірақ мелатонин енді ғана көбейе бастады.</b> Экран болмаса, ол көбірек болар еді.':h>=20.4&&h<23.6&&m<=.8?'<b>Қараңғы түсті.</b> Ми сағаты эпифизге жұмыс істеуге рұқсат берді, мелатонин көбейіп келеді. Жататын уақыт болды.':m>.8?'<b>Терең түн.</b> Мелатонин көп, дене ұйықтап жатыр.':h>=5.6&&h<9.5?'<b>Таң.</b> Жарық ми сағатына жетіп, ол уақытын түзеді. Мелатонин азайып барады.':h>=3&&h<5.6?'<b>Жақында таң атады.</b> Мелатонин азаяды.':h>=18&&h<20.4?'<b>Кеш түсіп келеді.</b> Жарық азайып барады. Уақытты тағы сәл жылжыт.':h>=20.4||h<3?'<b>Түн.</b> Мелатонин көбейіп, дене терең ұйқыға дайындалады.':'<b>Күн.</b> Жарық көзден ми сағатына барады. Сағат эпифизге мелатонин бөлгізбейді.';drawMel()}
$('#hr').addEventListener('input',e=>{cv=+e.target.value;clockUI();ck&&ck.set((12+cv)%24,cph)});bindSeg('#telSeg',m=>{cph=m==='1';if(cph&&(cv<8.4||cv>11.5)){cv=10;$('#hr').value=10}clockUI();ck&&ck.set((12+cv)%24,cph)});
lazy('#clockStage',()=>{ck=scene('#clockStage','clock');if(ck){ck.set((12+cv)%24,cph)}});$('#clockStage').addEventListener('ready',()=>ck.set((12+cv)%24,cph));

/* шаг 2: два сна */
const NIGHT=[[0,1],[18,2],[66,1],[82,3],[92,1],[112,2],[150,1],[184,3],[200,1],[228,2],[248,1],[292,3],[314,1],[398,3],[426,1],[500,3],[532,1],[540,0]],stageAt=m=>{let s=1;for(const a of NIGHT)if(m>=a[0])s=a[1];return s};
let nS=null,nt=30,nst=-1,nPl=0;
const NT={1:['Баяу ұйқы, терең емес','тынышталады','қозғалмайды дерлік','босаңсыған','бірқалыпты әрі баяу','Ұйқы терең емес, адамды әзірге ояту оңай. Терең ұйқымен қосқанда баяу ұйқы түннің 80 %-ға жуығын алады.'],
 2:['Баяу ұйқы, терең','толқындар баяу әрі биік','қозғалмайды','босаңсыған','күндізгіден сирек','Дене демалады, балаларда өсу гормоны көп бөлінеді. Адамды қазір ояту ең қиын. Бүкіл баяу ұйқы түннің 80 %-ға жуығын алады.'],
 3:['Жылдам ұйқы','күндізгідей дерлік жұмыс істейді','жылдам қозғалады','өшірулі, кейде дір етеді','бірде жиі, бірде сирек','Бұл — түннің қалған 20 %-ы, ең анық түс осы кезде көрінеді. Ми діңі миды жұлынмен жалғайды. Қазір ол бұйрықтарды бұлшықеттерге өткізбейді. Көкет жұмыс істеп тұр, сондықтан адам тыныс алады.'],
 0:['Оянды','ұйықтамайды','ашық','бұйрыққа бағынады','ұйқыдағыдан жиі','Мидың бұйрығы қайтадан жұлын арқылы аяққа дейін жетеді.']};
function drawHyp(){const[x,w,h]=fitC($('#hypC'),w0()<600?.34:.235),p=10,t=8,b=h-24,X=m=>p+(w-2*p)*m/540,lv={0:0,3:.24,1:.5,2:1},Y=s=>t+16+(b-t-24)*lv[s];x.clearRect(0,0,w,h);x.fillStyle='#12243A';x.beginPath();x.roundRect?x.roundRect(p-4,t,w-2*p+8,b-t,10):x.rect(p-4,t,w-2*p+8,b-t);x.fill();
 for(let i=0;i<NIGHT.length-1;i++){const[a,s]=NIGHT[i],e=NIGHT[i+1][0];x.fillStyle=s===3?'#FF8A34':s===2?'#2F8CFF':'#7DB8F2';const y=Y(s);x.globalAlpha=.28;x.fillRect(X(a),y,X(e)-X(a),b-y-4);x.globalAlpha=1;x.fillRect(X(a),y-5,Math.max(2,X(e)-X(a)-1),10)}
 x.strokeStyle='#F6C453';x.lineWidth=3;x.beginPath();x.moveTo(X(nt),t);x.lineTo(X(nt),b);x.stroke();x.fillStyle='#F6C453';x.strokeStyle='#14201A';x.lineWidth=2;x.beginPath();x.arc(X(nt),Y(stageAt(nt)),8,0,7);x.fill();x.stroke();
 x.fillStyle='#33443B';x.font="700 15px 'Ysabeau Infant',sans-serif";x.textBaseline='bottom';[[0,'22:00','left'],[120,'00:00','center'],[240,'02:00','center'],[360,'04:00','center'],[540,'07:00','right']].forEach(a=>{x.textAlign=a[2];x.fillText(a[1],X(a[0]),h-2)})}
const w0=()=>innerWidth;
function nightUI(){const s=stageAt(nt),m=(22*60+nt)%1440,tm=String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0');$('#ntV').textContent=tm;$('#nt').setAttribute('aria-valuetext',tm+', '+NT[s][0]);drawHyp();
 $$('#nSeg button').forEach((b,i)=>b.setAttribute('aria-pressed',i===(s===3?1:s===0?2:0)));
 if(s!==nst){nst=s;const T=NT[s];$('#nH').innerHTML=`<span class="dotc ${s===3?'o':s===0?'w':'b'}"></span>${T[0]}`;$('#nRows').innerHTML=`<dt>Ми</dt><dd>${T[1]}</dd><dt>Көз</dt><dd>${T[2]}</dd><dt>Бұлшықеттер</dt><dd>${T[3]}</dd><dt>Жүрек пен тыныс</dt><dd>${T[4]}</dd>`;$('#nTxt').textContent=T[5];nS&&nS.set(s);if(RMQ)eeg(0)}}
const setN=m=>{nt=cl(m,0,540);$('#nt').value=nt;nightUI()};
const stopPl=()=>{nPl=0;$('#nPlay').textContent='Бүкіл түнді көрсету'};
$('#nt').addEventListener('input',e=>{stopPl();nt=+e.target.value;nightUI()});bindSeg('#nSeg',m=>{stopPl();setN(+m)});
$('#nPlay').onclick=()=>{if(nPl){stopPl();return}if(nt>=535)setN(0);nPl=1;$('#nPlay').textContent='Тоқтату'};
/* волны мозга: высота и частота зависят от сна */
let eT=0;function eeg(t){const c=$('#eegC');const[x,w,h]=fitC(c,.17);x.clearRect(0,0,w,h);x.fillStyle='#12243A';x.beginPath();x.roundRect?x.roundRect(0,0,w,h,10):x.rect(0,0,w,h);x.fill();x.strokeStyle=nst===3?'#FF9A4A':nst===0?'#FFF0C0':'#7DB8F2';x.lineWidth=2.4;x.lineJoin='round';x.beginPath();for(let i=0;i<=w-12;i+=1.5){const u=i/60+t,n=Math.sin(u*41)+.8*Math.sin(u*67+1)+.6*Math.sin(u*97+2);const v=nst===2?.30*Math.sin(u*4.4)+.10*Math.sin(u*7.1+1)+.012*n:nst===1?.13*Math.sin(u*11)+.07*Math.sin(u*17+1)+.02*n:nst===3?.045*n+.06*Math.sin(u*23):.032*n;const y=h/2-v*h;i?x.lineTo(i+6,y):x.moveTo(i+6,y)}x.stroke()}
{let vis=false,last=0;new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis){last=0;requestAnimationFrame(loop)}}).observe($('#s2'));function loop(n){if(!vis)return;const dt=last?Math.min(.1,(n-last)/1000):0;last=n;if(!RMQ){eT+=dt;eeg(eT)}if(nPl){setN(nt+dt*18);if(nt>=540)stopPl()}requestAnimationFrame(loop)}}
lazy('#nightStage',()=>{nS=scene('#nightStage','night');if(nS)nS.set(stageAt(nt))});$('#nightStage').addEventListener('ready',()=>nS.set(stageAt(nt)));

/* шаг 3: память */
let mS=null,mSt='empty',mRes={};
const mBtn=r=>{$('#mLearn').disabled=r||mSt!=='empty';const d=mSt==='done',b2=mRes.a&&mRes.b;$('#mSleep').disabled=r||!(mSt==='learned'||d&&!mRes.a);$('#mWake').disabled=r||!(mSt==='learned'||d&&!mRes.b);$('#mReset').disabled=r;$('#mReset').hidden=!b2};
const MT={empty:'Ми үйренуге дайын. «10 сөз жаттау» батырмасын бас.',learned:'10 сөздің бәрі әзірге <b>гиппокампта</b>, қыртыстағы байланыстар әлі әлсіз. Енді ұйықтау керек пе, жоқ па?'};
function memUI(t){$('#memTxt').innerHTML=t;$('#mA').textContent=mRes.a?'10 сөздің 8-і':'?';$('#mB').textContent=mRes.b?'10 сөздің 6-ы':'?'}memUI(MT.empty);mBtn(false);
function memEnd(k){if(k==='learn'){mSt='learned';memUI(MT.learned)}else{mSt='done';mRes[k==='sleep'?'a':'b']=1;const both=mRes.a&&mRes.b;memUI((k==='sleep'?'Түнде гиппокамп сөздерді көп рет қайталап, қыртыстағы байланыстар <b>бекіді</b>. Таңертең 10 сөздің 8-і есіңде.':'Ми түні бойы сериал мен чаттардан босамады, сөздерді қайталамады дерлік. Байланыстар <b>әлсіз</b> қалып, төрт сөз ұмытылды.')+(both?' Төмендегі екі санды салыстыр.':k==='sleep'?' Енді «Түні бойы ұйықтамау» батырмасын басып, салыстыр.':' Енді «Ұйықтауға жату» батырмасын басып, салыстыр.'))}mBtn(false)}
lazy('#memStage',()=>{mS=scene('#memStage','mem',(e,k)=>{if(e==='start'){mBtn(true);memUI(k==='learn'?'Сөздер көз арқылы гиппокампқа барады.':k==='sleep'?'Баяу толқындар жүріп жатыр. Гиппокамп сөздерді қыртысқа қайталап береді.':'Сериал, чаттар, ойын. Мидың сөздерге мұршасы жоқ.')}if(e==='end')memEnd(k)})});
$('#memStage').addEventListener('fail',()=>{mS=null;mBtn(false)});
[['#mLearn','learn'],['#mSleep','sleep'],['#mWake','wake']].forEach(([b,k])=>$(b).onclick=()=>{if(!mS||!isReady('#memStage')){memEnd(k);return}if(mSt==='done'){mSt='learned';mS.again()}mS[k]()});
$('#mReset').onclick=()=>{mSt='empty';mRes={};mS&&mS.reset();memUI(MT.empty);mBtn(false)};

/* шаг 4: недосып */
let lS=null,lh=9;const LT={9:['Бадамшалар лап етіп жанды, бірақ маңдай қыртысы оларды тез басты. Әрине, өкінішті. Бірақ бағаны қалай түзетуді сабырмен ойлауға болады.',16],7:['Маңдай қыртысы әлсіз тежейді, мазасыздық баяу басылады. «Үш» бағасы сабақ бойы ойынан кетпейді.',48],5:['Тежегіш әлсіз жұмыс істеп, мазасыздық ұзақ басылмайды. Айқайлағысы немесе жылағысы келеді. Ұйқысы қанса, жеңілірек болар еді.',88]};
const LI={9:'Ұйқысы қанды. Маңдай қыртысы жарқырап тұр, тежегіші жақсы.',7:'Ол 7 сағат ұйықтады, бұл керегінен екі сағат аз. Маңдай қыртысы әлсіздеу жарқырайды.',5:'Ол керегінен төрт сағат аз ұйықтады. Маңдай қыртысы мүлде әлсіз жарқырайды.'};
const alB=v=>$('#alB').style.width=v+'%';function lackUI(){$('#lackTxt').textContent=LI[lh];alB(10)}lackUI();
bindSeg('#lSeg',m=>{lh=+m;lS&&lS.set(lh);lackUI()});const lLock=v=>{$('#lGo').disabled=v;$$('#lSeg button').forEach(b=>b.disabled=v)};
lazy('#lackStage',()=>{lS=scene('#lackStage','lack',(e,k)=>{if(e==='start'){lLock(true);$('#lackTxt').textContent='Ол «үш» бағасын көрді. Бадамшаларға қара.'}if(e==='alarm')alB(k.v*100);if(e==='brake')alB(LT[lh][1]);if(e==='calm')alB(10);if(e==='end'){$('#lackTxt').textContent=LT[lh][0];lLock(false)}});if(lS)lS.set(lh)});
$('#lackStage').addEventListener('ready',()=>lS.set(lh));$('#lackStage').addEventListener('fail',()=>{lS=null;lLock(false)});
$('#lGo').onclick=()=>{if(!lS||!isReady('#lackStage')){alB(LT[lh][1]);$('#lackTxt').textContent=LT[lh][0];return}lS.fire()};
const reC=()=>{clockUI();nightUI();eeg(eT)};addEventListener('resize',reC);reC();if(document.fonts)document.fonts.ready.then(reC);
renderPred();renderChecks();renderEve();renderSort();renderProgress();practiceDone();
}
