/* AIDE урок 47: маршрут, проверки, наклейки, сцены */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='aide-l47';let st={};try{st=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
st.done=st.done||{};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const STOPS=[
 {id:'s1',t:'1. Дененің дайын жауаптары',x:'Туғаннан дайын төрт рефлексті тексер.',img:'img/c1.jpg',st:'img/st1.jpg',sn:'Туа біткен рефлекс',pn:'Туғаннан',px:'17.2%',py:'12.5%',mo:[40,104]},
 {id:'s2',t:'2. Сілекейге баратын екі жол',x:'Басты бөлшектеп, жады салған жолды тап.',img:'img/c2.jpg',st:'img/st2.jpg',sn:'Жаңа байланыс',pn:'Жаңа байланыс',px:'68.6%',py:'13.5%',mo:[10,62],lp:'pl-l'},
 {id:'s3',t:'3. Павлов тәжірибесі',x:'Итті шамға жауап беруге үйрет. Содан кейін ұмыттыр.',img:'img/c3.jpg',st:'img/st3.jpg',sn:'Ит пен шам',pn:'Тәжірибе',px:'85%',py:'58.5%',mo:[20,-56],lp:'pl-l'},
 {id:'s4',t:'4. Инстинкт',x:'Араның ұясын тесіп көр: ол оны жөндей ме?',img:'img/c4.jpg',st:'img/st4.jpg',sn:'Тас қалаушы ара',pn:'Инстинкт',px:'41%',py:'72.5%',mo:[-46,-44],lp:'pl-l'},
 {id:'practice',t:'5. Практика',x:'Рефлекстерді орнына қойып, бүркітті үйрет.',img:'img/c5.jpg',st:'img/st5.jpg',sn:'Рефлекс білгірі',pn:'Практика',px:'79%',py:'90%',mo:[-40,0],lp:'pl-l'}];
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
const PRED=[['love','Махаббат: ол иесіне бауыр басып, сағынады.','Әдемі ой, бүркіт адамға шынымен де үйренеді. Бірақ оны махаббатпен үйретпейді. Ол биялайды қатарынан көп рет көрді, ал биялайда ет тұрды.'],
 ['born','Табиғат: бүркіттер туғаннан адамның тілін алады.','Жабайы бүркіт адамнан қашады. Аңшының қолына түскенше, биялайға ұшып келуді оған ешкім үйреткен жоқ.'],
 ['weak','Қорқыныш: далада жалғыз қалса, өледі.','Бүркіт — күшті жыртқыш. Бірнеше жылдан кейін аңшылар оны бостандыққа жібереді: ол өзі өмір сүріп, балапан шығарсын дейді.'],
 ['mem','Жады: ол көтерілген қолдың нені білдіретінін үйреніп алды.','']];
function renderPred(){$('#predOpts').innerHTML=PRED.map(([k,t])=>`<button class="opt${st.pred===k?' sel':''}" data-k="${k}" aria-pressed="${st.pred===k}">${t}</button>`).join('');$('#predFb').hidden=!st.pred;
 $$('#predOpts .opt').forEach(b=>b.onclick=()=>{st.pred=b.dataset.k;save();renderPred();renderReflect()})}
function renderReflect(){const c=$('#reflCard');const p=PRED.find(x=>x[0]===st.pred);const right=st.pred==='mem';
 c.innerHTML=(p?`<p class="step">Сабақ басындағы болжамың</p><p style="font-size:20px;font-weight:800">${esc(p[1])}</p><p class="fb ${right?'ok':'neutral'}">${right?'Дәл солай! Енді бұл байланыстың қалай пайда болғанын білесің.':esc(p[2])}</p>`:`<p>Сабақтың басында болжам жасалмаған. <a class="btn ghost" href="#predCard">Сұраққа оралу</a></p>`)+
 `<h3 style="margin-top:14px">Аңшының қолына қара</h3><p>Биялайда ет тұр. Бүркіт ет жеуді <b class="sen">туғаннан</b> біледі. Ал етке көтерілген қолға ұшып келуді ол <b class="mot">үйренді</b>.</p><p>Көтерілген қол белгіге, ет бекітуге айналды. Бұл — <b class="mot">шартты рефлекс</b>.</p>`;
 if(nDone()===5)c.innerHTML+=`<p class="done-note">5 қадамның бәрінен өттің. Альбом толды!</p>`}

/* проверки: по две на шаг, шаг пройден после обеих */
const CHECKS={
 '1a':{q:'Шаң түйірінен көз жыпылықтатуды неге шартсыз рефлекс деп атайды?',ord:[1,2,0],o:[
   ['Ол туа бітеді, үйренудің керегі жоқ.',1,'Дұрыс. Жүйке жүйесіндегі бұл жол табиғатынан дайын.'],
   ['Көзді ешқандай себепсіз де жыпылықтатуға болады.',0,'Себеп бар: шаң түйірі көзге тиді. «Шартсыз» деген сөз рефлекске ерекше шарттар керек емес, ол туа біткен дегенді білдіреді.'],
   ['Оны мидың көмегінсіз көздің өзі басқарады.',0,'Қабаққа бұйрықты ми діңі береді. Жүйке жүйесінсіз рефлекс болмайды.']]},
 '1b':{q:'Сілекейді іске қосатын орталық қайда орналасқан?',ord:[2,0,1],o:[
   ['Сопақша мида.',1,'Дұрыс. Сілекей бездеріне бұйрық осыдан барады.'],
   ['Тілдің өзінде.',0,'Тілде рецепторлар орналасқан: олар тек дәмді байқайды. Бездерге бұйрықты сопақша ми береді.'],
   ['Жұлында.',0,'Жұлын аяқты тікеннен тартып алады. Ал сілекейді сопақша ми басқарады.']]},
 '2a':{q:'Том басқа елден келді. Ол құрт жеп көрмеген, дәмін де білмейді. Оның көзінше құрт жеп жатыр. Не болуы ықтимал?',ord:[0,2,1],o:[
   ['Сілекей бірден шұбырады, құрт тамақ қой.',0,'Томның миы үшін бұл әзірге жай ғана ақ домалақ. Онда «құрт — қышқыл» деген байланыс жоқ.'],
   ['Құрттың түрі сілекейін көбейтпейді дерлік.',1,'Дұрыс. Алдымен дәмін көру керек. Сонда ми құрттың түрін дәмімен байланыстырады.'],
   ['Тіліне құрт салса да, сілекей бөлінбейді.',0,'Тілге туа біткен рефлекс жауап береді. Ол бәрінде бар, Томда да бар.']]},
 '2b':{q:'«Досы құрт жеп отыр» жолының «құрт тілде» жолынан айырмашылығы неде?',ord:[1,0,2],o:[
   ['Ол қыртыс арқылы өтеді, оны тәжірибе қалыптастырады.',1,'Дұрыс. Тілден шығатын жол туғаннан дайын, ал бұл байланысты ми өзі құрды.'],
   ['Оған ми қатыспайды.',0,'Керісінше: онда қыртыс та, сопақша ми да жұмыс істейді.'],
   ['Онда басқа сілекей бездері жұмыс істейді.',0,'Бездер сол бездер. Белгі келетін жол ғана басқа.']]},
 '3a':{q:'Ит белгіні үйренуі үшін шамды қашан жағу керек?',ord:[2,1,0],o:[
   ['Тамақ берерден сәл бұрын.',1,'Дұрыс. Сонда жарық: «Қазір тамақ болады», — деп ескертеді.'],
   ['Ит бәрін жеп қойғанда.',0,'Кеш. Тамақтан кейінгі жарық ештеңе ескертпейді. Мұндай ретте рефлекс пайда болмағанын Павлов жазған.'],
   ['Кез келген уақытта, рет маңызды емес.',0,'Рет маңызды. Белгі тамақ туралы ескертуі керек, демек, ол бірінші келеді.']]},
 '3b':{q:'Ит шамға сілекей бөледі. Кейін шамды көп рет жағады, бірақ тамақ бермейді. Не болады?',ord:[0,1,2],o:[
   ['Сілекей көбейеді.',0,'Тамақ болмаса, белгі ештеңе уәде етпейтін болады. Жауап әлсірейді.'],
   ['Рефлекс әлсіреп, сөнеді.',1,'Дұрыс. Бұл — рефлекстің сөнуі. Рефлекс сақталуы үшін оны тамақпен бекітіп отыру керек.'],
   ['Ештеңе өзгермейді, рефлекс мәңгіге үйренілді.',0,'Ұзақ сақталатыны — туа біткен рефлекстер. Ал үйренген рефлекс бекітілмесе, сөнеді.']]},
 '4a':{q:'Ара бал тасып жүргенде тесікті неге бітемеді?',ord:[1,2,0],o:[
   ['Түбі — өткен қадам, ара оған қайта оралмайды.',1,'Дұрыс. Инстинкт ретімен жүреді: бір қадам екіншісін іске қосады.'],
   ['Ол жалқау.',0,'Фабр үш сағатта 32 рет ұшқанын санаған: бірде балшыққа, бірде балға. Арада балшық болған, бірақ тесікке тимеген.'],
   ['Ол тостағанды жөндей алмайды.',0,'Жөндей алады: бос тостағанды бірден жөндеді. Мәселе қазір қай қадам жүріп жатқанында.']]},
 '4b':{q:'Инстинкт дегеніміз не?',ord:[2,0,1],o:[
   ['Туа біткен рефлекстер тізбегі: бірі екіншісін іске қосады.',1,'Дұрыс. Ұя салу, өрмек тоқу, балапан асырау осылай жүреді.'],
   ['Өте күшті әдет.',0,'Әдетті үйренеді. Ал инстинкт жануарға ата-анасынан тұқым қуалап беріледі.'],
   ['Жануардың кез келген ақылды шешімі.',0,'Инстинктке шешім керек емес. Балы ағып жатса да, ара тесік ұяшықты бітеп тастады.']]}};
st.ck=st.ck||{};
function renderChecks(){$$('.check').forEach(c=>{const id=c.dataset.c,C=CHECKS[id],sid='s'+id[0];c.querySelector('.q').textContent=C.q;const o=c.querySelector('.opts');const fb=c.querySelector('.fbw');
 o.innerHTML=C.ord.map(i=>`<button class="opt" data-i="${i}">${C.o[i][0]}</button>`).join('');
 o.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const x=C.o[+b.dataset.i];o.querySelectorAll('.opt').forEach(e=>e.classList.remove('ok','bad'));b.classList.add(x[1]?'ok':'bad');
  let t=x[2];if(x[1]){st.ck[id]=1;save();const other=id[0]+(id[1]==='a'?'b':'a');if(!st.ck[other])t+=`<span class="more"> ${id[1]==='a'?'екінші':'бірінші'} сұраққа да жауап бер.</span>`}
  fb.innerHTML=`<p class="fb ${x[1]?'ok':'bad'}">${t}</p>`;if(st.ck[id[0]+'a']&&st.ck[id[0]+'b']){$$('#'+sid+' .more').forEach(e=>e.remove());complete(sid)}});
 if(st.ck[id])fb.innerHTML='<p class="done-note">Бұл сұраққа дұрыс жауап беріп қойдың.</p>'})}

/* практика: врождённое или выученное */
const CARDS=[
 ['Жаңа туған сәби сүт емеді.','b','Дұрыс. Сәби емуді алғашқы сағаттан біледі.','Сәбидің туғанына бірнеше сағат болды, ол әлі ештеңе үйренген жоқ. Бұл — туа біткен рефлекс.'],
 ['Жем салынған пакет сыбдырласа, мысық асүйге жүгіреді.','l','Дұрыс. Ол үйреніп алды: пакет сыбдырласа — тамақ болады.','Пакеттегі жемді көрмеген марғау сыбдырға жүгіріп келмейді. Бұл — үйренген рефлекс.'],
 ['Жарқыраған жарықта қарашық тарылады.','b','Дұрыс. Көз туғаннан өзін осылай қорғайды.','Қарашық барлық адамда тарылады, мұны үйренудің керегі жоқ. Бұл — туа біткен рефлекс.'],
 ['«Лимон» деген сөзден сілекей шұбырады.','l','Дұрыс. Сөзді де, лимонның дәмін де білу керек.','Лимон жеп көрмеген адамның сілекейі бұл сөзден шұбырмайды. Бұл — үйренген рефлекс.'],
 ['Қиқым тыныс жолына түсіп кеткенде адам жөтеледі.','b','Дұрыс. Жөтел тыныс жолын тазартады. Ол — туа біткен рефлекс.','Тамаққа қиқым тұрғанда жөтелуді ешкім үйретпейді. Бұл — туа біткен рефлекс.'],
 ['Иесі қарғыбауды алса, күшік есікке жүгіреді.','l','Дұрыс. Қарғыбау белгіге айналды: серуенге шығамыз.','Бірде-бір рет серуендемеген күшікке қарғыбау ештеңе білдірмейді. Бұл — үйренген рефлекс.']];
st.srt=st.srt||{};
function renderSort(){$('#srtList').innerHTML=CARDS.map((c,i)=>{const d=st.srt[i];return `<li class="srt${d?' done '+c[1]:''}" data-i="${i}"><p>${esc(c[0])}</p><div class="seg" role="group" aria-label="Бұл қандай рефлекс"><button type="button" data-v="b" aria-pressed="${!!d&&c[1]==='b'}"${d?' disabled':''}>Туа біткен</button><button type="button" data-v="l" aria-pressed="${!!d&&c[1]==='l'}"${d?' disabled':''}>Үйренген</button></div><div class="sfb" aria-live="polite">${d?`<p class="fb ok">${esc(c[2])}</p>`:''}</div></li>`}).join('');
 $$('#srtList button').forEach(b=>b.onclick=()=>{const li=b.closest('li'),i=+li.dataset.i,c=CARDS[i];if(b.dataset.v===c[1]){st.srt[i]=1;save();renderSort();const nx=$(`#srtList li[data-i="${i}"]`);nx&&nx.setAttribute('tabindex','-1');nx&&nx.focus({preventScroll:true})}else li.querySelector('.sfb').innerHTML=`<p class="fb bad">${esc(c[3])}</p>`;sortState()});sortState()}
function sortState(){const n=Object.keys(st.srt).length;$('#srtN').textContent=n===CARDS.length?'Барлық карточка өз орнында!':`Орналасқаны: ${n} / ${CARDS.length}`;st.sitOk=n===CARDS.length;save();practiceDone()}
/* практика: обучи беркута */
const LINK={say:['Қолыңды көтеріп, шақыр','img/t_say.jpg'],eat:['Бүркіт келді: бірден ет бер','img/t_food.jpg'],rep:['Көп рет қайтала, әр жолы алысырақтан','img/t_rep.jpg'],test:['Аспанға жіберіп, ұшып келе ме, соны тексер','img/t_test.jpg'],keep:['Кейін де сыйлауды ұмытпа','img/t_keep.jpg']};
const ORDER=['say','eat','rep','test','keep'],MIX=['rep','keep','say','test','eat'];
const OHINT=['Алдымен белгі: құс қолды көріп, шақырғанды естуі керек.','Бүркіт жақындай салысымен ет беріледі. Сонда ми екеуін байланыстырады.','Бір рет аз. Байланыс қайталаудан бекиді.','Аспанға тек көп қайталаудан кейін жіберуге болады.','Мүлде сыйламай қойсаң, рефлекс сөнеді. Сондықтан кейін де бекіту керек.'];
st.ord=st.ord||[];
function renderOrd(msg,bad){const s=$('#ordSlots'),b=$('#ordBank');b.hidden=st.ord.filter(Boolean).length===5;s.innerHTML=ORDER.map((_,i)=>{const k=st.ord[i];return `<li class="slot${k?' full':''}${bad&&bad.includes(i)?' bad':''}${st.sortOk?' ok':''}">${k?`<button type="button" data-i="${i}" aria-label="${i+1}-қадам: ${LINK[k][0]}. Алып тастау"><img src="${LINK[k][1]}" alt=""><span>${LINK[k][0]}</span></button>`:`<em data-n="${i+1}">${i+1}-қадам</em>`}</li>`}).join('');
 b.innerHTML=MIX.map(k=>`<button type="button" class="wb" data-k="${k}"${st.ord.includes(k)?' disabled':''}><img src="${LINK[k][1]}" alt=""><span>${LINK[k][0]}</span></button>`).join('');
 $('#ordFb').innerHTML=msg||(st.sortOk?'<p class="fb ok">Реті дұрыс: бүркіт бәрін үйренеді!</p>':'');
 b.querySelectorAll('button').forEach(x=>x.onclick=()=>{const i=[0,1,2,3,4].find(n=>!st.ord[n]);if(i===undefined)return;st.ord[i]=x.dataset.k;save();if(st.ord.filter(Boolean).length===5)checkOrd();else{renderOrd();const n=$('#ordBank button:not([disabled])');n&&n.focus({preventScroll:true})}});
 s.querySelectorAll('button').forEach(x=>x.onclick=()=>{if(st.sortOk)return;st.ord[+x.dataset.i]=null;save();renderOrd()})}
function checkOrd(){const bad=ORDER.map((k,i)=>st.ord[i]===k?-1:i).filter(i=>i>=0);const ok5=5-bad.length;st.sortOk=!bad.length;bad.forEach(i=>st.ord[i]=null);save();renderOrd(bad.length?`<p class="fb bad">Өз орнында: ${ok5} / 5. Қалған карточкалар төменге қайтты. ${OHINT[bad[0]]}</p>`:'<p class="fb ok">Реті дұрыс: белгі, ет, қайталау, тексеру және бекіту. Бүркіт бәрін үйренеді!</p>');practiceDone()}
$('#ordReset').onclick=()=>{st.ord=[];st.sortOk=false;save();renderOrd()};
function practiceDone(){if(st.sortOk&&st.sitOk&&st.explOk)complete('practice');const l=[];if(!st.sitOk)l.push('карточкаларды орналастыр');if(!st.sortOk)l.push('бүркітті үйрет');if(!st.explOk)l.push('өз сөзіңмен түсіндір');const e=$('#pracLeft');if(e)e.textContent=l.length?'Жапсырмаға дейін қалғаны: '+l.join(', ')+'.':'Үш тапсырманың бәрі орындалды!'}
$('#explainBtn').onclick=()=>{const w=($('#explain').value.trim().match(/\S+/g)||[]).length;const ok=w>=8;$('#explainFb').hidden=ok;$('#explainModel').hidden=!ok;if(ok){st.explOk=1;save();practiceDone()}};
$('#explain').value=st.expl||'';$('#explain').addEventListener('input',e=>{st.expl=e.target.value;save()});

/* источники */
$('#credits').innerHTML='<li>Дененің, мидың, бұлшықеттердің, тілдің және сүйектердің 3D-модельдері: <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html">BodyParts3D</a>, © The Database Center for Life Science, лицензиясы <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Модельдер сабақ үшін жеңілдетіліп, боялған. Итті, араны, ұяны, құртты, қабақты, түгі бар теріні және сілекей бездерін AIDE жасаған.</li>'+
'<li>Фото (Wikimedia Commons, кадрлар қиылған): <a href="https://commons.wikimedia.org/wiki/File:Golden_Eagle_Festival_Mongolia_2.jpg">мұқабадағы бүркіт</a> және Батыс Моңғолиядағы бүркітшілер фестивалінен <a href="https://commons.wikimedia.org/wiki/File:Golden_Eagle_Festival_Mongolia_1.jpg">1</a>, <a href="https://commons.wikimedia.org/wiki/File:Golden_Eagle_Festival_Mongolia_13.jpg">13</a>, <a href="https://commons.wikimedia.org/wiki/File:Golden_Eagle_Festival_Mongolia_22.jpg">22</a>-суреттер, авторы Gabideen, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>; <a href="https://commons.wikimedia.org/wiki/File:Kazakh-Mongolian_Eagle_Hunter.JPG">қанатын жайған бүркіт</a> және <a href="https://commons.wikimedia.org/wiki/File:Young_eagle_hunter.JPG">жас бүркітші</a>, Altaihunters, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>; <a href="https://commons.wikimedia.org/wiki/File:Mongolian_Man_and_his_Eagle_(cropped).jpg">құсымен бүркітші</a>, NuclearApples, Kürschner, CC BY-SA 4.0, Солтүстік Моңғолия. <a href="https://commons.wikimedia.org/wiki/File:Grasp_reflex_baby.jpg">Сәбидің қолы</a>, Rlunaro, CC BY-SA 4.0. <a href="https://commons.wikimedia.org/wiki/File:Goose_bumps.jpg">Түршіккен тері</a>, EverJean, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>. <a href="https://commons.wikimedia.org/wiki/File:Kazakhstan_P9240974_014_(25435361187).jpg">Базардағы құрт</a>, t_y_l, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>. <a href="https://commons.wikimedia.org/wiki/File:Ivan-Pavlov06.jpg">Павлов студенттермен</a>, Карл Булла, қоғамдық игілік. <a href="https://commons.wikimedia.org/wiki/File:Insekten_in_Paleo_Perithea_03.jpg">Тас қалаушы аралар</a>, Xopolino, CC BY-SA 4.0. BY-SA лицензиясы бар қиылған фотолар сол шарттармен таратылады.</li>';

/* 3D-сцены */
function seg(group,fn){const bs=group.querySelectorAll('button');bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));fn(b.dataset.m)}))}
const GL=window.LAB&&LAB.GL&&'DecompressionStream' in window;if(!GL){document.body.classList.add('nogl');['#hOpen'].forEach(s=>$(s).hidden=true)}
function scene(id,name,cb){if(!GL)return null;try{return LAB.scenes[name]($(id),cb)}catch(e){console.error(e);$(id).classList.add('nogl1');return null}}
/* модели тяжёлые: создаём сцену, когда до неё осталось полтора экрана */
function lazy(id,fn){const el=$(id);const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();fn()}},{rootMargin:'150% 0px'});io.observe(el)}

const isReady=id=>$(id).classList.contains('ready');const RMQ=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* шаг 1: готовые ответы */
const BORN={eye:['Көз жанындағы шаң түйірі','Қабақ жабылды','Қабақ бұлшықеттері','Ми діңі','Шаң түйірі көзді тырнап үлгергенше, қабақ оны сыпырып тастады.','Үлкейтілген көз'],
 mouth:['Тілдегі тамақ','Сілекей бөлінді','Сілекей бездері','Сопақша ми','Сілекей тамақты жібітеді, оны жұту жеңілдейді. Мұнда бұлшықет емес, без жауап береді.','Үлкейтілген ауыз'],
 foot:['Аяқ астындағы тікен','Аяқ тартылып кетті','Аяқ бұлшықеттері','Жұлын','Бұл доғаны өткен сабақтан білесің. Ми түйрегенді сәл кейінірек біледі.','Үлкейтілген табан'],
 cold:['Суық жел','Түршігу және діріл','Түк жанындағы бұлшықеттер мен дене бұлшықеттері','Аралық ми','Кішкентай бұлшықеттер түкті тікірейтеді. Үлкен бұлшықеттер дірілдеп, денені жылытады.','Терінің кесіндісі']};
let bk='eye',bS=null,bDone={};
function bornCard(done){const c=BORN[bk];$('#bornCard').innerHTML=`<h3>${c[0]}</h3>`+(done?`<dl class="rows"><dt>Дененің жауабы</dt><dd>${c[1]}</dd><dt>Жауап беретін</dt><dd>${c[2]}</dd><dt>Орталығы</dt><dd class="sen">${c[3]}</dd></dl><p>${c[4]}</p>`:`<p>${bDone[bk]?'Тағы бір рет тексеруге болады.':'Дене не істейді? Батырманы басып, лупаға қара.'}</p>`);$('#bornLens').textContent=c[5];const n=Object.keys(bDone).length;$$('#bornChips button').forEach(b=>b.classList.toggle('tried',!!bDone[b.dataset.k]));$('#bornN').textContent=n===4?'4 рефлекстің бәрі тексерілді. Біреуін де саған ешкім үйреткен жоқ.':n?`Тексерілгені: ${n} / 4`:''}
bornCard();const bLock=v=>{$('#bornGo').disabled=v;$$('#bornChips button').forEach(b=>b.disabled=v)};
lazy('#bornStage',()=>{bS=scene('#bornStage','born',(e,k)=>{if(e==='start')bLock(true);if(e==='done'){bDone[bk]=1;bornCard(true);if(RMQ)bLock(false)}if(e==='rest')bLock(false)});if(bS)bS.set(bk)});
$('#bornStage').addEventListener('fail',()=>{bS=null;bLock(false)});
$$('#bornChips button').forEach(b=>b.onclick=()=>{bk=b.dataset.k;$$('#bornChips button').forEach(x=>x.setAttribute('aria-pressed',x===b));bS&&bS.set(bk);bornCard()});
$('#bornGo').onclick=()=>{if(!bS||!isReady('#bornStage')){bDone[bk]=1;bornCard(true);return}bS.fire()};

/* шаг 2: два пути */
const HPART={eye:['Көз','Досының аузына құрт салғанын көріп, көру жүйкесімен белгі жібереді.'],occ:['Көру қыртысы','Қыртыстың шүйде бөлігі. Мұнда көздің белгісі суретке айналады: «Бұл — құрт».'],cx:['Үлкен ми сыңарларының қыртысы','Мұнда тәжірибе сақталады. Қыртыс «құрт» суретін оның қышқыл дәмімен байланыстыруға көмектеседі.'],med:['Сопақша ми','Ми діңінің төменгі бөлігі. Онда <b>сілекей бөлу орталығы</b> жатыр. Ол бездерге бұйрық береді.'],gl:['Сілекей бездері','Осы рефлекстің жұмыс мүшесі. Үш жұп үлкен без құлақтың жанында, жақтың астында және тілдің астында орналасқан.'],tong:['Тіл','Оның рецепторлары дәмді байқайды. Тілден сопақша миға баратын жол туғаннан дайын.']};
const SAL=['жоқтың қасы','аздап','көбірек','көп'];let hS=null,hn=0,hSeen={},hk=null;
function hpCard(k){hk=k;$('#hpCard').innerHTML=`<h3>${HPART[k][0]}</h3><p>${HPART[k][1]}</p>`;}hpCard('gl');
const times=n=>{const a=n%10,b=n%100;return a>1&&a<5&&(b<12||b>14)?'рет':'рет'};
function headUI(s,txt){$('#tried').textContent=hn?`${hn} ${times(hn)}`:'бірде-бір рет емес';if(s!==undefined){$('#salV').textContent=SAL[s];$('#salB').style.width=[4,34,67,100][s]+'%'}if(txt)$('#headTxt').innerHTML=txt}
const HT={mouth:n=>n===1?'Қышқыл дәм сілекейді өзі іске қосты: бұл — <b class="sen">туа біткен рефлекс</b>. Ми құрттың түрін де байқап қалды. Енді құрт жеп отырған досын көрсет.':n<3?'Сілекей бөлінді, мидағы <b class="mot">жаңа байланыс</b> бекіді.':'<b class="mot">Жаңа байланыс</b> нығайды. Енді құрт жеп отырған досын көрсет.',
 see:s=>s===0?'Көз құртты көрді, қыртыс оны таныды. Бірақ әрі қарай жол жоқ: ми құрттың дәмін білмейді. Оған дәмін татқыз.':s<2?'Аздап сілекей бар! Ми құрттың түрін дәмімен байланыстыра бастады. Тағы дәмін татқыз.':'Аузы бос, ал сілекей көбейді. <b class="mot">Үйренген рефлекс</b> іске қосылды: құрттың түрі белгіге айналды. Құрт тілде тұрғанда сілекей бәрібір көбірек бөлінеді.'};
const hLock=v=>['#hMouth','#hSee','#hReset','#hOpen'].forEach(q=>$(q).disabled=v);
function headEnd(d){hn=d.n;if(d.m==='see'&&d.s===0)hSeen.zero=1;if(d.m==='see'&&d.s===2)hSeen.full=1;headUI(d.s,HT[d.m](d.m==='mouth'?d.n:d.s));hLock(false)}headUI(0);
lazy('#headStage',()=>{hS=scene('#headStage','head',(e,k)=>{if(e==='pick')hpCard(k);if(e==='start'){hLock(true);$('#headTxt').textContent=k==='mouth'?'Құрт тілге түсті. Көк белгіні бақыла.':'Досы аузына құрт салып жатыр. Көзден шыққан қызғылт сары белгіні бақыла.';$('#salV').textContent='…'}if(e==='step'&&HPART[k])hpCard(k);if(e==='end')headEnd(k)});if(!hS)return;hS.onopen=v=>{$('#hOpen').textContent=v?'Басты құрастыру':'Басты бөлшектеу'}});
$('#headStage').addEventListener('fail',()=>{hS=null;hLock(false)});
const hGo=m=>{if(!hS||!isReady('#headStage')){if(m==='mouth')hn++;headEnd({m,n:hn,s:m==='mouth'?3:hn===0?0:hn<3?1:2});return}hS._t=1;hS.fire(m)};
$('#hMouth').onclick=()=>hGo('mouth');$('#hSee').onclick=()=>hGo('see');
$('#hReset').onclick=()=>{hn=0;hS&&hS.reset();headUI(0,'Бұл адам құрт жеп көрмеген. Оған құрт жеп отырған досын көрсетсе, не болады?')};
$('#hOpen').onclick=()=>{if(hS){hS._t=1;hS.explode(!hS.open)}};

/* шаг 3: опыт Павлова */
const DACT={light:'Тамақсыз шам',food:'Шамсыз тамақ',both:'Шам, содан кейін тамақ',noise:'Шам және қатты дыбыс'};let dS=null;st.plog=st.plog||[];st.pw=st.pw||{w:0,wm:0};st.pg=st.pg||{};
const GOAL=[['a','Үйретуге дейінгі шам'],['b','Үйреткеннен кейінгі шам'],['c','Тамақсыз сөну'],['d','Қатты дыбыс кедергі жасайды']];
const drops=n=>{const a=n%10,b=n%100;return n+' '+(a===1&&b!==11?'тамшы':a>1&&a<5&&(b<12||b>14)?'тамшы':'тамшы')};
function dogUI(){const w=st.pw.w;$('#dLink').style.width=Math.max(3,w*100)+'%';$('#dLinkV').textContent=w<.04?'жоқ':w<.5?'әлсіз':w<.8?'орташа':'берік';
 $('#dogRows').innerHTML=st.plog.length?st.plog.map(r=>`<tr><td data-l="Тәжірибе">${r[0]}</td><td data-l="Не істедік">${DACT[r[1]]}</td><td data-l="Сілекей">${drops(r[2])}</td></tr>`).join(''):'<tr><td colspan="3" class="empty">Мұнда тәжірибелеріңнің нәтижесі шығады.</td></tr>';
 const g=st.pg,n=Object.keys(g).length;$('#dogN').innerHTML=n===4?'<b>4 жаңалықтың бәрі ашылды!</b> Қорытынды төменде.':`<b>Ашылған жаңалық: ${n+1} / 4.</b> `+(!g.a?'Тек шамды жақ: сілекей бөліне ме?':!g.b?(w>.75?'Байланыс берік. Шамды тамақсыз жақ!':'Итті үйрет: «шам, содан кейін тамақ» дегенді қайтала.'):!g.c?'Шамды тамақсыз қайта-қайта жақ. Не болады?':w>.4?'Шамды жағып, қатты шапалақ ұр.':'Итті қайта үйретіп, содан кейін қатты шапалақ ұр.')}
const DT={food:()=>'Тілдегі тамақ сілекейді өзі іске қосады. Бұл — <b class="sen">туа біткен рефлекс</b>, оны үйренудің керегі жоқ.',both:d=>d.w>.9?'Байланыс берік. Шамды тамақсыз жағып көр.':'Шам жанды да, бірден тамақ келді. Тамақ белгіні <b>бекітті</b>: <b class="mot">байланыс</b> нығайды.',
 light:d=>d.w0<.04?(d.wm>.3?'Рефлекс сөнді: шам қайтадан ештеңе уәде етпейді. Шаммен бірге тамақ берсең, ол алғашқыдан тезірек қайтып келеді.':'Сілекей жоқ. Ит үшін шам әзірге жай ғана шам.'):d.w0>.75?'Тамақ жоқ, ал сілекей тамып тұр! Шам белгіге айналды. Бұл — <b class="mot">шартты рефлекс</b>.':d.wm>d.w0+.1?'Сілекей азайды. Шам жанады, ал тамақ жоқ, <b class="mot">байланыс</b> әлсірейді. Бұл — рефлекстің сөнуі.':'Бірнеше тамшы шықты: <b class="mot">байланыс</b> пайда болып жатыр.',
 noise:d=>d.w0<=.4?'Байланыс әлі әлсіз, салыстыратын ештеңе жоқ. Алдымен итті үйрет, содан кейін шапалақ ұр.':'Қатты дыбыс итті алаңдатты, сілекей жоқтың қасы. Бұл — тежелу: жаңа күшті тітіркендіргіш рефлексті бөліп жіберді.'};
const dLock=v=>$$('#dogBtns button,#dogReset').forEach(b=>b.disabled=v);
function dogEnd(d){const g=st.pg;if(d.m==='light'&&d.w0<.04&&d.wm<.04)g.a=1;if(d.m==='light'&&d.w0>.75)g.b=1;if(d.m==='light'&&d.wm>.75&&d.w0<d.wm-.3)g.c=1;if(d.m==='noise'&&d.w0>.4)g.d=1;st.pw={w:d.w,wm:d.wm};st.pn=(st.pn||0)+1;st.plog.push([st.pn,d.m,d.d]);if(st.plog.length>5)st.plog.splice(1,1);save();$('#dogDrops').textContent=drops(d.d);$('#dogTxt').innerHTML=DT[d.m](d);dogUI();dLock(false)}
dogUI();
lazy('#dogStage',()=>{dS=scene('#dogStage','dog',(e,k)=>{if(e==='start'){dLock(true);$('#dogDrops').textContent='0 тамшы';$('#dogTxt').textContent='Пробиркаға қарап, тамшыларды сана.'}if(e==='drop')$('#dogDrops').textContent=drops(k);if(e==='end')dogEnd(k)});if(dS)dS.load(st.pw)});
$('#dogStage').addEventListener('fail',()=>{dS=null;dLock(false)});
/* запасной расчёт без 3D: те же правила, что в модели */
function dogCalc(m){let{w,wm}=st.pw;const w0=w;let d=m==='food'||m==='both'?12:Math.round(10*w);if(m==='noise')d=Math.round(d*.2);if(m==='both'){w+=(1-w)*(wm>.5&&w<wm-.1?.75:.45);if(w>.93)w=1;wm=Math.max(wm,w)}if(m==='light'&&w>0){w*=.62;if(w<.08)w=0}return{m,d,w,w0,wm}}
$$('#dogBtns button').forEach(b=>b.onclick=()=>{const m=b.dataset.m;if(!dS||!isReady('#dogStage')){dogEnd(dogCalc(m));return}dS.fire(m)});
$('#dogReset').onclick=()=>{st.pw={w:0,wm:0};st.plog=[];st.pn=0;save();dS&&dS.reset();$('#dogDrops').textContent='0 тамшы';$('#dogTxt').textContent='Жаңа ит шамды әлі көрген жоқ. Ашқан жаңалықтарыңды сақтап қойдық.';dogUI()};

/* шаг 4: инстинкт */
const BT={build:['Ара тостағанды жаңа ғана бастады','Бос тостағанды тес. Сен қалай ойлайсың, ара жөндей ме?'],honey:['Ара бал тасып жүр','Тостаған дайын, ішінде бал мен тозаң бар. Оны тесіп көр. Ара енді жөндей ме?']};
const BR={build:['Жөндеді!','Ара қазір түбін жасап жатыр. Тесік дәл осы қадамға тура келіп, ол оны балшықпен бітеді.'],honey:['Жөндеген жоқ','Бал ағып жатты, ал ара жаңасын таси берді. Содан кейін жұмыртқа салып, тесік ұяшықты жауып тастады. 2–3 күннен кейін балдың бәрі ағып кетті.']};
const BP={later:'Екі-үш күн өтті…',hole:'Тесік дайын. Ара қайтып келді…',see:'Ара балшық түйірін әкелді.',carry:'Бал ағып жатыр, ал ара жаңа үлесін әкеле жатыр.',egg:'Ара жұмыртқа салып жатыр.',seal:'Ара ұяшықты балшықпен жауып жатыр.'};
let beS=null,bm='build',bSeen={};function beeCard(done){const a=done?BR[bm]:BT[bm];$('#beeCard').innerHTML=`<h3>${a[0]}</h3><p>${a[1]}</p>`;const n=Object.keys(bSeen).length;if(n===2)$('#beeChain').hidden=false;$('#beeN').textContent=n===2?'Тесік бірдей, ал жауабы әртүрлі. Неге?':n?'Енді екінші сәтті тексер.':''}
beeCard();const beLock=v=>{$('#beeGo').disabled=v;$$('#beeSeg button').forEach(b=>b.disabled=v)};
lazy('#beeStage',()=>{beS=scene('#beeStage','bee',(e,k)=>{if(e==='start')beLock(true);if(e==='step')$('#beeCard').innerHTML=`<h3>Араға қара</h3><p>${BP[k]}</p>`;if(e==='end'){bSeen[bm]=1;beeCard(true);beLock(false)}});if(beS)beS.set(bm)});
$('#beeStage').addEventListener('fail',()=>{beS=null;beLock(false)});
seg($('#beeSeg'),m=>{bm=m;beS&&beS.set(m);beeCard()});
$('#beeGo').onclick=()=>{if(!beS||!isReady('#beeStage')){bSeen[bm]=1;beeCard(true);return}beS.fire()};

renderPred();renderChecks();renderOrd();renderSort();renderProgress();practiceDone();
}
