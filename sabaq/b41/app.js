(function(){
const K='aide41v1:';
const store={get(k,d){try{const v=localStorage.getItem(K+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(K+k,JSON.stringify(v))}catch(e){}}};
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const S={pred:store.get('pred',null),checks:store.get('checks',{}),prac:store.get('prac',{}),stuck:store.get('stuck',[]),can:store.get('can',{})};
const save=()=>{['pred','checks','prac','stuck','can'].forEach(k=>store.set(k,S[k]))};
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

/* наклейки */
const STK=[
 {n:'Қосаяқ',img:'img/t_func.jpg',r:-6,need:'1-қадамнан өт',got:()=>!!S.checks[1]},
 {n:'Нейрон',img:'img/t_neuron.jpg',r:5,need:'2-қадамнан өт',got:()=>!!S.checks[2]},
 {n:'Импульс',img:'img/t_axon.jpg',r:-3,need:'3-қадамнан өт',got:()=>!!S.checks[3]},
 {n:'Жүйке',img:'img/t_nerve.jpg',r:6,need:'4-қадамнан өт',got:()=>!!S.checks[4]},
 {n:'Практика шебері',img:'img/t_prac.jpg',r:-5,need:'5-қадамнан өт',got:()=>pracDone()},
 {n:'Жүйке жасушасының білгірі',img:'img/cover_t.jpg',r:4,need:'Сабақты толық аяқта',got:()=>doneCount()===5}];
function pracDone(){return !!(S.prac.sort&&S.prac.org&&S.prac.case)}
function stopDone(i){return i<=4?!!S.checks[i]:pracDone()}
function doneCount(){let n=0;for(let i=1;i<=5;i++)if(stopDone(i))n++;return n}

/* прогноз */
const PRED=['Бір ұзын жасушаның аксонымен','Мыңдаған кішкентай жасушаның тізбегімен','Қанмен бірге тамырлар арқылы','Аяқ сүйектерімен'];
function renderPred(){const box=$('#predOpts');box.innerHTML='';
  PRED.forEach((t,i)=>{const b=document.createElement('button');b.className='opt'+(S.pred===i?' pick':'');b.textContent=t;b.setAttribute('aria-pressed',S.pred===i);b.onclick=()=>{S.pred=i;save();renderPred();renderRefl()};box.appendChild(b)});
  $('#predFb').hidden=S.pred===null}

/* карта */
const STOPS=[
 {t:'Жүйке жүйесі не үшін керек',img:'img/st_func.jpg',th:'img/t_func.jpg',x:38.5,y:43,side:'left',txt:'Жүйке жүйесі көрінген 3D-қосаяқ. Белгілер оны сыртқы дүниемен қалай байланыстыратынын, жүрегі мен аяқтарын қалай басқаратынын көр.'},
 {t:'Нейронның құрылысы',img:'img/st_neuron.jpg',th:'img/t_neuron.jpg',x:68.1,y:28.8,side:'left',txt:'3D-нейронды бөлшекте: дендриттер, ядросы бар дене, аксон, миелин қабығы және ұштары.'},
 {t:'Белгі қалай жүгіреді',img:'img/st_axon.jpg',th:'img/t_axon.jpg',x:74.1,y:33.7,side:'right',txt:'Импульстер жарысын өткіз: миелин қабығы бар және қабығы жоқ аксонмен. Жылдамдығын салыстыр.'},
 {t:'Жүйке — кабель',img:'img/st_nerve.jpg',th:'img/t_nerve.jpg',x:51.7,y:58.2,side:'right',txt:'Жүйкенің кесіндісі: қабығы, шоқтары және мыңдаған талшығы. Сезгіш және қозғалтқыш талшықтарды қос.'},
 {t:'Практика',img:'img/st_prac.jpg',th:'img/t_prac.jpg',x:33,y:80,side:'right',txt:'Үш тапсырма: білу, қолдану және өз сөзіңмен түсіндіру.'}];
let sel=0;
function status(i){if(stopDone(i+1))return 'done';const firstOpen=STOPS.findIndex((s,j)=>!stopDone(j+1));return i===firstOpen?'now':'lock'}
const PH=matchMedia('(max-width:700px)');const XY=s=>PH.matches&&s.mx!=null?[s.mx,s.my]:[s.x,s.y];
PH.addEventListener&&PH.addEventListener('change',()=>renderMap());
function renderMap(){
  const strip=$('#strip');strip.querySelectorAll('.th').forEach(e=>e.remove());
  const plant=$('#plant');plant.querySelectorAll('.hs').forEach(e=>e.remove());
  {let svg=plant.querySelector('svg.route');if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','route');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');plant.appendChild(svg)}
    svg.innerHTML='<polyline points="'+STOPS.map(s=>XY(s).join(',')).join(' ')+'" fill="none" stroke="#14201A" stroke-width="2.5" stroke-dasharray="7 6" vector-effect="non-scaling-stroke" stroke-linecap="round" opacity=".55"/>'}
  STOPS.forEach((s,i)=>{const st=status(i);
    const b=document.createElement('button');b.className='th '+st+(sel===i?' sel':'');b.setAttribute('aria-label',(i+1)+'. '+s.t);
    b.innerHTML='<img src="'+(s.th||s.img)+'" alt=""><em>'+(st==='done'?'✓':(i+1))+'</em>';b.onclick=()=>{sel=i;renderMap()};strip.appendChild(b);
    const h=document.createElement('button');h.className='hs '+st+(sel===i?' sel':'')+(s.side==='left'?' left':'');{const q=XY(s);h.style.left=q[0]+'%';h.style.top=q[1]+'%'}
    h.setAttribute('aria-label',(i+1)+'. '+s.t);h.innerHTML='<span class="d">'+(st==='done'?'✓':(i+1))+'</span><span class="l">'+s.t+'</span>';h.onclick=()=>{sel=i;renderMap()};plant.appendChild(h)});
  const n=doneCount();
  $('#stripFill').style.width='calc((100% - 56px) * '+(Math.min(n,4)/4)+')';
  $('#mapProg').textContent='Өтті: '+n+' / 5';
  const s=STOPS[sel],st=status(sel);
  $('#scImg').src=s.img;$('#scImg').alt=s.t;
  const bd=$('#scBadge');bd.className='badge '+st;bd.textContent={done:'Өтті:',now:'Сен осындасың',lock:'Алда'}[st];
  $('#scTitle').textContent=(sel+1)+'. '+s.t;$('#scText').textContent=s.txt;
  $('#scRew').src=STK[sel].img;$('#scRewName').textContent=STK[sel].n;
  $('#scGo').href='#s'+(sel+1);$('#scGo').textContent=(st==='done'?'Қайталау: қадам ':'Ашу: қадам ')+(sel+1)}

/* ---------- маленький 3D-движок для живых сцен ---------- */
function stage3D(st,cv,opt){
  const T=window.THREE;if(!T||!window.ANAT||!window.MOVE){st.classList.add('nogl');return null}
  let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){st.classList.add('nogl');return null}
  if(!R.getContext()){st.classList.add('nogl');return null}
  R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.outputEncoding=T.sRGBEncoding;R.localClippingEnabled=true;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
  const A=window.ANAT;const sc=new T.Scene(),cam=new T.PerspectiveCamera(opt.fov||30,1,.1,4000);
  sc.add(new T.HemisphereLight(0xffffff,A.lin('#9a8f8c'),.55));const k=new T.DirectionalLight(0xfff2e2,.95);k.position.set(40,80,70);sc.add(k);
  const r=new T.DirectionalLight(0xdfeeff,.45);r.position.set(-50,40,-50);sc.add(r);const f=new T.DirectionalLight(0xffffff,.25);f.position.set(-40,10,60);sc.add(f);
  const G=new T.Group();sc.add(G);
  const E={R,sc,cam,G,W:1,H:1,visible:false,built:false,drag:false,running:false,update:null,labels:[],t0:0,idle:!RM};
  E.size=()=>{E.W=st.clientWidth;E.H=st.clientHeight;R.setSize(E.W,E.H,false);cam.aspect=E.W/E.H;cam.updateProjectionMatrix();if(opt.onSize)opt.onSize(E)};
  window.addEventListener('resize',()=>{E.size();E.kick()});
  const v=new T.Vector3();
  E.frame=now=>{if(!(now>0))now=performance.now();let dt=Math.min(.05,(now-E.t0)/1000);if(!(dt>=0))dt=0;E.t0=now;let more=false;
    if(E.update)more=E.update(dt)||false;
    try{R.render(sc,cam)}catch(err){E.rErr=(E.rErr||0)+1;if(E.rErr<4)console.warn('render',st.id,err&&err.message);more=true}if(!E.ready){E.ready=1;st.classList.add('ready')}
    E.labels.forEach(l=>{if(!l.get)return;const p=l.get();if(!p){l.el.style.opacity=0;return}v.copy(p).project(cam);const x=(v.x+1)/2*E.W,y=(1-v.y)/2*E.H;
      l.el.style.setProperty('--x',x+'px');l.el.style.setProperty('--y',y+'px');l.el.style.setProperty('--mx',x+'px');l.el.style.setProperty('--my',y+'px');
      const show=(l.show?l.show():true)&&v.z<1;l.el.style.opacity=show?1:0;l.el.style.visibility=show?'visible':'hidden';{if(!(l.bw>60))l.bw=(l.el.querySelector('b')||l.el).offsetWidth+34;const bw=l.bw;let lf=l.side?l.side(x):x>E.W*.6;if(lf&&x<bw+6)lf=false;else if(!lf&&x>E.W-bw-6)lf=true;l.el.classList.toggle('l',lf)}if(l.btn)l.btn.tabIndex=show?0:-1});
    {const vis=[];const ord=E.labels.slice();if(E.prio){const p=E.prio();if(p!=null&&ord[p])ord.unshift(ord.splice(p,1)[0])}ord.forEach(l=>{if(l.el.style.visibility==='hidden')return;const x=parseFloat(l.el.style.getPropertyValue('--x')),y=parseFloat(l.el.style.getPropertyValue('--y'));const lf=l.el.classList.contains('l');const r=lf?[x-l.bw,x]:[x,x+l.bw];
      const hit=rr=>vis.some(q=>Math.abs(q.y-y)<34&&q.r[0]<rr[1]&&rr[0]<q.r[1]);let rr=r;
      if(x<0||x>E.W||y<0||y>E.H){l.el.style.opacity=0;l.el.style.visibility='hidden';return}
      if(hit(rr)){const r2=lf?[x,x+l.bw]:[x-l.bw,x];if(!hit(r2)&&r2[0]>4&&r2[1]<E.W-4){l.el.classList.toggle('l',!lf);rr=r2}else{l.el.style.opacity=0;l.el.style.visibility='hidden';if(l.btn)l.btn.tabIndex=-1;return}}vis.push({y,r:rr})})}
    if(E.visible&&(more||E.drag))requestAnimationFrame(E.frame);else E.running=false};
  E.kick=()=>{if(!E.running&&E.built){E.running=true;E.t0=performance.now();requestAnimationFrame(E.frame)}};
  E.label=(box,text,get,o)=>{o=o||{};const d=document.createElement('span');d.className='cl lab'+(o.cls?' '+o.cls:'');d.innerHTML='<i></i>';let b;
    if(o.click){b=document.createElement('button');b.textContent=text;b.onclick=e=>{e.stopPropagation();o.click()};const w=document.createElement('b');w.appendChild(b);d.appendChild(w)}else{const w=document.createElement('b');w.textContent=text;d.appendChild(w)}
    box.appendChild(d);const L={el:d,get,show:o.show,side:o.side,btn:b};E.labels.push(L);return L};
  let lx=0,ly=0,moved=0;
  cv.addEventListener('pointerdown',e=>{E.drag=true;lx=e.clientX;ly=e.clientY;moved=0;E.idle=false;try{cv.setPointerCapture(e.pointerId)}catch(_){}E.kick()});
  cv.addEventListener('pointermove',e=>{if(!E.drag)return;const dx=e.clientX-lx;lx=e.clientX;moved+=Math.abs(dx);const lim=opt.lim||9;G.rotation.y=Math.max(-lim,Math.min(lim,G.rotation.y+dx*.01))});
  cv.addEventListener('pointerup',e=>{E.drag=false;if(moved<6&&opt.onClick){const rc=cv.getBoundingClientRect();opt.onClick((e.clientX-rc.left)/rc.width*2-1,-((e.clientY-rc.top)/rc.height)*2+1)}E.kick()});
  const doBuild=()=>{if(E.built)return;opt.build(E);E.built=true;E.size();E.kick();if(opt.loading)opt.loading.hidden=true};
  if('IntersectionObserver' in window){new IntersectionObserver(es=>{E.visible=es[0].isIntersecting;if(E.visible){if(!E.built){if(opt.loading)opt.loading.hidden=false;setTimeout(doBuild,40)}else E.kick();if(opt.onSee)opt.onSee(E,es[0].intersectionRatio)}},{threshold:[0,.35,.6]}).observe(st)}else{E.visible=true;setTimeout(doBuild,40)}
  E.size();return E}
/* подсветка выбранной части: ярче в том же оттенке */
window.hiLite=(m,on)=>{if(!m.emissive)return;if(!on){m.emissive.setHex(0);return}if(m.vertexColors)m.emissive.setRGB(.16,.16,.14);else m.emissive.copy(m.color).multiplyScalar(.4)};


const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const RESP={0:'—'};
/* ---------- шаг 1: функции нервной системы (тушканчик) ---------- */
let jb3=null,jbT=-1,jbMode='see';
const JBT={idle:{n:'Қосаяқ тыныш тұр',bg:'#4D5E55',t:'Жүйке жүйесі үнемі жұмыс істейді: айналада не болып жатқанын қадағалап, мүшелерді басқарады.',fn:'—',path:'—'},
 s1:{n:'Түлкіні көрді',bg:'#0B6E6E',t:'Көзі түлкіні байқады. Белгі жүйкемен миға жүгіреді. Осылай жүйке жүйесі қосаяқты қоршаған ортамен байланыстырады.',fn:'ортамен байланыс',path:'көз → ми'},
 h1:{n:'Жүрекке бұйрық',bg:'#55309F',t:'Ми жұлын және жүйке арқылы жүрекке белгі жібереді.',fn:'мүшелер жұмысы',path:'ми → жұлын → жүрек'},
 h2:{n:'Жүрегі жиіледі',bg:'#14201A',t:'Жүрегі жиі соға бастады. Осылай жүйке жүйесі мүшелердің жұмысын басқарады.',fn:'мүшелер жұмысы',path:'ми → жұлын → жүрек'},
 j1:{n:'Аяқтарға бұйрық',bg:'#55309F',t:'Ми жұлын арқылы екі артқы аяққа бірден бұйрық жіберді.',fn:'үйлесім',path:'ми → жұлын → аяқтар'},
 j2:{n:'Секірді!',bg:'#14201A',t:'Екі аяғы бір мезгілде серпілді, ал құйрығы тепе-теңдік сақтауға көмектесті. Осылай жүйке жүйесі дене бөліктерінің жұмысын үйлестіреді.',fn:'үйлесім',path:'ми → жұлын → аяқтар'}};
function jbText(k){const d=JBT[k];$('#jbState').textContent=d.n;$('#jbState').style.background=d.bg;$('#jbTxt').textContent=d.t;$('#jbFn').textContent=d.fn;$('#jbPath').textContent=d.path}
function build3DJb(){const st=$('#jbStage'),cv=$('#jbC');const N=window.NERVE;let W=null;
  const E=stage3D(st,cv,{fov:30,lim:1.2,loading:$('#jbLoad'),
    build(E){const T=THREE;const j=N.jerboaNS();j.mus.visible=false;const bx=new T.Box3().setFromObject(j.group);const ctr=bx.getCenter(new T.Vector3());j.group.position.copy(ctr).multiplyScalar(-1);E.G.add(j.group);E.G.rotation.y=-.5;E.G.updateMatrixWorld(true);const wb=new T.Box3().setFromObject(E.G);E.sz=wb.getSize(new T.Vector3());const wc=wb.getCenter(new T.Vector3());E.G.position.sub(wc);E.G.position.x+=E.sz.x*.04;
      const p=N.pulse(E.G,6),p2=N.pulse(E.G,6);j.group.updateMatrix();const crv=pts=>new T.CatmullRomCurve3(pts.map(v=>v.clone().applyMatrix4(j.group.matrix)));
      W={j,p,p2,ph:'',x0:j.group.position.x,y0:j.group.position.y,c:{eye:crv(j.paths.eye),heart:crv(j.paths.heart),down:crv(j.paths.down),m1:crv(j.paths.motor),m2:crv(j.paths.motor.map(v=>new T.Vector3(v.x,v.y,-v.z)))},hb:0};
      const lb=$('#jbLabels');const LL=v=>()=>j.group.localToWorld(v.clone());
      E.label(lb,'ми',LL(j.lab.brainE),{side:()=>true,cls:'nvl'});
      E.label(lb,'жүрек',LL(j.lab.heart),{side:()=>false});
      E.label(lb,'көз',LL(j.lab.eye),{side:()=>false,show:()=>E.W>480||jbMode==='see'});
      E.label(lb,'жұлын',LL(j.lab.cord),{side:()=>true,cls:'nvl'});
      E.label(lb,'жүректің жүйкесі',LL(new T.Vector3(29.5,8,3)),{side:()=>false,cls:'nvl',show:()=>E.W>480&&jbT<0})},
    onSize(E){const tn=Math.tan(15*Math.PI/180);const s=E.sz||new THREE.Vector3(200,120,40);const d=Math.max(s.x*.56/(tn*E.cam.aspect),s.y*.6/tn)+s.z*.5;E.cam.position.set(0,d*.06,d);E.cam.lookAt(0,0,0)}});
  if(!E)return null;
  const seg=(c,t)=>c.getPoint(Math.max(0,Math.min(1,t)));
  E.update=dt=>{if(!W)return false;const H=W.j.heart;const hs0=1.55;const lit=(m,on)=>m.emissive.copy(on?new THREE.Color('#2EE6D6'):new THREE.Color('#4A21B0')).multiplyScalar(on?.6:1);
    if(jbT<0){W.p.visible=W.p2.visible=false;H.scale.setScalar(hs0);return E.drag}
    if(!RM)jbT+=dt;lit(W.j.eyeNM,jbMode==='see'&&jbT>.3);lit(W.j.hrtNM,jbMode==='heart'&&jbT>.6);const t=jbT;let ph;W.p.visible=true;W.p2.visible=false;
    if(jbMode==='see'){if(t<1.2){ph='s1';W.p.position.copy(seg(W.c.eye,t/1.2))}else{ph='s1';W.p.visible=false}}
    else if(jbMode==='heart'){if(t<1.3){ph='h1';W.p.position.copy(seg(W.c.heart,t/1.3))}else{ph='h2';W.p.visible=false}
      const rate=t<1.3?1.2:2.6;W.hb+=(RM?0:dt)*rate;const b=Math.max(0,Math.sin(W.hb*Math.PI*2));H.scale.setScalar(hs0*(1+.22*b*b))}
    else{if(t<1.4){ph='j1';W.p.position.copy(seg(W.c.down,t/1.4))}else if(t<2.4){ph='j2';W.p.position.copy(seg(W.c.m1,t-1.4));W.p2.visible=true;W.p2.position.copy(seg(W.c.m2,t-1.4))}else{ph='j2';W.p.visible=false}
      const hop=t>2.2&&t<3.4?Math.sin((t-2.2)/1.2*Math.PI):0;W.j.group.position.y=W.y0+hop*22;W.j.group.position.x=W.x0-hop*10;W.j.group.rotation.z=hop*.12}
    if(ph!==W.ph){W.ph=ph;jbText(ph)}
    if(t>(jbMode==='heart'?7:5)){W.p.visible=W.p2.visible=false;W.j.group.position.y=W.y0;W.j.group.position.x=W.x0;W.j.group.rotation.z=0;H.scale.setScalar(hs0);return false}
    return !RM};
  return E}

/* ---------- шаг 2: нейрон в разборе ---------- */
const L=[
 {k:'dend',n:'Дендриттер',c:'#B48BF5',off:[-9,6,0],txt:'Қысқа тармақталған өсінділер. Нейронда олар көбіне көп болады. Дендриттер басқа жасушалардан белгі қабылдап, нейрон денесіне жеткізеді.'},
 {k:'soma',n:'Жасуша денесі',c:'#A77BF2',off:[0,0,0],txt:'Нейронның денесі: ішінде цитоплазма мен ядро бар. Дендриттерден келген белгілер осы жерге жиналады. Аксон осы жерден басталады.'},
 {k:'nucleus',n:'Ядро',c:'#4B2499',off:[0,10,12],txt:'Ядро нейрон денесінде жатып, жасушаның тіршілігін басқарады. Ұзын өсінділерде ядро болмайды.'},
 {k:'axon',n:'Аксон',c:'#9466F5',off:[4,-8,0],txt:'Ұзын өсінді. Нейронда ол біреу ғана. Белгі аксонмен жасуша денесінен басқа жасушаларға кетеді: жүйке, бұлшықет, без жасушаларына.'},
 {k:'myelin',n:'Миелин қабығы',c:'#F2E7D3',off:[4,8,0],txt:'Аксонды қаптаған ақ, май тәрізді қабық. Оны аксонға оралған көмекші жасушалар түзеді. Қабықтың бөліктері арасында ашық жерлер — үзілістер бар. Қабық белгіні жылдамдатады.'},
 {k:'term',n:'Жүйке ұштары',c:'#C59BFF',off:[12,0,0],txt:'Аксонның ұшы тармақталады. Тармақтардың жуандаған ұштары басқа жасушаға тиіп тұрады. Бұл жанасқан жерді синапс деп атайды: белгі осы жерде әрі қарай беріледі.'}];
let xOpen=RM,xSel=1,x3=null;
function buildX(){const chips=$('#xChips');
  L.forEach((l,i)=>{const b=document.createElement('button');b.className='chip';b.dataset.i=i;b.textContent=l.n;b.onclick=()=>{xSel=i;xOpen=true;renderX()};chips.appendChild(b)});
  $('#xBtn').onclick=()=>{xOpen=!xOpen;renderX()};x3=build3DX()}
function renderX(){
  $$('#xChips .chip').forEach(c=>{const i=+c.dataset.i,on=xOpen&&xSel===i;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on);c.style.background=on?'#14201A':'#fff';c.style.borderColor=on?'#14201A':'';c.style.color=on?'#fff':'';c.style.boxShadow=on?'inset 0 -5px 0 '+L[i].c:''});
  $('#xBtn').textContent=xOpen?'Нейронды құрастыру':'Нейронды бөлшектеу';
  if(xOpen){$('#xName').textContent=L[xSel].n;$('#xText').textContent=L[xSel].txt}
  else{$('#xName').textContent='Тұтас нейрон';$('#xText').textContent='Ядросы бар дене, айналасында тармақталған дендриттер, оңға қарай ақ қабықтағы ұзын аксон кетеді. «Нейронды бөлшектеу» батырмасын бас немесе бөлігін таңда.'}
  if(x3)x3.kick()}
function build3DX(){const st=$('#stage3d'),cv=$('#c3d');let parts=null;const A=window.ANAT,NU=window.NEU;
  const E=stage3D(st,cv,{fov:30,lim:1.1,loading:$('#xLoad'),
    build(E){const T=A.T;const o=NU.neuron({L:70,seed:7,th:1.25});{const bb=new T.Box3().setFromObject(o.group);o.group.position.copy(bb.getCenter(new T.Vector3())).multiplyScalar(-1)}E.G.add(o.group);E.G.rotation.set(.12,-.3,0);
      parts=L.map((l,i)=>{const ob=o.parts[l.k];ob.userData.base=ob.position.clone();ob.userData.cur=ob.position.clone();ob.traverse(q=>{if(q.isMesh){q.userData.part=i;q.material=q.material.clone();q.material.userData.op0=q.material.opacity;q.material.userData.tr0=q.material.transparent}});return [ob]});
      const lab=o.group.userData.lab;const lb=$('#labels3d');
      L.forEach((l,i)=>{const ob=parts[i][0];const p=lab[l.k].clone();E.label(lb,l.n,()=>ob.localToWorld(p.clone()),{click:()=>{xSel=i;xOpen=true;renderX()},show:()=>xOpen&&(E.W>=480||xSel===i),side:()=>({dend:true,soma:true,nucleus:false,axon:false,myelin:false,term:true})[l.k]})});
      E.ray=new T.Raycaster()},
    onClick(x,y){if(!parts)return;E.ray.setFromCamera({x,y},E.cam);const h=E.ray.intersectObjects([].concat(...parts),true).find(h=>h.object.visible&&h.object.userData.part!=null);if(h){xSel=h.object.userData.part;xOpen=true;renderX()}},
    onSee(E,r){if(!E.opened&&r>.35){E.opened=true;setTimeout(()=>{xOpen=true;renderX()},450)}}});
  if(!E)return null;E.prio=()=>xOpen?xSel:null;
  let dCur=200;
  E.update=dt=>{if(!parts)return false;const T=A.T;const k=RM?1:Math.min(1,dt*6);let moving=false;
    const tn=Math.tan(15*Math.PI/180);const fw=xOpen?[64,32]:[57,28];const dGoal=Math.max(fw[0]/(tn*E.cam.aspect),fw[1]/tn)*1.05;dCur+=(dGoal-dCur)*k;if(Math.abs(dGoal-dCur)>.05)moving=true;
    const lx=xOpen?4:0;E.cam.position.set(lx,dCur*.1,dCur);E.cam.lookAt(lx,0,0);
    parts.forEach((objs,i)=>{const o=L[i].off;const sel=xOpen&&xSel===i;
      objs.forEach(m=>{const g=m.userData.base.clone().add(xOpen?new T.Vector3(o[0],o[1],o[2]+(sel?5:0)):new T.Vector3());
        m.userData.cur.lerp(g,k);if(m.userData.cur.distanceTo(g)>.01)moving=true;m.position.copy(m.userData.cur);
        const dim=xOpen&&!sel;if(m.userData.on!==sel||m.userData.dim!==dim){m.userData.on=sel;m.userData.dim=dim;m.traverse(q=>{if(q.isMesh){window.hiLite(q.material,sel);const op0=q.material.userData.op0!=null?q.material.userData.op0:1;q.material.transparent=dim||q.material.userData.tr0||false;q.material.opacity=dim?.55*op0:op0;q.material.needsUpdate=true}})}})});
    return moving};
  return E}

/* ---------- шаг 3: гонка импульсов ---------- */
let ax3=null,axT=-1;
const AXT={idle:{n:'Старт',bg:'#4D5E55',t:'Ұзындығы бірдей екі талшық. «Жарысты бастау» батырмасын басып, қай импульс бірінші келетінін салыстыр.'},
 run:{n:'Жарыс жүріп жатыр',bg:'#0B6E6E',t:'Үстінде импульс бір үзілістен екіншісіне секіреді. Астында ол әр тым кішкентай бөлікте қайта пайда болып, баяу жылжиды.'},
 half:{n:'Бірінші мәреде',bg:'#14201A',t:'Қабығы бар талшықтағы импульс мәреге жетті. Қабығы жоқ талшықтағысы жолдың аз ғана бөлігін өтті.'},
 done:{n:'Екеуі де жетті',bg:'#14201A',t:'Қабықсыз импульс әлдеқайда кеш келді. Денеде айырма одан да үлкен: ондаған есе, кейде одан да көп.'}};
function axText(k){const d=AXT[k];$('#axState').textContent=d.n;$('#axState').style.background=d.bg;$('#axTxt').textContent=d.t}
function build3DAx(){const st=$('#axStage'),cv=$('#axC');const NU=window.NEU;let W=null;
  const E=stage3D(st,cv,{fov:30,lim:.7,loading:$('#axLoad'),
    build(E){const a1=NU.axonLine({L:84,segN:7}),a2=NU.axonLine({L:84,segN:7});a2.myelin.visible=false;a2.group.children[0].scale.set(.5,1,.5);a1.group.position.y=9;a2.group.position.y=-9;E.G.add(a1.group,a2.group);E.G.rotation.set(.16,-.12,0);
      const fin=new THREE.Mesh(new THREE.BoxGeometry(.5,30,.5),new THREE.MeshBasicMaterial({color:new THREE.Color('#F6C453')}));fin.position.set(42.5,0,0);E.G.add(fin);
      W={a1,a2,ph:''};const lb=$('#axLabels');
      E.label(lb,'миелин қабығы бар',()=>a1.group.localToWorld(V3(-41,0,0)),{side:()=>true,show:()=>E.W>480});
      E.label(lb,'қабығы бар',()=>a1.group.localToWorld(V3(-41,0,0)),{side:()=>true,show:()=>E.W<=480});
      E.label(lb,'қабығы жоқ',()=>a2.group.localToWorld(V3(-41,0,0)),{side:()=>true});
      E.label(lb,'үзіліс',()=>a1.group.localToWorld(V3(a1.nodesX[E.W>480?4:3],.8,0)),{side:()=>true});
      E.label(lb,'мәре',()=>E.G.localToWorld(V3(42.5,-14.5,0)),{side:()=>false})},
    onSize(E){const tn=Math.tan(15*Math.PI/180);const d=Math.max(50/(tn*E.cam.aspect),21/tn)*1.02;E.cam.position.set(0,d*.08,d);E.cam.lookAt(0,0,0)}});
  if(!E)return null;
  E.update=dt=>{if(!W)return false;const {a1,a2}=W;if(axT<0){[a1,a2].forEach(a=>{a.p.visible=false;a.glow.visible=false});return E.drag}
    if(!RM)axT+=dt;const t=axT;const x0=-a1.L/2,x1=a1.L/2;const d1=1.6,d2=9;
    const n=a1.nodesX.length;const k=Math.min(n-1,Math.floor(t/d1*n));a1.p.visible=true;a1.p.position.set(t<d1?a1.nodesX[k]:x1,0,0);a1.glow.visible=t<d1;a1.glow.position.copy(a1.p.position);a1.glow.scale.set(1,.35,1);
    const x=x0+(x1-x0)*Math.min(1,t/d2);a2.p.visible=true;a2.p.position.set(x,0,0);a2.glow.visible=t<d2;a2.glow.position.set(x,0,0);a2.glow.scale.set(.7,1,.7);
    const ph=t<d1?'run':t<d2?'half':'done';if(ph!==W.ph){W.ph=ph;axText(ph)}
    return t<d2+.2&&!RM};
  return E}

/* ---------- шаг 4: нерв ---------- */
let nv3=null,nvT=-1,nvMode='sens';
const NVT={idle:{n:'Жүйке тыныш тұр',bg:'#4D5E55',t:'Жүйке кабельге ұқсайды: ортақ қабықтың ішінде көп жүйке талшығы бар. Көптеген жүйкеде сезгіш талшықтар да, қозғалтқыш талшықтар да болады. Мұндай жүйкелерді аралас жүйке деп атайды.',dir:'—',what:'—'},
 sens:{n:'Сезгіш',bg:'#0B6E6E',t:'Сезгіш талшықтар терідегі және мүшелердегі белгілерді жұлын мен миға жеткізеді.',dir:'жұлынға қарай',what:'нені сезгенін'},
 motor:{n:'Қозғалтқыш',bg:'#0B6E6E',t:'Қозғалтқыш талшықтар мидан бұлшықеттерге бұйрық жеткізеді.',dir:'бұлшықеттерге қарай',what:'бұлшықеттерге бұйрық'}};
function nvText(k){const d=NVT[k];$('#nvState').textContent=d.n;$('#nvState').style.background=d.bg;$('#nvTxt').textContent=d.t;$('#nvDir').textContent=d.dir;$('#nvWhat').textContent=d.what}
function build3DNv(){const st=$('#nvStage'),cv=$('#nvC');const NU=window.NEU;let W=null;
  const E=stage3D(st,cv,{fov:30,lim:1.2,loading:$('#nvLoad'),
    build(E){const T=THREE;const nv=NU.nerve();{const bb=new T.Box3().setFromObject(nv.group);nv.group.position.copy(bb.getCenter(new T.Vector3())).multiplyScalar(-1)}E.G.add(nv.group);E.G.rotation.set(.22,-.78,0);
      const ms={sens:nv.fibers[0].m.material.clone(),motor:nv.fibers[0].m.material.clone()};nv.fibers.forEach(f=>{f.m.material=ms[f.type]});
      const pul=[];for(let i=0;i<8;i++)pul.push(NU.pulse(nv.group,.75));W={nv,ms,pul};
      const lb=$('#nvLabels');const l=nv.group.userData.lab;const LL=v=>()=>nv.group.localToWorld(v.clone());
      E.label(lb,'жүйке қабығы',LL(l.sheath),{side:()=>true});
      E.label(lb,'талшықтар шоғы',LL(l.bundle),{side:()=>false});
      E.label(lb,'жүйке талшығы',LL(l.fiber),{side:()=>false});
      E.label(lb,'қан тамыры',LL(l.vessel),{side:()=>true,show:()=>E.W>480});
      E.label(lb,'жұлынға қарай',LL(l.toCNS),{side:()=>true,cls:'nvl'});
      E.label(lb,'бұлшықеттер мен теріге',LL(l.toPer),{side:()=>false,cls:'nvl'})},
    onSize(E){const tn=Math.tan(15*Math.PI/180);const d=Math.max(36/(tn*E.cam.aspect),20/tn)*1.05;E.cam.position.set(0,d*.1,d);E.cam.lookAt(0,0,0)}});
  if(!E)return null;
  const hot=new THREE.Color('#2EE6D6');
  E.update=dt=>{if(!W)return false;const {nv,ms,pul}=W;
    if(nvT<0){pul.forEach(p=>p.visible=false);ms.sens.emissive.setRGB(0,0,0);ms.motor.emissive.setRGB(0,0,0);ms.sens.color.set('#F2E7D3');ms.motor.color.set('#F2E7D3');return E.drag}
    if(!RM)nvT+=dt;const t=nvT;const act=ms[nvMode],oth=ms[nvMode==='sens'?'motor':'sens'];act.emissive.copy(hot).multiplyScalar(.55);oth.emissive.setRGB(0,0,0);act.color.set('#F2E7D3');oth.color.set('#7E8296');
    const fs=nv.fibers.filter(f=>f.type===nvMode);const x0=-nv.L/2,x1=nv.L/2;
    pul.forEach((p,i)=>{const f=fs[(i*5)%fs.length];const ph=((t*.45+i/pul.length)%1);const x=nvMode==='sens'?x1+3-ph*(x1-x0+3):x0+ph*(x1-x0+3);p.visible=true;p.position.set(x,f.y,f.z)});
    return !RM};
  return E}

/* проверки */
const CHECKS={
 1:{o:['Қоршаған ортамен байланыс','Мүшелердің жұмысын басқару','Дене бөліктерінің үйлесімді жұмысы'],a:1,ok:'Дұрыс! Жүрек — мүше. Жүйке жүйесі оның жұмысын жылдамдатты.',no:'Олай емес. Жүрек — дененің мүшесі. «Жүрегі жиі соғады» батырмасын басып, белгінің қайда жүгіретінін көр.'},
 2:{o:['Дендритпен','Аксонмен','Ядро арқылы'],a:1,ok:'Дұрыс! Аксон белгіні нейрон денесінен басқа жасушаларға апарады. Дендриттер белгіні денесіне әкеледі.',no:'Олай емес. Модельден «Аксон» бөлігін таңдап, белгіні қайда апаратынын оқы.'},
 3:{o:['Импульс бір үзілістен екіншісіне секіреді','Импульс шлангтегі су сияқты қабықтың ішімен ағады','Қабық болмаса, импульс бірден өшіп қалады'],a:0,ok:'Дұрыс! Қабықтың астында импульс пайда болмайды: ол үзілістен үзіліске секіреді.',no:'Олай емес. Қабығы бар талшықпен белгі жіберіп, импульс қай жерде жанатынын көр.'},
 4:{o:['Ортақ қабықтың ішіндегі жүйке талшықтарының шоғы','Бір ұзын жүйке жасушасы','Ішімен қан ағатын түтік'],a:0,ok:'Дұрыс! Жүйкеде мыңдаған талшық бар, олар — әртүрлі нейрондардың өсінділері.',no:'Олай емес. Жүйке моделін айналдырып көр: қабықтың ішінде көп ақ талшық бар.'}};
function renderChecks(){
  $$('.check[data-check]').forEach(card=>{const id=+card.dataset.check,q=CHECKS[id],box=card.querySelector('.opts'),fb=card.querySelector('.fbwrap');box.innerHTML='';
    const ans=S.checks[id]?q.a:store.get('ans'+id,null);
    q.o.forEach((t,i)=>{const b=document.createElement('button');b.className='opt'+(ans===i?(i===q.a?' right':' wrong'):'');b.textContent=t;
      if(S.checks[id])b.disabled=i!==q.a;b.onclick=()=>{if(S.checks[id])return;store.set('ans'+id,i);if(i===q.a){S.checks[id]=true;save()}renderAll()};box.appendChild(b)});
    fb.innerHTML='';
    if(ans!==null){const p=document.createElement('p');p.className='fb '+(ans===q.a?'ok':'no');p.textContent=ans===q.a?q.ok:q.no;p.setAttribute('role','status');fb.appendChild(p)}
    if(S.checks[id]){const e=document.createElement('div');e.className='earn';e.innerHTML='<img src="'+STK[id-1].img+'" alt=""><span>«'+STK[id-1].n+'» жапсырмасы альбомда сені күтіп тұр</span>';fb.appendChild(e)}})}


/* практика: какая работа */
const SORT=[['Қоңырауды естіп, артына бұрылды','s'],['Палаудың иісін сезіп, асүйге барды','s'],['Жүгіргеннен кейін жүрек жиі соғады','r'],['Ұйқыда жүрек сирек соғып, тыныс баяулайды','r'],['Домбырашы ойнап отыр: сол қолы ішекті басады, оң қолы қағады','k'],['Қосаяқ секіреді, ал құйрығы тепе-теңдік сақтайды','k']];
const SOPT=[['s','Ортамен байланыс'],['r','Мүшелер жұмысы'],['k','Үйлесім']];
const SHINT=['Қоңырау даусы қоршаған ортадан келді.','Иіс — қоршаған ортадан келген белгі.','Жүрек — мүше, жүйке жүйесі оны жылдамдатады.','Жүйке жүйесі жүрек пен тыныстың жұмысын өзгертеді.','Екі қол бірге, дәл уақытында қимылдайды.','Аяқтар мен құйрық бірге жұмыс істейді.'];
let sortAns=store.get('sortAns',{});
function renderSort(){const box=$('#sortq');box.innerHTML='';
  SORT.forEach(([t,a],i)=>{const sp=document.createElement('span');sp.className='urow';sp.textContent=t;box.appendChild(sp);const pr=document.createElement('div');pr.className='pair';
    SOPT.forEach(([k,lab])=>{const b=document.createElement('button');b.className=(sortAns[i]===k?(k===a?'on okb':'bad'):'');b.textContent=lab;b.setAttribute('aria-pressed',sortAns[i]===k);b.onclick=()=>{sortAns[i]=k;store.set('sortAns',sortAns);if(SORT.every(([t,a],j)=>sortAns[j]===a)){S.prac.sort=true;save()}renderAll()};pr.appendChild(b)});box.appendChild(pr)});
  const fb=$('#sortFb');fb.innerHTML='';const bad=SORT.map(([t,a],i)=>sortAns[i]&&sortAns[i]!==a?SHINT[i]:null).filter(Boolean);
  if(SORT.every(([t,a],j)=>sortAns[j]===a))fb.innerHTML='<p class="fb ok">Бәрі дұрыс! Жүйке жүйесі бізді ортамен байланыстырады, мүшелерді басқарады және бүкіл дененің жұмысын үйлестіреді.</p>';
  else if(bad.length)fb.innerHTML='<p class="fb no">Қызыл батырма — қате. Көмек: '+bad.join(' ')+'</p>'}

/* практика: что случится */
const ORG=[
 ['Аяқ бұлшықетін басқаратын нейронның аксоны кесілген',['Бұлшықет бұл нейроннан бұйрық алмай қалады','Нейрон тезірек жұмыс істейді','Ештеңе өзгермейді'],0,'Бұйрық бұлшықетке аксонмен барады.'],
 ['Белгі нейронның дендриттеріне келді',['Жасуша денесіне, содан кейін аксонмен жүгіреді','Бірден кері қайтады','Дендриттерде қалып қояды'],0,'Дендриттер белгіні денесіне, ал аксон әрі қарай апарады.'],
 ['Талшықтың миелин қабығы бұзылған',['Импульс баяулайды немесе үзіліп қалады','Импульс тезірек жүгіреді','Талшық жүйкеге айналады'],0,'Қабық импульсті жылдамдатады.'],
 ['Қолға баратын аралас жүйке кесілген',['Қолдың сол жері сезбейді де, қозғалмайды да','Қол тек сезбей қалады','Ештеңе болмайды: жүйке — бір жасуша'],0,'Аралас жүйкеде сезгіш талшықтар да, қозғалтқыш талшықтар да бар.']];
let orgAns=store.get('orgAns',{});
function renderOrg(){const box=$('#orgq');box.innerHTML='';
  ORG.forEach(([t,opts,a],i)=>{const sp=document.createElement('span');sp.textContent=t;box.appendChild(sp);const pr=document.createElement('div');pr.className='pair';
    opts.forEach((lab,k)=>{const b=document.createElement('button');b.className=(orgAns[i]===k?(k===a?'on okb':'bad'):'');b.textContent=lab;b.setAttribute('aria-pressed',orgAns[i]===k);
      b.onclick=()=>{orgAns[i]=k;store.set('orgAns',orgAns);if(ORG.every((q,j)=>orgAns[j]===q[2])){S.prac.org=true;save()}renderAll()};pr.appendChild(b)});box.appendChild(pr)});
  const fb=$('#orgFb');const all=ORG.every((q,j)=>orgAns[j]===q[2]);const bad=ORG.map((q,j)=>orgAns[j]!==undefined&&orgAns[j]!==q[2]?q[3]:null).filter(Boolean);
  fb.innerHTML=all?'<p class="fb ok">Бәрі дұрыс! Аксон, қабық немесе жүйке зақымданса, белгі жетпейді немесе баяу жетеді.</p>':(bad.length?'<p class="fb no">Қызыл батырма — қате. Көмек: '+bad.join(' ')+'</p>':'')}

/* практика: медуза */
const CASE={o:['Дұрыс емес: жүйке — ортақ қабықтың ішіндегі көптеген нейрон өсінділерінің шоғы','Дұрыс: бұл — бір жасушаның екі атауы','Дұрыс, бірақ тек жануарларда'],a:0};
function renderCase(){const box=$('#caseOpts');box.innerHTML='';const ans=store.get('caseAns',null);
  CASE.o.forEach((t,i)=>{const b=document.createElement('button');b.className='opt'+(ans===i?(i===CASE.a?' right':' wrong'):'');b.textContent=t;b.onclick=()=>{store.set('caseAns',i);if(i===CASE.a){S.prac.case=true;save()}renderAll()};box.appendChild(b)});
  const fb=$('#caseFb');fb.innerHTML='';
  if(ans===CASE.a)fb.innerHTML='<p class="fb ok">Дұрыс! Нейрон — бір жасуша. Жүйке — көптеген нейронның өсінділерінен тұратын кабель: онда мыңдаған талшық болуы мүмкін.</p>';
  else if(ans!==null)fb.innerHTML='<p class="fb no">Олай емес. Жүйке моделін есіңе түсір: қабықтың ішінде әртүрлі жасушалардың көп талшығы бар.</p>'}

/* рефлексия */
function renderRefl(){const WHY=[' — дұрыс!','Тізбек те болады: мида белгі жасушадан жасушаға өтеді. Бірақ белден табанға дейін бір ұзын жасушаның аксоны жетеді.','Қан жүйке белгісінен әлдеқайда баяу қозғалады. Бұйрық нейронның аксонымен жүгіреді.','Сүйектер денені ұстап тұрады. Бұйрықты жүйкелер өткізеді.'];
  $('#myPred').textContent=S.pred===null?'Әзірге жауап жоқ. Сабақтың басындағы сұраққа орал.':PRED[S.pred]+(S.pred===0?WHY[0]:'. '+WHY[S.pred]);
  $$('#can input').forEach(i=>{i.checked=!!S.can[i.dataset.can];i.onchange=()=>{S.can[i.dataset.can]=i.checked;save()}})}

/* альбом */
function renderAlbum(){const slots=$('#slots');slots.innerHTML='';const sheet=$('#sheet');sheet.innerHTML='';
  STK.forEach((s,i)=>{const sl=document.createElement('div');sl.className='slot';
    if(S.stuck.includes(i))sl.innerHTML='<div class="stk" style="--r:'+s.r+'deg"><img src="'+s.img+'" alt=""><span>'+s.n+'</span></div>';else sl.textContent=s.n;slots.appendChild(sl);
    const got=s.got(),on=S.stuck.includes(i);const b=document.createElement('button');b.className='peel';b.disabled=!got;
    b.setAttribute('aria-label',on?s.n+': альбомнан алып тастау':(got?s.n+': альбомға жапсыру':s.n+': '+s.need));
    b.innerHTML=on?'<span style="display:block;width:84px;height:84px;border-radius:50%;border:3px dashed #C4D2C9;margin:0 auto"></span><span>Альбомда</span>':'<img src="'+s.img+'" alt="" style="transform:rotate('+s.r+'deg)"><span>'+(got?s.n:s.need)+'</span>';
    b.onclick=()=>{S.stuck=on?S.stuck.filter(x=>x!==i):S.stuck.concat([i]);save();renderAlbum()};sheet.appendChild(b)});
  const earned=STK.filter(s=>s.got()).length;$('#albCount').textContent=S.stuck.length+'/6'+(earned>S.stuck.length?' +'+(earned-S.stuck.length):'');$('.albtn').setAttribute('aria-label','Альбом: жапсырылғаны '+S.stuck.length+' / '+earned+' жиналғаны');
  $('.sheet p').textContent=S.stuck.length===6?'Барлық жапсырма альбомда. Жарайсың!':earned>S.stuck.length?'Жапсыру үшін түрлі түсті жапсырманы бас.':'Сұр жапсырмаларды әлі жинау керек.'}

/* домашнее задание */
function buildHw(){const prev=$('#hwPrev'),msg=$('#hwMsg');
  const saved=store.get('hw',null);if(saved){prev.src=saved;prev.hidden=false;msg.textContent='Фото сақталды. Оны мұғалімге көрсет.'}
  $('#hwFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');const sc=Math.min(1,900/Math.max(im.width,im.height));c.width=im.width*sc;c.height=im.height*sc;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const url=c.toDataURL('image/jpeg',.8);prev.src=url;prev.hidden=false;msg.textContent='Фото сақталды. Оны мұғалімге көрсет.';store.set('hw',url)};im.src=r.result};r.readAsDataURL(f)};
  const ex=$('#explain');ex.value=store.get('explain','');ex.oninput=()=>store.set('explain',ex.value);
  const a=$('#hwA'),res=$('#hwRes');const base=res.textContent;
  const upd=()=>{store.set('hwA',a.value);
    res.textContent=a.value==='1'?'Солай болуы керек! Бармақ ұшында сезгіш жүйке ұштары білектегіден әлдеқайда көп. Сондықтан бармақ жақын тиген екі нүктені ажыратады.':a.value==='2'?'Көзді жұмып, жеңіл тигізіп, қайталап көр. Бармақ ұшында сезгіш ұштар білектегіден көп.':base};
  a.value=store.get('hwA','');a.onchange=upd;upd()}


function renderTop(){const n=doneCount();$('#progTxt').textContent='Өтті: '+n+' / 5';$('#progShort').textContent=n+'/5';$('#progRole').setAttribute('aria-valuenow',n);$('#progBar').style.width=(n/5*100)+'%'}
function renderAll(){const ae=document.activeElement;let fid=null,fi=-1,ftxt=null;if(ae&&ae.tagName==='BUTTON'){const host=ae.closest('[id]');if(host){fid=host.id;fi=Array.from(host.querySelectorAll('button')).indexOf(ae);ftxt=ae.textContent}}
  renderAll0();
  if(fid){const host=document.getElementById(fid);if(host){const bs=Array.from(host.querySelectorAll('button'));const t=bs[fi]&&bs[fi].textContent===ftxt?bs[fi]:bs.find(b=>b.textContent===ftxt);if(t&&document.activeElement!==t)t.focus({preventScroll:true})}}}
function renderAll0(){renderChecks();renderSort();renderOrg();renderCase();renderMap();renderAlbum();renderTop();renderRefl()}

$$('#jbSeg button').forEach(b=>b.onclick=()=>{jbMode=b.dataset.m;jbT=RM?({see:1.3,heart:1.6,jump:2.6})[jbMode]:0;$$('#jbSeg button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});if(jb3)jb3.kick()});
$('#axBtn').onclick=()=>{axT=RM?9.5:0;if(ax3)ax3.kick()};
$$('#nvSeg button').forEach(b=>b.onclick=()=>{nvMode=b.dataset.m;nvT=RM?1:0;nvText(nvMode);$$('#nvSeg button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});if(nv3)nv3.kick()});

/* выноски обложки: в координатах самой картинки с учётом обрезки object-fit:cover */
function placeHook(){const box=document.querySelector('.coverimg');if(!box)return;const img=box.querySelector('img');if(!img||!img.naturalWidth)return;
  const W=box.clientWidth,H=box.clientHeight,iw=img.naturalWidth,ih=img.naturalHeight;const s=Math.max(W/iw,H/ih),ox=(W-iw*s)/2,oy=(H-ih*s)/2;
  const tall=/cover_tall/.test(img.currentSrc||img.src);box.querySelectorAll('.cl.hk').forEach(l=>{const b=l.querySelector('b');if(!l.dataset.full)l.dataset.full=b.textContent;b.textContent=tall&&l.dataset.short?l.dataset.short:l.dataset.full;if(l.dataset.mside){const left=tall?l.dataset.mside==='l':l.dataset.dside==='l';l.classList.toggle('l',left);l.classList.toggle('lm',left)}const [x,y]=(tall?l.dataset.t:l.dataset.w).split(',').map(Number);const px=ox+x/100*iw*s,py=oy+y/100*ih*s;
    l.style.setProperty('--x',px+'px');l.style.setProperty('--y',py+'px');l.style.setProperty('--mx',px+'px');l.style.setProperty('--my',py+'px')});
  const bb=box.getBoundingClientRect();box.querySelectorAll('.cl.hk').forEach(l=>{const r=l.querySelector('b').getBoundingClientRect();if(r.right>bb.right-4){l.classList.add('l','lm')}else if(r.left<bb.left+4){l.classList.remove('l','lm')}})}
{const im=document.querySelector('.coverimg img');if(im){if(im.complete)placeHook();im.addEventListener('load',placeHook)}window.addEventListener('resize',placeHook)}
window.AIDE_SEEK={jb:(t,m)=>{jbMode=m;jbT=t;jb3&&jb3.kick()},ax:t=>{axT=t;ax3&&ax3.kick()},nv:(t,m)=>{nvMode=m;nvT=t;nvText(m);nv3&&nv3.kick()}};
renderPred();jb3=build3DJb();jbText('idle');buildX();renderX();ax3=build3DAx();axText('idle');nv3=build3DNv();nvText('idle');buildHw();
sel=Math.max(0,STOPS.findIndex((s,j)=>!stopDone(j+1)));if(sel<0)sel=0;
renderAll();
})();
