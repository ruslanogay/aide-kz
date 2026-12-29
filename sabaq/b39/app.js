(function(){
const K='aide39v1:';
const store={get(k,d){try{const v=localStorage.getItem(K+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(K+k,JSON.stringify(v))}catch(e){}}};
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const S={pred:store.get('pred',null),checks:store.get('checks',{}),prac:store.get('prac',{}),stuck:store.get('stuck',[]),can:store.get('can',{})};
const save=()=>{['pred','checks','prac','stuck','can'].forEach(k=>store.set(k,S[k]))};
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

/* наклейки */
const STK=[
 {n:'Инфузория',img:'img/t_cells.jpg',r:-6,need:'1-қадамнан өт',got:()=>!!S.checks[1]},
 {n:'Шұбалшаң',img:'img/t_worm.jpg',r:5,need:'2-қадамнан өт',got:()=>!!S.checks[2]},
 {n:'Шегіртке',img:'img/t_locust.jpg',r:-3,need:'3-қадамнан өт',got:()=>!!S.checks[3]},
 {n:'Қосаяқ',img:'img/t_jerboa.jpg',r:6,need:'4-қадамнан өт',got:()=>!!S.checks[4]},
 {n:'Практика шебері',img:'img/t_prac.jpg',r:-5,need:'5-қадамнан өт',got:()=>pracDone()},
 {n:'Қозғалыс білгірі',img:'img/cover_t.jpg',r:4,need:'Сабақты толық аяқта',got:()=>doneCount()===5}];
function pracDone(){return !!(S.prac.sort&&S.prac.org&&S.prac.case)}
function stopDone(i){return i<=4?!!S.checks[i]:pracDone()}
function doneCount(){let n=0;for(let i=1;i<=5;i++)if(stopDone(i))n++;return n}

/* прогноз */
const PRED=['Бұлшықет біздегідей дәл итерген сәтте күрт жиырылады','Бұлшықет тізе тұсындағы «серіппені» алдын ала қысады, ал итеретін — серіппе','Дене ішіндегі ауа оны күрт жоғары лақтырады','Оны қанаттары лақтырады, аяқтары тек көмектеседі'];
function renderPred(){const box=$('#predOpts');box.innerHTML='';
  PRED.forEach((t,i)=>{const b=document.createElement('button');b.className='opt'+(S.pred===i?' pick':'');b.textContent=t;b.setAttribute('aria-pressed',S.pred===i);b.onclick=()=>{S.pred=i;save();renderPred();renderRefl()};box.appendChild(b)});
  $('#predFb').hidden=S.pred===null}

/* карта */
const STOPS=[
 {t:'Бір жасуша қозғалады',img:'img/st_cells.jpg',th:'img/t_cells.jpg',x:31,y:15,side:'right',txt:'Амёбаның, эвгленаның және инфузорияның 3D-модельдері. Жалғыз жасушаның немен қозғалатынын көр.'},
 {t:'Аяғы жоқ шұбалшаң',img:'img/st_worm.jpg',th:'img/t_worm.jpg',x:48,y:70,side:'right',txt:'Тірі шұбалшаң. Оны қағаз бен шыны үстінде жорғалатып, терісінің астына қара: онда бұлшықеттер мен сұйықтық бар.'},
 {t:'Сыртқы қаңқа',img:'img/st_locust.jpg',th:'img/t_locust.jpg',x:51,y:27,side:'left',txt:'3D-шегірткені бөлшекте: басы, кеудесі, құрсағы, қанаттары, аяқтары. Қозғалыс мүшелерінің қай жерге бекігенін тап.'},
 {t:'Ішкі қаңқа',img:'img/st_legs.jpg',th:'img/t_jerboa.jpg',x:63,y:52,side:'right',txt:'Шегіртке мен қосаяқ аяғының кесіндісі. Бұлшықетті жиырып, шегірткені секірт те, қаңқасы мен бұлшықетінің қай жерде екенін салыстыр.'},
 {t:'Практика',img:'img/st_prac.jpg',th:'img/t_prac.jpg',x:91,y:66,side:'left',txt:'Үш тапсырма: білу, қолдану және өз сөзіңмен түсіндіру.'}];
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

/* ---------- шаг 1: одноклеточные ---------- */
const CELLD={
 amoeba:{n:'Амёба',org:'жалғанаяқтар',how:'ағып өтеді',t:'Амёба денесінің бір бөлігін — жалғанаяғын шығарады. Цитоплазма соған құйылып, бүкіл жасуша артынан баяу жылжиды. Амёбаның пішіні үнемі өзгеріп тұрады.'},
 euglena:{n:'Эвглена',org:'талшық',how:'бұранда тәрізді айналады',t:'Эвглена алдыңғы ұшындағы ұзын талшығын айналдырып, суға бұрандадай кіріп жүзеді. Қызыл көзшесі жарықты табуға көмектеседі: жарықта жасыл хлоропластары қорек жасайды.'},
 paramecium:{n:'Кебісше инфузория',org:'кірпікшелер',how:'еседі',t:'Инфузорияның денесін мыңдаған қысқа кірпікше жауып тұрады. Олар ескектей толқындап соғып, жасуша доғал ұшымен алға, өз осінен айналып жүзеді. Бір секундта шамамен 1 мм, яғни өз денесінен бірнеше есе ұзын жол жүреді.'}};
let cellK='paramecium',cellSp=1,cell3=null;
function renderCellUI(){$$('#cellSeg button').forEach(b=>{const on=b.dataset.k===cellK;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $$('#slowSeg button').forEach(b=>{const on=+b.dataset.s===cellSp;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const d=CELLD[cellK];$('#cellState').textContent=d.n;$('#cellState').style.background='#14201A';$('#cellTxt').textContent=d.t;$('#cellOrg').textContent=d.org;$('#cellHow').textContent=d.how;if(cell3)cell3.kick()}
function build3DCell(){const st=$('#cellStage'),cv=$('#cellC');const A=window.ANAT,M=window.MOVE;let W=null;
  const CAM={paramecium:{r:30,h:12},euglena:{r:44,h:12},amoeba:{r:44,h:42}};
  const E=stage3D(st,cv,{fov:30,lim:3,loading:$('#cellLoad'),
    build(E){const T=A.T,V=(x,y,z)=>new T.Vector3(x,y,z);W={T,V,m:{},t:0};
      ['amoeba','euglena','paramecium'].forEach(k=>{const o=M[k]();const holder=new T.Group();holder.add(o.group);if(k==='amoeba'){o.group.rotation.x=1.2;o.group.position.x=-4}if(k==='euglena'){o.group.position.x=-9;holder.rotation.z=.1}E.G.add(holder);W.m[k]={o,holder}});
      const lb=$('#cellLabels');const P=(k,pt)=>()=>{const w=W.m[k];const p=typeof pt==='function'?pt():pt.clone();return w.o.group.localToWorld(p)};
      const sh=k=>()=>cellK===k;
      const pl=W.m.paramecium.o.lab,el=W.m.euglena.o.lab,al=W.m.amoeba.o.lab;
      E.label(lb,'кірпікшелер',P('paramecium',V(4,-7.6,2)),{show:sh('paramecium'),side:()=>false});
      E.label(lb,'ядро',P('paramecium',pl.nucleus.clone().add(V(-1,-1,4))),{show:sh('paramecium'),side:()=>true});
      E.label(lb,'талшық',()=>{const g=W.m.euglena.o.group;return g.localToWorld((g.userData.flMid||V(28,0,0)).clone())},{show:sh('euglena'),side:()=>false});
      E.label(lb,'хлоропластар',P('euglena',V(-12,-1.2,1.6)),{show:()=>cellK==='euglena'&&E.W>480,side:()=>true});
      E.label(lb,'жалғанаяқ',P('amoeba',()=>W.m.amoeba.o.group.userData.tip.clone().add(V(2,0,0))),{show:sh('amoeba'),side:()=>false});
      E.label(lb,'ядро',P('amoeba',V(-8.5,3.3,1.6)),{show:sh('amoeba'),side:()=>true});
      },
    onSize(E){}});
  if(!E)return null;
  E.update=dt=>{if(!W)return false;const sp=RM?0:cellSp;W.t+=dt*sp;
    Object.keys(W.m).forEach(k=>{W.m[k].holder.visible=k===cellK});const w=W.m[cellK];w.o.update(RM?.4:W.t,1);
    const c=CAM[cellK];const tn=Math.tan(15*Math.PI/180);const d=Math.max(c.r/(tn*E.cam.aspect),c.h/tn)*1.12;E.cam.position.set(0,d*.16,d);E.cam.lookAt(0,0,0);
    if(!E.drag&&!RM&&E.idle)E.G.rotation.y=-.35+Math.sin(W.t*.35)*.3;
    return !RM||E.drag};
  return E}

/* ---------- шаг 2: дождевой червь ---------- */
let surf='paper',layer='skin',worm3=null;
const WTXT={paper:'Жиырылу толқыны басынан құйрығына қарай жүреді. Жіңішке ұзын буылтықтар алға созылады, ал жуан қысқалары орнында тұрады: қылтандары кедір-бұдыр қағазға тіреледі.',
 glass:'Тегіс шыныда қылтандар ілінетін жер жоқ. Бұлшықеттер бұрынғыдай жұмыс істейді, бірақ дене сырғып, шұбалшаң алға жылжымайды десе болады.',
 muscle:' Терісі мөлдір болды. Қызғылт сары сақиналар — сақиналы бұлшықеттер, олардың астындағы денені бойлай жатқан таспалар — бойлық бұлшықеттер. Ішіндегі көгілдірі — бөліктердегі сұйықтық (түсі шартты).'};
function renderWormUI(){$$('#surfSeg button').forEach(b=>{const on=b.dataset.s===surf;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $$('#laySeg button').forEach(b=>{const on=b.dataset.l===layer;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $('#wormState').textContent=surf==='paper'?'Қағаз':'Шыны';$('#wormState').style.background='#14201A';$('#wormTxt').textContent=WTXT[surf]+(layer==='muscle'?WTXT.muscle:'');
  $('#wormSet').textContent=surf==='paper'?'ұстап тұр':'сырғып кетеді';$('#wormSet').style.color=surf==='paper'?'#2E7D3A':'#A3302A';if(worm3)worm3.kick()}
function groundTex(kind){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  if(kind==='paper'){x.fillStyle='#F1E9D8';x.fillRect(0,0,256,256);for(let i=0;i<1400;i++){x.fillStyle='rgba(120,100,70,'+(Math.random()*.06)+')';x.fillRect(Math.random()*256,Math.random()*256,Math.random()*6+1,1)}
    x.strokeStyle='rgba(60,110,170,.35)';x.lineWidth=3;x.beginPath();x.moveTo(128,0);x.lineTo(128,256);x.stroke()}
  else{const g=x.createLinearGradient(0,0,256,256);g.addColorStop(0,'#CFE9F5');g.addColorStop(1,'#B5DCEE');x.fillStyle=g;x.fillRect(0,0,256,256);
    x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=6;x.beginPath();x.moveTo(30,256);x.lineTo(150,0);x.stroke();x.lineWidth=2;x.beginPath();x.moveTo(70,256);x.lineTo(190,0);x.stroke();
    x.strokeStyle='rgba(40,100,150,.3)';x.lineWidth=2;x.beginPath();x.moveTo(128,0);x.lineTo(128,256);x.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function build3DWorm(){const st=$('#wormStage'),cv=$('#wormC');const A=window.ANAT,M=window.MOVE;let W=null;
  const E=stage3D(st,cv,{fov:30,lim:.7,loading:$('#wormLoad'),
    build(E){const T=A.T,V=(x,y,z)=>new T.Vector3(x,y,z);const w=M.worm();w.group.position.y=.45;E.G.add(w.group);
      const tp=groundTex('paper'),tg=groundTex('glass');
      const gm=new T.MeshStandardMaterial({map:tp,roughness:.9});tp.repeat.set(36,24);tg.repeat.set(36,24);const pl=new T.Mesh(new T.PlaneGeometry(2160,1440),gm);pl.rotation.x=-Math.PI/2;pl.position.set(-60,-.05,-500);E.G.add(pl);
      W={T,V,w,pl,gm,tp,tg,t:0,x0:0,shown:0};E.G.rotation.y=.32;
      const lb=$('#wormLabels');const L=p=>()=>w.group.localToWorld(p());
      E.label(lb,'басы',L(()=>V(w.state.x-1.6,3.2,.6)),{show:()=>layer==='skin',side:()=>false});
      E.label(lb,'қылтандар',L(()=>V(w.state.x-40,.2,3.9)),{show:()=>layer==='skin',side:()=>true});
      E.label(lb,'сақиналы бұлшықеттер',L(()=>V(w.state.x-12,5.6,1.6)),{show:()=>layer==='muscle',side:()=>true});
      E.label(lb,'бойлық бұлшықеттер',L(()=>V(w.state.x-84,3.6,2.2)),{show:()=>layer==='muscle',side:()=>false});
      E.label(lb,'сұйықтық',L(()=>V(w.state.x-104,2.6,1)),{show:()=>layer==='muscle'&&E.W>560,side:()=>true})},
    onSize(E){const tn=Math.tan(15*Math.PI/180);const d=Math.max(100,64/(tn*E.cam.aspect),18/tn);E.cam.position.set(-56,d*.42,d);E.cam.lookAt(-60,1,0)}});
  if(!E)return null;
  let last=surf;
  E.update=dt=>{if(!W)return false;if(last!==surf){last=surf;W.w.state.dist=0;W.gm.map=surf==='paper'?W.tp:W.tg;W.gm.needsUpdate=true}
    const sp=RM?0:1;W.t+=dt*sp;W.w.update(RM?1.3:W.t,{surface:surf,layers:layer});
    const x=W.w.state.x;W.w.group.position.x=-x;W.gm.map.offset.x=(x/60)%1;W.gm.map.offset.y=0;
    const cm=Math.max(0,W.w.state.dist)/10;const s=RM?'—':cm.toFixed(1).replace('.',',')+' см';if(s!==W.shown){W.shown=s;$('#wormDist').textContent=s}
    return !RM||E.drag};
  return E}

/* ---------- шаг 3: разбор саранчи ---------- */
const L=[
 {k:'head',n:'Басы',c:'#6E9A3A',off:[10,4,0],txt:'Басында мұртшалары бар: шегіртке олармен айналасын сипалап, иіс сезеді. Үлкен көздері мен жапырақ кеміретін жақтары да осында. Басында қозғалыс мүшесі жоқ.'},
 {k:'thorax',n:'Кеудесі',c:'#4E7A26',ks:['pronotum','thorax'],off:[0,0,0],txt:'Кеуде — қозғалыс бөлігі. Оған астынан үш жұп аяқ, үстінен екі жұп қанат бекіген. Кеуденің ішінде күшті бұлшықеттер бар. Алдыңғы жағын үстінен қалқан — алдыңғы арқа жауып тұрады.'},
 {k:'abdomen',n:'Құрсағы',c:'#B49A52',off:[-14,-2,0],txt:'Құрсағы сақиналардан тұрады. Қатты сақиналардың арасында жұмсақ жарғақтар бар, сондықтан құрсақ бүгіледі. Құрсағында аяқ та, қанат та жоқ.'},
 {k:'wingsF',n:'Үстіңгі қанаттары',c:'#8F7B4A',off:[-2,13,0],txt:'Алдыңғы жұп қанаты — жіңішке, тығыз үстіңгі қанаттар. Тыныш тұрғанда олар арқасында шатырдай жатып, артқы қанаттарын жауып тұрады.'},
 {k:'wingsH',n:'Артқы қанаттары',c:'#C6A75C',off:[-8,20,-6],txt:'Артқы қанаттары жұқа әрі жалпақ. Тыныш тұрғанда үстіңгі қанаттардың астында желпуіштей жиналып жатады, ұшқанда ашылады. Шегіртке негізінен осылармен ұшады.'},
 {k:'legs',n:'Жүру аяқтары',c:'#7FA041',off:[0,-11,4],txt:'Алдыңғы екі жұп аяғы — жүру аяқтары. Аяқ буынмен жалғасқан бунақтардан тұрады. Ұшында тырнақшалы табаны бар: шегіртке онымен шөпке ілінеді.'},
 {k:'hind',n:'Секіру аяқтары',c:'#C8553A',off:[-2,-15,8],txt:'Артқы аяқтары — секіру аяқтары. Жуан санының іші бұлшықетке толы. Секірер алдында бұлшықет баяу тырысады. Содан кейін аяғы күрт жазылып, шегіртке бір метрдей алға секіреді.'}];
let xOpen=RM,xSel=1,x3=null;
function buildX(){const chips=$('#xChips');
  L.forEach((l,i)=>{const b=document.createElement('button');b.className='chip';b.dataset.i=i;b.textContent=l.n;b.onclick=()=>{xSel=i;xOpen=true;renderX()};chips.appendChild(b)});
  $('#xBtn').onclick=()=>{xOpen=!xOpen;renderX()};x3=build3DX()}
function renderX(){
  $$('#xChips .chip').forEach(c=>{const i=+c.dataset.i,on=xOpen&&xSel===i;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on);c.style.background=on?'#14201A':'#fff';c.style.borderColor=on?'#14201A':'';c.style.color=on?'#fff':'';c.style.boxShadow=on?'inset 0 -5px 0 '+L[i].c:''});
  $('#xBtn').textContent=xOpen?'Шегірткені құрастыру':'Шегірткені бөлшектеу';
  if(xOpen){$('#xName').textContent=L[xSel].n;$('#xText').textContent=L[xSel].txt}
  else{$('#xName').textContent='Тұтас шегіртке';$('#xText').textContent='Шегірткенің денесі үш бөліктен тұрады: басы, кеудесі және құрсағы. Бүкіл денесін қатты жабын қаптап тұрады. «Шегірткені бөлшектеу» батырмасын бас немесе бөлігін таңда.'}
  if(x3)x3.kick()}
function build3DX(){const st=$('#stage3d'),cv=$('#c3d');let parts=null,anch=[],hW=null;const A=window.ANAT,M=window.MOVE;
  const E=stage3D(st,cv,{fov:30,lim:1.1,loading:$('#xLoad'),
    build(E){const T=A.T,V=(x,y,z)=>new T.Vector3(x,y,z);const g=M.locust({pose:'rest',h:.22});const P=g.userData.parts,lab=g.userData.lab;
      g.position.set(2,2,0);E.G.add(g);E.G.rotation.y=-.38;hW=P.wingsH;
      parts=L.map((l,i)=>{const ks=l.ks||[l.k];const objs=ks.map(k=>P[k]);objs.forEach(o=>{o.userData.base=o.position.clone();o.userData.cur=o.position.clone();o.traverse(q=>{if(q.isMesh){q.userData.part=i;q.material=q.material.clone();q.material.userData.op0=q.material.opacity;q.material.userData.tr0=q.material.transparent}})});return objs});
      const box=new T.Box3();
      const LP={head:lab.eye.clone().add(V(0,2.5,1)),thorax:lab.pronotum.clone().add(V(-2,1,2)),abdomen:lab.abdomen.clone(),wingsF:lab.wingF.clone().add(V(0,1.5,0)),legs:lab.legFront.clone(),hind:lab.femur?lab.femur.clone():lab.knee.clone()};
      L.forEach((l,i)=>{let p=LP[l.k];if(!p){hW.children.forEach(c=>c.visible=true);box.setFromObject(hW);const c=box.getCenter(V(0,0,0));hW.worldToLocal(c);p=c.add(V(0,4,2));hW.children.forEach(c=>c.visible=false)}anch[i]=p});
      const lb=$('#labels3d');
      L.forEach((l,i)=>{const o=parts[i][parts[i].length-1];E.label(lb,l.n,()=>o.localToWorld(anch[i].clone()),{click:()=>{xSel=i;xOpen=true;renderX()},show:()=>xOpen&&(E.W>=480||xSel===i),side:x=>l.k==='head'||l.k==='legs'?false:l.k==='abdomen'||l.k==='hind'||l.k==='thorax'?true:x<E.W*.5})});
      E.ray=new T.Raycaster()},
    onClick(x,y){if(!parts)return;E.ray.setFromCamera({x,y},E.cam);const h=E.ray.intersectObjects([].concat(...parts),true).find(h=>h.object.visible&&h.object.userData.part!=null);if(h){xSel=h.object.userData.part;xOpen=true;renderX()}},
    onSee(E,r){if(!E.opened&&r>.35){E.opened=true;setTimeout(()=>{xOpen=true;renderX()},450)}}});
  if(!E)return null;
  let dCur=150;
  E.update=dt=>{if(!parts)return false;const T=A.T;const k=RM?1:Math.min(1,dt*6);let moving=false;
    const tn=Math.tan(15*Math.PI/180);const fw=xOpen?[62,44]:[46,26];const dGoal=Math.max(fw[0]/(tn*E.cam.aspect),fw[1]/tn)*1.08;dCur+=(dGoal-dCur)*k;if(Math.abs(dGoal-dCur)>.05)moving=true;
    const ly=xOpen?4:2;E.cam.position.set(0,ly+dCur*.12,dCur);E.cam.lookAt(0,ly,0);
    hW.children.forEach(c=>c.visible=xOpen);
    parts.forEach((objs,i)=>{const o=L[i].off;const sel=xOpen&&xSel===i;
      objs.forEach(m=>{const g=m.userData.base.clone().add(xOpen?new T.Vector3(o[0],o[1],o[2]+(sel?5:0)):new T.Vector3());
        m.userData.cur.lerp(g,k);if(m.userData.cur.distanceTo(g)>.01)moving=true;m.position.copy(m.userData.cur);
        if(L[i].k==='wingsF')m.children.forEach(w=>{const s=w.userData.s;if(w.userData.b0==null){w.userData.b0=w.position.y;w.userData.r0=w.rotation.x}const ty=w.userData.b0+(xOpen?(s>0?4.5:-1.5):0),tr=xOpen?s*1.4:w.userData.r0;w.position.y+=(ty-w.position.y)*k;w.rotation.x+=(tr-w.rotation.x)*k;if(Math.abs(ty-w.position.y)>.01)moving=true});
        const dim=xOpen&&!sel;if(m.userData.on!==sel||m.userData.dim!==dim){m.userData.on=sel;m.userData.dim=dim;m.traverse(q=>{if(q.isMesh){window.hiLite(q.material,sel);q.material.transparent=dim||q.material.userData.tr0||false;q.material.opacity=dim?.72*(q.material.userData.op0!=null?q.material.userData.op0:1):(q.material.userData.op0!=null?q.material.userData.op0:1);q.material.needsUpdate=true}})}})});
    return moving};
  return E}

/* ---------- шаг 4: две ноги в разрезе ---------- */
let mus=0,leg3=null;
const LEGT={0:{n:'Бұлшықеттер босаңсыған',bg:'#4D5E55',t:'Бұлшықеттер демалып тұр, аяқ буынынан бүгілген. Кесінділерді салыстыр. Шегірткеде қатты түтік сыртында, бұлшықеттері соның ішінде. Қосаяқта сүйек ішінде, ал бұлшықеттері сүйек үстінде, терінің астында.'},
 1:{n:'Жазғыш бұлшықет жиырылды',bg:'#8F3517',t:'Бұлшықет қысқарып, жуандады. Ол сіңір арқылы балтырды тартып, аяқ жазылады. Бұлшықет тек тарта алады. Аяқты қайта бүгетін — басқа бұлшықет, бүккіш.'},
 j1:{n:'Секіру алдындағы дайындық',bg:'#8F3517',t:'Бүккіш бұлшықет шегірткенің балтырын бүгулі ұстап тұр. Жазғыш бұлшықет баяу жиырылып, тізе тұсындағы қатты жабын «серіппелерін» қысады. Аяғы әзірге қозғалмайды.'},
 j2:{n:'Серпілді!',bg:'#2E7D3A',t:'Бүккіш балтырды жіберіп қалды. Серіппелер мен жазғыш бұлшықет аяқты бірден, шамамен 0,03 секундта жазады. Садақ жебесін осылай атады.'}};
let legPh=0;
function legText(){const k=mus==='j'?(legPh?'j2':'j1'):mus;const d=LEGT[k];$('#legState').textContent=d.n;$('#legState').style.background=d.bg;$('#legTxt').textContent=d.t}
function renderLegUI(){$$('#musSeg button').forEach(b=>{const on=+b.dataset.m===mus;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});const j=$('#jumpBtn');j.setAttribute('aria-pressed',mus==='j');j.classList.toggle('on',mus==='j');legText();if(leg3)leg3.kick()}
function build3DLeg(){const st=$('#legStage'),cv=$('#legC');const A=window.ANAT,M=window.MOVE;let W=null;
  const E=stage3D(st,cv,{fov:30,lim:1.2,loading:$('#legLoad'),
    build(E){const T=A.T,V=(x,y,z)=>new T.Vector3(x,y,z);const a=M.legSection('insect'),b=M.legSection('vert');
      const ga=new T.Group(),gb=new T.Group();ga.add(a.group);gb.add(b.group);a.group.position.set(15,0,0);b.group.position.set(15,0,0);ga.position.set(0,24,0);gb.position.set(0,-17,0);E.G.add(ga);E.G.add(gb);E.G.rotation.set(.18,-.15,0);
      W={a,b,ca:0,cb:0,sp:0,jt:0};E.legW=W;const lb=$('#legLabels');const P=(o,p)=>()=>o.group.localToWorld(p.clone());
      E.label(lb,'қаңқасы сыртында',P(a,V(-16,6.5,.4)),{show:()=>mus!=='j',side:()=>true,cls:'sk'});
      E.label(lb,'бұлшықет',P(a,V(-9,3.2,.3)),{side:()=>false,cls:'mu'});
      E.label(lb,'«серіппе»',P(a,V(-29.4,2.8,2)),{show:()=>mus==='j',side:()=>true});
      E.label(lb,'сіңір',P(b,V(-29.6,4.7,.6)),{side:()=>true});
      E.label(lb,'бұлшықет',P(b,V(-12,5.4,1.2)),{side:()=>false,cls:'mu'});
      E.label(lb,'сүйек',P(b,V(2.0,-1.8,2.4)),{side:()=>false,cls:'sk'})},
    onSize(E){const tn=Math.tan(15*Math.PI/180);const ph=E.cam.aspect<1;const cx=ph?-12:-5;const d=Math.max((ph?60:50)/(tn*E.cam.aspect),45/tn)*1.05;E.cam.position.set(cx,-5,d);E.cam.lookAt(cx,-11,0)}});
  if(!E)return null;
  E.update=dt=>{if(!W)return false;const k=RM?1:Math.min(1,dt*3.2);let more=false;
    if(mus==='j'){W.jt+=RM?10:dt;let sp=Math.min(1,W.jt/1.6),ca=W.jt<1.7?0:Math.min(1,(W.jt-1.7)/.08);const ph=W.jt>=1.7?1:0;if(ph!==legPh){legPh=ph;legText()}
      W.sp=sp;W.ca=ca;W.cb+=(0-W.cb)*k;more=W.jt<2.2}
    else{W.sp+=(0-W.sp)*k;W.ca+=(mus-W.ca)*k;W.cb+=(mus-W.cb)*k;more=Math.abs(mus-W.ca)>.002||W.sp>.002}
    W.a.update(W.ca,W.sp);W.b.update(W.cb,0);return more||E.drag};
  return E}

/* проверки */
const CHECKS={
 1:{o:['Ұзын талшықпен','Қысқа кірпікшелермен','Жалғанаяқпен'],a:1,ok:'Дұрыс! Кірпікшелер ескекшілердің ескегіндей толқындап соғады. Талшық — эвгленада, жалғанаяқ — амёбада.',no:'Олай емес. Модельден «Инфузорияны» таңдап, денесінің шетіне қара.'},
 2:{o:['Шыныда ол тоңып, бұлшықеттері жұмыс істемейді','Қылтандар ілінетін жер жоқ, денесі сырғып кетеді','Шыныда шұбалшаңның сақиналы бұлшықеттері өшіп қалады'],a:1,ok:'Дұрыс! Бұлшықеттері бұрынғыдай жұмыс істейді, бірақ қылтандары тірелмеген соң, шұбалшаң алға жылжымайды десе болады.',no:'Олай емес. Модельді «Шыны» күйіне ауыстырып, есептегіш пен қылтандарға қара.'},
 3:{o:['Басына','Кеудесіне','Құрсағына'],a:1,ok:'Дұрыс! Кеуде — қозғалыс бөлігі: оған үш жұп аяқ пен екі жұп қанат бекіген, ішінде күшті бұлшықеттер бар.',no:'Олай емес. Модельден «Кеудесін» таңдап, оған не бекігенін қара.'},
 4:{o:['Қосаяқтың бұлшықеттері сүйек үстінде, шегірткенікі жабынның ішінде','Қосаяқтың аяғында бұлшықет жоқ, ол сүйегімен итеріледі','Шегірткенің аяғында сүйек бар, қосаяқта жоқ'],a:0,ok:'Дұрыс! Омыртқалылардың қаңқасы ішкі, буынаяқтылардікі сыртқы. Ал аяқты екеуінде де бұлшықет қозғайды.',no:'Олай емес. Кесіндіге қара: ақ сүйек қайда, қатты жасыл түтік қайда?'}};
function renderChecks(){
  $$('.check[data-check]').forEach(card=>{const id=+card.dataset.check,q=CHECKS[id],box=card.querySelector('.opts'),fb=card.querySelector('.fbwrap');box.innerHTML='';
    const ans=S.checks[id]?q.a:store.get('ans'+id,null);
    q.o.forEach((t,i)=>{const b=document.createElement('button');b.className='opt'+(ans===i?(i===q.a?' right':' wrong'):'');b.textContent=t;
      if(S.checks[id])b.disabled=i!==q.a;b.onclick=()=>{if(S.checks[id])return;store.set('ans'+id,i);if(i===q.a){S.checks[id]=true;save()}renderAll()};box.appendChild(b)});
    fb.innerHTML='';
    if(ans!==null){const p=document.createElement('p');p.className='fb '+(ans===q.a?'ok':'no');p.textContent=ans===q.a?q.ok:q.no;p.setAttribute('role','status');fb.appendChild(p)}
    if(S.checks[id]){const e=document.createElement('div');e.className='earn';e.innerHTML='<img src="'+STK[id-1].img+'" alt=""><span>«'+STK[id-1].n+'» жапсырмасы альбомда сені күтіп тұр</span>';fb.appendChild(e)}})}

/* практика: где скелет */
const SORT=[['Шұбалшаң','n','worm.jpg'],['Шегіртке','o','t_locust.jpg'],['Шаян (фотода АҚШ-тағы шаян)','o','crayfish.jpg'],['Сазан','i','carp.jpg'],['Қосаяқ','i','t_jerboa.jpg'],['Амёба','n','t_amoeba.jpg']];
const SOPT=[['o','Сыртында'],['i','Ішінде'],['n','Қатты қаңқасы жоқ']];
const SHINT=['Шұбалшаңда сүйек те, қатты жабын да жоқ: пішінін ішіндегі сұйықтық ұстап тұрады.','Шегірткенің хитин жабыны — оның сыртқы қаңқасы.','Шаян да шегіртке сияқты буынаяқты: қатты сауыты сыртында.','Сазан — балық, ал балықтар — омыртқалылар: сүйегі ішінде.','Қосаяқ — аң, сүйегі ішінде.','Амёба — бір жасуша, қатты қаңқасы жоқ.'];
let sortAns=store.get('sortAns',{});
function renderSort(){const box=$('#sortq');box.innerHTML='';
  SORT.forEach(([t,a,im],i)=>{const sp=document.createElement('span');sp.className='urow';sp.innerHTML='<img src="img/'+im+'" alt="">'+t;box.appendChild(sp);const pr=document.createElement('div');pr.className='pair';
    SOPT.forEach(([k,lab])=>{const b=document.createElement('button');b.className=(sortAns[i]===k?(k===a?'on okb':'bad'):'');b.textContent=lab;b.setAttribute('aria-pressed',sortAns[i]===k);b.onclick=()=>{sortAns[i]=k;store.set('sortAns',sortAns);if(SORT.every(([t,a],j)=>sortAns[j]===a)){S.prac.sort=true;save()}renderAll()};pr.appendChild(b)});box.appendChild(pr)});
  const fb=$('#sortFb');fb.innerHTML='';const bad=SORT.map(([t,a],i)=>sortAns[i]&&sortAns[i]!==a?SHINT[i]:null).filter(Boolean);
  if(SORT.every(([t,a],j)=>sortAns[j]===a))fb.innerHTML='<p class="fb ok">Бәрі дұрыс! Буынаяқтылардың қаңқасы сыртында, омыртқалылардікі ішінде. Шұбалшаң мен амёбада қатты қаңқа жоқ.</p>';
  else if(bad.length)fb.innerHTML='<p class="fb no">Қызыл батырма — қате. Көмек: '+bad.join(' ')+'</p>'}

/* практика: кто это по органам движения */
const ORG=[
 ['Су тамшысында жүзіп, мыңдаған кірпікшемен еседі',['Амёба','Инфузория','Эвглена'],1,'Кірпікшемен кебісше инфузория еседі.'],
 ['Аяғы жоқ. Толқындап жорғалайды, қылтандары топыраққа ілінеді',['Ағама','Эвглена','Шұбалшаң'],2,'Қылтандар мен тері-бұлшықет қапшығы шұбалшаңда бар.'],
 ['Қаңқасы сыртында, үш жұп бунақты аяғы бар, кеудесінде қанаты бар',['Шегіртке','Өзен шаяны','Ақбөкен'],0,'Қанат пен үш жұп аяқ жәндіктерде, мысалы, шегірткеде бар. Шаянда қанат жоқ.'],
 ['Алдыңғы аяқтары қанатқа айналған, қанат бұлшықеттері төс қырына бекиді',['Шегіртке','Көгершін','Сазан'],1,'Төс қыры (киль) — құстардың төс сүйегінің өсіндісі.'],
 ['Артқы аяқтары ұзын, секіреді, шашақты құйрығы тепе-теңдік сақтайды',['Ақбөкен','Шегіртке','Қосаяқ'],2,'Шашақты құйрық — қосаяқта.']];
let orgAns=store.get('orgAns',{});
function renderOrg(){const box=$('#orgq');box.innerHTML='';
  ORG.forEach(([t,opts,a],i)=>{const sp=document.createElement('span');sp.textContent=t;box.appendChild(sp);const pr=document.createElement('div');pr.className='pair';
    opts.forEach((lab,k)=>{const b=document.createElement('button');b.className=(orgAns[i]===k?(k===a?'on okb':'bad'):'');b.textContent=lab;b.setAttribute('aria-pressed',orgAns[i]===k);
      b.onclick=()=>{orgAns[i]=k;store.set('orgAns',orgAns);if(ORG.every((q,j)=>orgAns[j]===q[2])){S.prac.org=true;save()}renderAll()};pr.appendChild(b)});box.appendChild(pr)});
  const fb=$('#orgFb');const all=ORG.every((q,j)=>orgAns[j]===q[2]);const bad=ORG.map((q,j)=>orgAns[j]!==undefined&&orgAns[j]!==q[2]?q[3]:null).filter(Boolean);
  fb.innerHTML=all?'<p class="fb ok">Бәрі дұрыс! Қозғалыс мүшесіне қарап жануарды тануға және оның қайда тіршілік ететінін білуге болады.</p>':(bad.length?'<p class="fb no">Қызыл батырма — қате. Көмек: '+bad.join(' ')+'</p>':'')}

/* практика: шкурка саранчи */
const CASE={o:['Шегіртке өсіп, ескі жабынын тастады. Қосаяқтың сүйегі өзімен бірге өседі','Шегірткеге ыстық болып, артық қабығын күртедей шешіп тастады','Қосаяқ та ондай қабығын тастайды, тек ініне тығып қояды'],a:0};
function renderCase(){const box=$('#caseOpts');box.innerHTML='';const ans=store.get('caseAns',null);
  CASE.o.forEach((t,i)=>{const b=document.createElement('button');b.className='opt'+(ans===i?(i===CASE.a?' right':' wrong'):'');b.textContent=t;b.onclick=()=>{store.set('caseAns',i);if(i===CASE.a){S.prac.case=true;save()}renderAll()};box.appendChild(b)});
  const fb=$('#caseFb');fb.innerHTML='';
  if(ans===CASE.a)fb.innerHTML='<p class="fb ok">Дұрыс! Қатты сыртқы қаңқа созылмайды. Өсу үшін жас шегіртке бірнеше рет түлейді. Ішкі қаңқа денемен бірге өседі.</p>';
  else if(ans!==null)fb.innerHTML='<p class="fb no">Олай емес. Сауытпен салыстыруды есіңе түсір: сауыты кішірейіп қалған батыр не істейді?</p>'}

/* рефлексия */
function renderRefl(){const WHY=['Бұлшықет өзі сонша тез жиырыла алмайды. Ол «серіппені» алдын ала қысады, ал секіргенде серіппе күшін бірден береді.',' — дұрыс!','Дене ішіндегі ауа шегірткеге тыныс алу үшін керек. Оны артқы аяқтары итереді.','Артқы аяқтары итереді. Қанаттары шегіртке жерден көтерілген соң ашылады.'];
  $('#myPred').textContent=S.pred===null?'Әзірге жауап жоқ. Сабақтың басындағы сұраққа орал.':PRED[S.pred]+(S.pred===1?WHY[1]:'. '+WHY[S.pred]);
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
    res.textContent=a.value==='1'?'Дұрыс! Бұл — қылтандардың сыбдыры: шұбалшаң денесін тартқанда олармен қағазға тіреледі. Шыныда шұбалшаң нашар жорғалайды — қылтандар ілінетін жер жоқ.':a.value==='2'?'Парақты құлағыңа жақындатып, шұбалшаң жорғалай бастағанша күт. Сыбдыры өте ақырын. Шұбалшаң әлсіз болса, су бүркіп жібер.':base};
  a.value=store.get('hwA','');a.onchange=upd;upd()}

function renderTop(){const n=doneCount();$('#progTxt').textContent='Өтті: '+n+' / 5';$('#progShort').textContent=n+'/5';$('#progRole').setAttribute('aria-valuenow',n);$('#progBar').style.width=(n/5*100)+'%'}
function renderAll(){const ae=document.activeElement;let fid=null,fi=-1,ftxt=null;if(ae&&ae.tagName==='BUTTON'){const host=ae.closest('[id]');if(host){fid=host.id;fi=Array.from(host.querySelectorAll('button')).indexOf(ae);ftxt=ae.textContent}}
  renderAll0();
  if(fid){const host=document.getElementById(fid);if(host){const bs=Array.from(host.querySelectorAll('button'));const t=bs[fi]&&bs[fi].textContent===ftxt?bs[fi]:bs.find(b=>b.textContent===ftxt);if(t&&document.activeElement!==t)t.focus({preventScroll:true})}}}
function renderAll0(){renderChecks();renderSort();renderOrg();renderCase();renderMap();renderAlbum();renderTop();renderRefl()}

$$('#cellSeg button').forEach(b=>b.onclick=()=>{cellK=b.dataset.k;renderCellUI()});
$$('#slowSeg button').forEach(b=>b.onclick=()=>{cellSp=+b.dataset.s;renderCellUI()});
$$('#surfSeg button').forEach(b=>b.onclick=()=>{surf=b.dataset.s;renderWormUI()});
$$('#laySeg button').forEach(b=>b.onclick=()=>{layer=b.dataset.l;renderWormUI()});
$$('#musSeg button').forEach(b=>b.onclick=()=>{mus=+b.dataset.m;renderLegUI()});$('#jumpBtn').onclick=()=>{mus='j';legPh=0;if(leg3&&leg3.legW)leg3.legW.jt=0;renderLegUI()};

/* выноски обложки: в координатах самой картинки с учётом обрезки object-fit:cover */
function placeHook(){const box=document.querySelector('.coverimg');if(!box)return;const img=box.querySelector('img');if(!img||!img.naturalWidth)return;
  const W=box.clientWidth,H=box.clientHeight,iw=img.naturalWidth,ih=img.naturalHeight;const s=Math.max(W/iw,H/ih),ox=(W-iw*s)/2,oy=(H-ih*s)/2;
  const tall=/cover_tall/.test(img.currentSrc||img.src);box.querySelectorAll('.cl.hk').forEach(l=>{const b=l.querySelector('b');if(!l.dataset.full)l.dataset.full=b.textContent;b.textContent=tall&&l.dataset.short?l.dataset.short:l.dataset.full;if(l.dataset.mside){const left=tall?l.dataset.mside==='l':l.dataset.dside==='l';l.classList.toggle('l',left);l.classList.toggle('lm',left)}const [x,y]=(tall?l.dataset.t:l.dataset.w).split(',').map(Number);const px=ox+x/100*iw*s,py=oy+y/100*ih*s;
    l.style.setProperty('--x',px+'px');l.style.setProperty('--y',py+'px');l.style.setProperty('--mx',px+'px');l.style.setProperty('--my',py+'px')});
  const bb=box.getBoundingClientRect();box.querySelectorAll('.cl.hk').forEach(l=>{const r=l.querySelector('b').getBoundingClientRect();if(r.right>bb.right-4){l.classList.add('l','lm')}else if(r.left<bb.left+4){l.classList.remove('l','lm')}})}
{const im=document.querySelector('.coverimg img');if(im){if(im.complete)placeHook();im.addEventListener('load',placeHook)}window.addEventListener('resize',placeHook)}
renderPred();cell3=build3DCell();renderCellUI();worm3=build3DWorm();renderWormUI();buildX();renderX();leg3=build3DLeg();renderLegUI();buildHw();
sel=Math.max(0,STOPS.findIndex((s,j)=>!stopDone(j+1)));if(sel<0)sel=0;
renderAll();
})();
