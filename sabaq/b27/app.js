(function(){
const K='aide27v1:';
const store={get(k,d){try{const v=localStorage.getItem(K+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(K+k,JSON.stringify(v))}catch(e){}}};
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const S={pred:store.get('pred',null),checks:store.get('checks',{}),prac:store.get('prac',{}),stuck:store.get('stuck',[]),can:store.get('can',{}),seen:store.get('seen',{}),exp:store.get('exp',{}),res:store.get('res',{})};
const save=()=>{['pred','checks','prac','stuck','can','seen','exp','res'].forEach(k=>store.set(k,S[k]))};
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const lin=h=>new THREE.Color(h).convertSRGBToLinear();

/* stickers */
const STK=[
 {n:'Үрмебұршақ',img:'img/beans.jpg',r:-6,need:'1-қадамнан өт',got:()=>!!S.checks[1]},
 {n:'Шырпы',img:'img/x_live_fire.jpg',r:5,need:'2-қадамнан өт',got:()=>!!S.checks[2]},
 {n:'Респирометр',img:'img/sim.jpg',r:-3,need:'3-қадамнан өт',got:()=>!!S.checks[3]},
 {n:'Чечевичка',img:'img/lent.jpg',r:6,need:'4-қадамнан өт',got:()=>!!S.checks[4]},
 {n:'Практика шебері',img:'img/grain.jpg',r:-5,need:'Практиканы орында',got:()=>pracDone()},
 {n:'Өсімдік тынысының білгірі',img:'img/birch.jpg',r:4,need:'Сабақты толық аяқта',got:()=>doneCount()===5}];
function pracDone(){return !!(S.prac.sort&&S.prac.useq&&S.prac.order&&S.prac.case)}
function stopDone(i){return i<=4?!!S.checks[i]:pracDone()}
function doneCount(){let n=0;for(let i=1;i<=5;i++)if(stopDone(i))n++;return n}

/* prediction */
const PRED=['Шырпы жарқырай жанады: тұқым оттек бөліп шығарды','Шырпы сөнеді: тұқым оттекті жұмсап қойды','Ештеңе өзгермейді: тұқым қараңғыда тыныс алмайды'];
function renderPred(){
  const box=$('#predOpts');box.innerHTML='';
  PRED.forEach((t,i)=>{const b=document.createElement('button');b.className='opt'+(S.pred===i?' pick':'');b.textContent=t;b.setAttribute('aria-pressed',S.pred===i);b.onclick=()=>{S.pred=i;save();renderPred();renderRefl()};box.appendChild(b)});
  $('#predFb').hidden=S.pred===null;
}

/* map */
const STOPS=[
 {t:'Тұқым',img:'img/beans.jpg',x:9,y:68,side:'right',txt:'Құрғақ және өскін шығарған үрмебұршақты салыстырып, 3D-тұқымды бөлшекте. Тыныс алуға керек отынның қай жерде екенін біл.'},
 {t:'Тыныс алудың іздері',img:'img/x_live_fire.jpg',x:28,y:40,side:'right',txt:'Шырпымен және әк суымен тәжірибе. Көрінбейтін тыныс алуды қалай көруге болатынын біл.'},
 {t:'Респирометр',img:'img/sim.jpg',x:54,y:54,side:'right',txt:'3D-аспапты әртүрлі температурада іске қосып, тұқымның қаншалықты жылдам тыныс алатынын өлше.'},
 {t:'Ауа кіретін жерлер',img:'img/lent.jpg',x:80,y:36,side:'left',txt:'Лептесіктер, жасымықшалар және тамыр түктері. Ауа қайыңның ішіне қалай кіреді.'},
 {t:'Практика',img:'img/grain.jpg',x:91,y:66,side:'left',txt:'Төрт тапсырма: білу, екі рет қолдану және өз сөзіңмен түсіндіру.'}];
let sel=0;
function status(i){if(stopDone(i+1))return 'done';const firstOpen=STOPS.findIndex((s,j)=>!stopDone(j+1));return i===firstOpen?'now':'lock'}
function renderMap(){
  const strip=$('#strip');strip.querySelectorAll('.th').forEach(e=>e.remove());
  const plant=$('#plant');plant.querySelectorAll('.hs').forEach(e=>e.remove());
  STOPS.forEach((s,i)=>{
    const st=status(i);
    const b=document.createElement('button');b.className='th '+st+(sel===i?' sel':'');b.setAttribute('aria-label',(i+1)+'. '+s.t);
    b.innerHTML='<img src="'+s.img+'" alt=""><em>'+(st==='done'?'✓':(i+1))+'</em>';b.onclick=()=>{sel=i;renderMap()};strip.appendChild(b);
    const h=document.createElement('button');h.className='hs '+st+(sel===i?' sel':'')+(s.side==='left'?' left':'');h.style.left=s.x+'%';h.style.top=s.y+'%';
    h.setAttribute('aria-label',(i+1)+'. '+s.t);h.innerHTML='<span class="d">'+(st==='done'?'✓':(i+1))+'</span><span class="l">'+s.t+'</span>';h.onclick=()=>{sel=i;renderMap()};plant.appendChild(h);
  });
  const n=doneCount();
  $('#stripFill').style.width='calc((100% - 56px) * '+(Math.min(n,4)/4)+')';
  $('#mapProg').textContent='Өтті: '+n+' / 5';
  const s=STOPS[sel],st=status(sel);
  $('#scImg').src=s.img;$('#scImg').alt=s.t;
  const bd=$('#scBadge');bd.className='badge '+st;bd.textContent={done:'Өтті:',now:'Сен осындасың',lock:'Алда'}[st];
  $('#scTitle').textContent=(sel+1)+'. '+s.t;$('#scText').textContent=s.txt;
  $('#scRew').src=STK[sel].img;$('#scRewName').textContent=STK[sel].n;
  $('#scGo').href='#s'+(sel+1);$('#scGo').textContent=(st==='done'?'Қайталау: қадам ':'Ашу: қадам ')+(sel+1);
}

/* step 1: dry vs sprouted seeds */
const SEED={dry:{tag:'құрғақ тұқым',x:6,y:30,t:'Құрғақ тұқым қорын жұмсамайды десе болады: оның суы аз, жасушалары өте баяу тыныс алады. Сондықтан тұқым жылдар бойы сақталады.'},
  wet:{tag:'өскін шығарған тұқым',x:58,y:18,t:'Тұқым су сіңіріп, ісінді. Қабығы жарылып, тамырша шықты. Ұрықтың жасушалары бөлініп, жылдам тыныс алады: оларға оттек пен жылу керек.'}};
function seed(k){$$('#seedSeg button').forEach(b=>{const on=b.dataset.sd===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});const d=SEED[k];const tg=$('#seedTag');tg.textContent=d.tag;tg.style.left=d.x+'%';tg.style.top=d.y+'%';$('#seedTxt').textContent=d.t}

/* exploded bean seed */
const L=[
 {n:'Төменгі тұқым жарнағы',c:'#E2C48E',fg:'#14201A',t:'#7A5A1E',txt:'Үрмебұршақта екі тұқым жарнағы бар, сондықтан ол қосжарнақты өсімдікке жатады. Екеуі тұқымның ішін толтырып тұр десе болады. Төменгісі де жоғарғысы сияқты қор сақтайтын қойма.'},
 {n:'Ұрық',c:'#9CC46A',fg:'#14201A',t:'#3F6E22',txt:'Кіп-кішкентай өсімдік: тамырша, сабақша және алғашқы жапырақшалары бар бүршік. Өну кезінде оның жасушалары тез бөлініп, қатты тыныс алады. Алдымен тамырша шығады.'},
 {n:'Жоғарғы тұқым жарнағы',c:'#D9B16C',fg:'#14201A',t:'#7A5A1E',txt:'Тұқымның қалың қоймасы: онда крахмал мен ақуыз қоры сақталған. Өну кезінде бұл қор қантқа айналады. Ұрық жасушалары тыныс алғанда қантты ыдыратып, өсуге керек энергия алады.'},
 {n:'Қабық',c:'#8E4A2C',fg:'#fff',t:'#8E4A2C',txt:'Тығыз қабық тұқымды кебуден және зақымданудан қорғайды. Ақ дақ — кіндікше: тұқым бұршаққынға осы жерінен бекіген. Тұқым суға ісінгенде қабығы жарылады.'}];
let xOpen=RM,xSel=2,x3=null;
function buildX(){
  const chips=$('#xChips');
  L.slice().reverse().forEach(l=>{const i=L.indexOf(l);const b=document.createElement('button');b.className='chip';b.dataset.i=i;b.textContent=l.n;b.onclick=()=>{xSel=i;xOpen=true;renderX()};chips.appendChild(b)});
  $('#xBtn').onclick=()=>{xOpen=!xOpen;renderX()};
  x3=build3D();
}
function renderX(){
  $$('#xChips .chip').forEach(c=>{const i=+c.dataset.i,on=xOpen&&xSel===i;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on);c.style.background=on?L[i].c:'#fff';c.style.borderColor=on?L[i].c:'';c.style.color=on?L[i].fg:''});
  $('#xBtn').textContent=xOpen?'Тұқымды құрастыру':'Тұқымды бөлшектеу';
  if(xOpen){$('#xName').textContent=L[xSel].n;$('#xName').style.color=L[xSel].t;$('#xText').textContent=L[xSel].txt}else{$('#xName').textContent='Тұтас тұқым';$('#xName').style.color='';$('#xText').textContent='Сыртынан тек ақ кіндікшесі бар қою қызыл қабық көрінеді. «Тұқымды бөлшектеу» батырмасын бас немесе бөлігін таңда.'}
  if(x3)x3.kick();
}
/* kidney bean deform: length X, thickness Y, width Z; hilum on -Z edge */
function beanDeform(g,sx,sy,sz,flat){const p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    let zz=z*(1-.1*x*x)-.22*x*x+.1;zz+=Math.exp(-x*x/.05)*Math.max(0,-z)*.16;
    if(flat==='up')y=y>0?y:y*.06;if(flat==='down')y=y<0?y:y*.06;
    p.setXYZ(i,x*sx,y*sy,zz*sz)}
  g.computeVertexNormals();return g}
function pintoColors(T,g,seedK){const p=g.attributes.position;const C=[];const c=new T.Color();const b=lin('#8A2C24'),s1=lin('#6A1E1A'),s2=lin('#A0433A'),wh=lin('#F3EBDC'),rg=lin('#3E1A16');
  for(let i=0;i<p.count;i++){const x=p.getX(i)/2.2,y=p.getY(i)/.8,z=p.getZ(i)/1.2;
    const n=Math.sin(z*9+y*7+2.4*Math.sin(x*2.6+seedK)+1.3*Math.sin(x*6.3+y*3+seedK*2))*.75+Math.sin(x*1.9+z*3.1+y*4+seedK*1.3)*.45+.35*Math.sin(x*11+z*17+y*9+seedK)*Math.sin(x*7-y*13);
    c.copy(b);c.lerp(s1,.25+.2*n);c.lerp(s2,Math.max(0,y)*.35);
    const dh=Math.hypot(x/.16,y/.4);if(z<-.42&&dh<1)c.copy(wh);else if(z<-.38&&dh<1.35)c.copy(rg);
    C.push(c.r,c.g,c.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))}
function build3D(){
  const T=window.THREE,stage=$('#stage3d'),cv=$('#c3d');
  if(!T){stage.classList.add('nogl');return null}
  let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){stage.classList.add('nogl');return null}
  if(!R.getContext()){stage.classList.add('nogl');return null}
  R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.outputEncoding=T.sRGBEncoding;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,100);
  scene.add(new T.HemisphereLight(0xffffff,0x8a7d6a,.85));
  const d1=new T.DirectionalLight(0xffffff,.75);d1.position.set(5,10,7);scene.add(d1);
  const d2=new T.DirectionalLight(0xffffff,.3);d2.position.set(-6,4,-5);scene.add(d2);
  const Mt=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.55},o||{}));
  const SX=2.2,SY=.8,SZ=1.2;
  const grp=new T.Group();grp.rotation.y=-.5;scene.add(grp);
  const sc=document.createElement('canvas');sc.width=sc.height=256;const sg=sc.getContext('2d');const rg=sg.createRadialGradient(128,128,10,128,128,128);rg.addColorStop(0,'rgba(60,40,20,.25)');rg.addColorStop(1,'rgba(60,40,20,0)');sg.fillStyle=rg;sg.fillRect(0,0,256,256);
  const shadow=new T.Mesh(new T.PlaneGeometry(8,6),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-SY-.1;scene.add(shadow);
  const parts=[];
  // 0 lower cotyledon
  {const g=new T.Group();const geo=beanDeform(new T.SphereGeometry(1,72,48),SX*.94,SY*.92,SZ*.94,'down');const m=new T.Mesh(geo,Mt('#F0E3C6',{roughness:.6}));g.add(m);
    // starch grains texture: small bumps on the flat face
    const st=Mt('#F8F0DC',{roughness:.7});for(let i=0;i<60;i++){const a=Math.random()*6.28,r=Math.sqrt(Math.random());const x=Math.cos(a)*r*SX*.75,z=Math.sin(a)*r*SZ*.6;const s=new T.Mesh(new T.SphereGeometry(.05,8,6),st);s.position.set(x,.02,z+.05);s.scale.y=.4;g.add(s)}
    parts.push(g)}
  // 1 embryo: radicle + hypocotyl + plumule (2 tiny leaves) near the hilum
  {const g=new T.Group();const em=Mt('#F7E9B0',{roughness:.45,emissive:lin('#3a3010'),emissiveIntensity:.15}),lm=Mt('#9CC46A',{roughness:.5});
    const crv=new T.CatmullRomCurve3([new T.Vector3(-.35,.05,-.15),new T.Vector3(-.05,.08,-.55),new T.Vector3(.25,.06,-.95),new T.Vector3(.35,.04,-1.25)]);
    const tg=new T.TubeGeometry(crv,40,.21,16);g.add(new T.Mesh(tg,em));const tip=new T.Mesh(new T.SphereGeometry(.21,18,12),em);tip.position.copy(crv.getPointAt(1));g.add(tip);
    const base=new T.Mesh(new T.SphereGeometry(.27,20,14),em);base.position.copy(crv.getPointAt(0));g.add(base);
    [-1,1].forEach(k=>{const sh=new T.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.36,.3,0,.85);sh.quadraticCurveTo(-.36,.3,0,0);const lf=new T.Mesh(new T.ShapeGeometry(sh,10),Object.assign(lm.clone(),{side:T.DoubleSide}));lf.position.set(-.5,.12,-.1);lf.rotation.set(-Math.PI/2+.15,0,k*.6+1.6);g.add(lf)});
    parts.push(g)}
  // 2 upper cotyledon
  {const g=new T.Group();const geo=beanDeform(new T.SphereGeometry(1,72,48),SX*.94,SY*.92,SZ*.94,'up');g.add(new T.Mesh(geo,Mt('#EADBB9',{roughness:.6})));parts.push(g)}
  // 3 seed coat: speckled shell, cut open on the near side to show it is thin
  {const g=new T.Group();const geo=beanDeform(new T.SphereGeometry(1,160,110),SX,SY,SZ);pintoColors(T,geo,1.3);
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.4,transparent:true,opacity:.97}));g.add(m);parts.push(g)}
  parts.forEach((g,i)=>{g.userData={i,y:0};g.traverse(o=>{if(o.isMesh)o.userData.part=i});grp.add(g)});
  const labs=$('#labels3d');
  const anchors=[new T.Vector3(SX*.55,-.25,SZ*.3),new T.Vector3(-.45,.1,-.12),new T.Vector3(SX*.55,.35,SZ*.25),new T.Vector3(SX*.6,.45,SZ*.35)];
  const lab=L.map((l,i)=>{const d=document.createElement('div');d.className='l3';d.innerHTML='<span class="ln"></span>';const b=document.createElement('button');b.textContent=l.n;b.onclick=e=>{e.stopPropagation();xSel=i;renderX()};d.appendChild(b);labs.appendChild(d);return {d,b}});
  const STEP=[0,1.25,2.6,4.1];
  let W=1,Hh=1,tY=0,camD=0,idle=!RM,running=false,visible=true,drag=false;
  function size(){W=stage.clientWidth;Hh=stage.clientHeight;R.setSize(W,Hh,false);cam.aspect=W/Hh;cam.updateProjectionMatrix()}
  size();window.addEventListener('resize',()=>{size();kick()});
  const goal=()=>({y:xOpen?2.0:0,d:(xOpen?15.5:10)*Math.max(1,1.1/cam.aspect)});
  {const g0=goal();tY=g0.y;camD=g0.d}
  // when assembled hide inner parts behind the coat; when open the coat lifts like a lid
  parts.forEach((m,i)=>{m.userData.y=xOpen?STEP[i]:0;m.position.y=m.userData.y});
  const v=new T.Vector3();
  function frame(){
    const g=goal(),k=RM?1:.08;let moving=false;
    tY+=(g.y-tY)*k;camD+=(g.d-camD)*k;if(Math.abs(g.y-tY)>.002||Math.abs(g.d-camD)>.01)moving=true;
    const el=.55;cam.position.set(0,tY+camD*Math.sin(el),camD*Math.cos(el));cam.lookAt(0,tY,0);
    parts.forEach((m,i)=>{const ty=xOpen?STEP[i]+(xSel===i?.3:0):0;m.userData.y+=(ty-m.userData.y)*k;if(Math.abs(ty-m.userData.y)>.002)moving=true;m.position.y=m.userData.y;
      const on=xOpen&&xSel===i;if(m.userData.on!==on){m.userData.on=on;m.traverse(o=>{if(o.isMesh&&o.material.emissive)o.material.emissive.setHex(on?0x2a1c08:0)})}});
    if(idle&&visible){grp.rotation.y+=.0025;moving=true}
    R.render(scene,cam);
    const showL=xOpen&&Math.abs(parts[3].userData.y-STEP[3])<.45;
    grp.updateMatrixWorld();
    lab.forEach((o,i)=>{v.copy(anchors[i]);parts[i].localToWorld(v);v.project(cam);
      const px=(v.x+1)/2*W,py=(1-v.y)/2*Hh;const bw=o.b.offsetWidth||100;
      o.d.style.left=Math.min(px,W-bw-22)+'px';o.d.style.top=py+'px';o.d.style.width=Math.max(bw+14,W-12-px)+'px';
      o.d.style.opacity=showL?1:0;o.b.tabIndex=showL?0:-1;
      const on=xSel===i;o.b.classList.toggle('on',on);o.b.style.background=on?L[i].c:'#fff';o.b.style.borderColor=on?L[i].c:'';o.b.style.color=on?L[i].fg:''});
    if(moving||drag)requestAnimationFrame(frame);else running=false;
  }
  function kick(){if(!running){running=true;requestAnimationFrame(frame)}}
  let lx=0,moved=0;const ray=new T.Raycaster(),mp=new T.Vector2();
  cv.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;moved=0;idle=false;try{cv.setPointerCapture(e.pointerId)}catch(_){}kick()});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lx;lx=e.clientX;moved+=Math.abs(dx);grp.rotation.y+=dx*.01});
  cv.addEventListener('pointerup',e=>{drag=false;if(moved<6){const r=cv.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(mp,cam);const hit=ray.intersectObjects(parts,true)[0];if(hit){xSel=hit.object.userData.part;xOpen=true;renderX()}}kick()});
  let opened=RM;
  if('IntersectionObserver' in window){new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible){kick();if(!opened&&es[0].intersectionRatio>.35){opened=true;setTimeout(()=>{xOpen=true;renderX()},350)}}},{threshold:[0,.35,.6]}).observe(stage)}else{opened=true;xOpen=true}
  kick();
  return {kick};
}

/* step 2: experiment builder */
const EXP={'live-fire':{n:'Шырпы сөнеді',tag:'шырпы сөнді',cell:'сөнеді',img:'img/x_live_fire.jpg',alt:'Модель: өскін шығарған үрмебұршақ банкасы, шырпы сөнген, түтіні шығып тұр',t:'Банкада оттек азайды: өскін шығарған тұқым оны тыныс алуға жұмсады. Ал жануға оттек керек. Сондықтан шырпы сөнеді.'},
 'boiled-fire':{n:'Шырпы жанып тұр',tag:'шырпы жанып тұр',cell:'жанады',img:'img/x_dead_fire.jpg',alt:'Модель: пісірілген үрмебұршақ банкасы, шырпы жанып тұр',t:'Пісірілген тұқым өлі, тыныс алмайды. Микроб көбеймеуі үшін пісірілген тұқымды марганцовка ерітіндісімен шаяды. Банкада оттек қалды, сондықтан шырпы ауадағыдай жанады.'},
 'live-lime':{n:'Әк суы лайланады',tag:'су лайланды',cell:'лайланады',img:'img/x_live_lime.jpg',alt:'Модель: өскін шығарған үрмебұршақ банкасы, ортасында ақ лай әк суы құйылған стақанша',t:'Әк суын көмірқышқыл газы лайлайды. Демек, өскін шығарған тұқым тыныс алғанда осы газды бөлген.'},
 'boiled-lime':{n:'Әк суы мөлдір',tag:'су мөлдір',cell:'мөлдір',img:'img/x_dead_lime.jpg',alt:'Модель: пісірілген үрмебұршақ банкасы, ортасында мөлдір әк суы құйылған стақанша',t:'Өлі тұқым тыныс алмайды, көмірқышқыл газын да бөлмейді. Су мөлдір күйінде қалды.'}};
let ct='live',ts='fire';
function renderExp(){const key=ct+'-'+ts;const e=EXP[key];S.exp[key]=true;save();
  $$('#contSeg button').forEach(b=>{const on=b.dataset.ct===ct;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $$('#testSeg button').forEach(b=>{const on=b.dataset.ts===ts;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const im=$('#expImg');im.src=e.img;im.alt=e.alt;const tg=$('#expTag');tg.textContent=e.tag;tg.className='tag '+(key==='live-fire'||key==='live-lime'?'res':'');const lim=key.endsWith('lime');tg.style.left=lim?'58%':'60%';tg.style.top=lim?'38%':'30%';
  $('#expName').textContent=e.n;$('#expTxt').textContent=e.t;
  $$('#expTable td').forEach(td=>{const k=td.dataset.cell;td.textContent=S.exp[k]?EXP[k].cell:'?';td.classList.toggle('cur',k===key);td.classList.toggle('open',!!S.exp[k])});
  const n=Object.keys(S.exp).length;$('#expNote').textContent=n<4?'Ашылды: '+n+' / 4 ұяшық.':'Кесте толды. Тыныс алудың ізі тек тірі тұқымнан байқалады.'}

/* step 3: respirometer sim */
const RATE={10:6,15:9,20:14,25:20};let temp=10,sim=null;
const simState={running:false,t:0,move:0};
function renderSim(){
  $$('#tSeg button').forEach(b=>{const on=+b.dataset.t===temp;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const st=$('#stState');
  if(simState.running){st.textContent='Тәжірибе жүріп жатыр';st.style.background='#2E7D3A';$('#stTxt').textContent='Су '+temp+' °C. Тұқым оттекті жұмсайды, әк көмірқышқыл газын сіңіреді. Тамшы A пробиркасына қарай жылжып барады.'}
  else if(simState.t>=1){st.textContent='Тәжірибе аяқталды';st.style.background='#14201A';$('#stTxt').textContent='Температура '+temp+' °C. Тамшының 5 минуттағы жылжуы: '+RATE[temp]+' мм. '+(temp<25?'Жылырақ суды байқап көр.':'Суық сумен салыстыр.')}
  else{st.textContent='Тәжірибеге дайын';st.style.background='#4D5E55';$('#stTxt').textContent='Пробиркалар жылынуы үшін 5 минут суда тұрады. Су: '+temp+' °C. «Тәжірибені бастау» батырмасын бас.'}
  $('#nMove').textContent=(Math.round(simState.move*10)/10).toString().replace('.',',')+' мм';$('#nMin').textContent=Math.floor(simState.t*5);
  $('#runBtn').textContent=simState.running?'Тәжірибе жүріп жатыр…':(simState.t>=1?'Тәжірибені қайталау':'Тәжірибені 5 минутқа бастау');$('#runBtn').disabled=simState.running;
  const bars=$('#bars');bars.innerHTML='';[10,15,20,25].forEach(t=>{const v=S.res[t];const r=document.createElement('div');r.className='bar1'+(t===temp?' cur':'');r.innerHTML='<span>'+t+' °C</span><i style="width:'+(v?v/20*100:0)+'%"></i><b>'+(v?v+' мм':'—')+'</b>';bars.appendChild(r)});
  const n=Object.keys(S.res).length;$('#resNote').textContent=n<2?'Тәжірибені кемінде екі температурада жаса.':'Су неғұрлым жылы болса, тамшы соғұрлым алысқа жылжиды. Тұқым жылыда жылдамырақ тыныс алады.';
  if(sim)sim.kick();
}
function buildSim(){
  $$('#tSeg button').forEach(b=>b.onclick=()=>{if(simState.running)return;temp=+b.dataset.t;simState.t=0;simState.move=0;renderSim()});
  $('#runBtn').onclick=()=>{simState.running=true;simState.t=0;simState.move=0;if(RM){simState.t=1;simState.move=RATE[temp];simState.running=false;S.res[temp]=RATE[temp];save()}renderSim()};
  sim=build3DSim();
}
function build3DSim(){
  const T=window.THREE,st=$('#simStage'),cv=$('#simC');
  if(!T){st.classList.add('nogl');return null}
  let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){st.classList.add('nogl');return null}
  if(!R.getContext()){st.classList.add('nogl');return null}
  R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.outputEncoding=T.sRGBEncoding;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,100);
  const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.55},o||{}));
  const GL=(op,c)=>new T.MeshStandardMaterial({color:lin(c||'#E4F2F6'),transparent:true,opacity:op,roughness:.08,side:T.DoubleSide,depthWrite:false});
  sc.add(new T.HemisphereLight(0xffffff,0x9a8a90,.85));
  const sunL=new T.DirectionalLight(0xffffff,.75);sunL.position.set(4,9,7);sc.add(sunL);
  const G=new T.Group();sc.add(G);const V=(x,y,z)=>new T.Vector3(x,y,z);
  // bench
  const bench=new T.Mesh(new T.BoxGeometry(7,.2,3.2),M('#D2A874',{roughness:.7}));bench.position.y=-.1;G.add(bench);
  // water bath
  const bath=new T.Mesh(new T.BoxGeometry(4.4,2.0,1.9),GL(.16));bath.position.y=1.0;G.add(bath);
  const waterM=new T.MeshStandardMaterial({color:lin('#9FCBE4'),transparent:true,opacity:.32,roughness:.1,depthWrite:false});
  const water=new T.Mesh(new T.BoxGeometry(4.3,1.6,1.8),waterM);water.position.y=.82;G.add(water);
  const wtop=new T.Mesh(new T.PlaneGeometry(4.3,1.8),new T.MeshStandardMaterial({color:lin('#BFE0F0'),transparent:true,opacity:.45,roughness:.05,depthWrite:false}));wtop.rotation.x=-Math.PI/2;wtop.position.y=1.62;G.add(wtop);
  // tubes
  const TX=[-1,1],TH=2.6,TR=.32;const tubeTop=.2+TH;
  const seeds=[];const gran=[];
  TX.forEach((x,k)=>{const g=new T.Group();g.position.set(x,.2,0);
    {const tb=new T.Mesh(new T.CylinderGeometry(TR,TR,TH,36,1,true),GL(.28));tb.position.y=TH/2;g.add(tb)}
    g.add(new T.Mesh(new T.SphereGeometry(TR,36,16,0,Math.PI*2,Math.PI/2,Math.PI/2),GL(.28)));
    for(let i=0;i<46;i++){const gm=new T.Mesh(new T.DodecahedronGeometry(.07,0),M(i%3?'#F4F4F0':'#E2E6F2',{roughness:.8}));const a=i*2.4,d=((i*7)%10)/10*.24;gm.position.set(Math.cos(a)*d,-.18+(i/46)*.55,Math.sin(a)*d);gm.rotation.set(i,i*2,0);g.add(gm);if(k===0)gran.push(gm)}
    for(let i=0;i<14;i++){const c=new T.Mesh(new T.IcosahedronGeometry(.11,1),M('#FBFBF7',{roughness:1}));const a=i*2.1,d=(i%4)/4*.22;c.position.set(Math.cos(a)*d,.48+(i%3)*.05,Math.sin(a)*d);c.scale.y=.6;g.add(c)}
    if(k===0){for(let i=0;i<9;i++){const b=new T.Group();const body=new T.Mesh(new T.SphereGeometry(.13,20,14),M(i%2?'#7E2A22':'#93382E',{roughness:.4}));body.scale.set(1,.6,.75);b.add(body);
        const rt=new T.Mesh(new T.CylinderGeometry(.025,.012,.22,6),M('#F6F1E2'));rt.position.set(.05,-.1,0);rt.rotation.z=.6;b.add(rt);
        b.position.set(((i%3)-1)*.15,.66+Math.floor(i/3)*.1,((i*5)%3-1)*.1);b.rotation.set(i*.4,i*1.3,i*.2);g.add(b);seeds.push(b)}}
    else{for(let i=0;i<12;i++){const b=new T.Mesh(new T.SphereGeometry(.08,18,12),new T.MeshStandardMaterial({color:lin('#CFE9F2'),roughness:.05,transparent:true,opacity:.85}));b.position.set(((i%3)-1)*.15,.64+Math.floor(i/3)*.1,((i*5)%3-1)*.1);g.add(b)}}
    const stp=new T.Mesh(new T.CylinderGeometry(TR+.04,TR-.02,.36,30),M('#B5463A',{roughness:.7}));stp.position.y=TH+.05;g.add(stp);
    G.add(g)});
  // U capillary across the top
  const capY=tubeTop+.75;const cpts=[V(-1,tubeTop,0),V(-1,capY-.2,0),V(-.8,capY,0),V(.8,capY,0),V(1,capY-.2,0),V(1,tubeTop,0)];
  G.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cpts),80,.07,12),GL(.4)));
  const drop=new T.Mesh(new T.CylinderGeometry(.052,.052,.5,16),M('#8E3BA8',{roughness:.3,emissive:lin('#3a0f48'),emissiveIntensity:.3}));drop.rotation.z=Math.PI/2;drop.position.set(.45,capY,0);G.add(drop);
  // scale ruler under the capillary
  const rc=document.createElement('canvas');rc.width=1024;rc.height=96;const rx=rc.getContext('2d');rx.fillStyle='#FFFDF5';rx.fillRect(0,0,1024,96);rx.fillStyle='#14201A';for(let i=0;i<=40;i++){rx.fillRect(12+i*25,0,3,i%5?26:46)}rx.font='bold 26px sans-serif';for(let i=0;i<=40;i+=10)rx.fillText(String(i),i*25+4,80);
  const rtex=new T.CanvasTexture(rc);rtex.encoding=T.sRGBEncoding;const ruler=new T.Mesh(new T.PlaneGeometry(1.6,.15),new T.MeshBasicMaterial({map:rtex}));ruler.position.set(0,capY-.2,.09);G.add(ruler);
  // thermometer in the bath
  const th=new T.Group();th.add(new T.Mesh(new T.CylinderGeometry(.05,.05,2.2,12),GL(.5)));const col=new T.Mesh(new T.CylinderGeometry(.025,.025,1,8),M('#C0262E'));th.add(col);const bulb=new T.Mesh(new T.SphereGeometry(.07,12,8),M('#C0262E'));bulb.position.y=-1.05;th.add(bulb);th.position.set(1.85,1.4,.5);G.add(th);
  // molecules
  const mats={o:M('#C2650E',{roughness:.35}),c:M('#1769AA',{roughness:.35}),cl:M('#7DB8EA',{roughness:.35})};
  const gs={o:new T.SphereGeometry(.1,14,10),c:new T.SphereGeometry(.105,14,10),cl:new T.SphereGeometry(.09,14,10)};
  function mk(type){const g=new T.Group();if(type==='o'){[-1,1].forEach(k=>{const o=new T.Mesh(gs.o,mats.o);o.position.x=k*.065;g.add(o)})}else{g.add(new T.Mesh(gs.c,mats.c));[-1,1].forEach(k=>{const o=new T.Mesh(gs.cl,mats.cl);o.position.x=k*.12;g.add(o)})}G.add(g);return g}
  const parts=[];const A=V(-1,.2,0);
  function spawn(type){const r=()=>Math.random()*2-1;let pts;
    if(type==='o'){const s=seeds[Math.floor(Math.random()*seeds.length)];const e=s.position.clone().add(A);pts=[V(A.x+r()*.18,A.y+2.2+Math.random()*.2,r()*.15),V(A.x+r()*.2,A.y+1.5,r()*.15),e.clone().add(V(0,.12,0))]}
    else{const s=seeds[Math.floor(Math.random()*seeds.length)];const e=gran[Math.floor(Math.random()*gran.length)].position.clone().add(A);const s0=s.position.clone().add(A);pts=[s0,V(s0.x+r()*.15,s0.y-.15,s0.z+.18),V(A.x+(TR-.04)*(Math.random()<.5?1:-1)*.8,A.y+.35,.2),e]}
    const crv=new T.CatmullRomCurve3(pts);const m=mk(type);m.rotation.set(Math.random()*3,Math.random()*3,0);const p={type,crv,t:0,len:crv.getLength(),m};parts.push(p);return p}
  const nar=st.clientWidth<600;const lbl=[[nar?'A: тұқым':'A пробиркасы: тұқым',V(-1,3.15,0),''],[nar?'B: моншақ':'B пробиркасы: моншақ',V(1,3.15,0),''],['тамшы',V(.2,capY+.3,0),''],['натронды әк',V(-1,.12,.35),''],['су моншасы',V(1.6,.25,.95),''],['оттек',V(-1.35,2.35,0),'i'],['көмірқышқыл газы',V(-1.45,1.05,.3),'o']];
  const lbox=$('#simLabels');const lel=lbl.map(l=>{const d=document.createElement('span');d.className='sl'+(l[2]?' '+l[2]:'');d.textContent=l[0];lbox.appendChild(d);return d});
  let W=1,Hh=1;function size(){W=st.clientWidth;Hh=st.clientHeight;R.setSize(W,Hh,false);cam.aspect=W/Hh;cam.updateProjectionMatrix();
    const narrow=W<600;const d=narrow?Math.max(9.6,2.7/(Math.tan(15*Math.PI/180)*cam.aspect)):Math.max(8.6,2.9/(Math.tan(15*Math.PI/180)*cam.aspect));cam.position.set(d*.18,1.9+d*.2,d*.95);cam.lookAt(0,1.8,0)}
  size();window.addEventListener('resize',()=>{size();kick()});
  let t0=performance.now(),running=false,visible=true,drag=false,lx=0,to=0,tc=.6;const v=new T.Vector3();
  const wc={10:'#8FC3E6',15:'#9FCBE4',20:'#B4D3D8',25:'#CFD9C6'};
  function frame(now){
    const dt=Math.min(.05,(now-t0)/1000);t0=now;const rate=RATE[temp]/10;
    waterM.color.copy(lin(wc[temp]));col.scale.y=.5+(temp-10)/30;col.position.y=-1+col.scale.y*.5;
    to-=dt*rate;tc-=dt*rate;
    if(!RM&&to<=0&&parts.length<26){spawn('o');to=.55}
    if(!RM&&tc<=0&&parts.length<26){spawn('c');tc=.75}
    if(simState.running){simState.t=Math.min(1,simState.t+dt/10);simState.move=RATE[temp]*simState.t;if(simState.t>=1){simState.running=false;S.res[temp]=RATE[temp];save();renderSim()}else if(Math.floor(simState.t*50)!==Math.floor((simState.t-dt/10)*50))renderSim()}
    drop.position.x=.45-simState.move/20*1.1;
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt*.55*Math.max(.6,rate)/p.len;if(p.t>=1){G.remove(p.m);parts.splice(i,1);continue}
      p.crv.getPointAt(p.t,p.m.position);p.m.rotation.y+=dt;const f=p.t>.85?(1-p.t)/.15:1;p.m.scale.setScalar(Math.max(.01,f))}
    R.render(sc,cam);
    G.updateMatrixWorld();lbl[2][1].x=drop.position.x;lbl.forEach((l,i)=>{v.copy(l[1]).applyMatrix4(G.matrixWorld).project(cam);const bw=(lel[i].offsetWidth||80)/2+6;lel[i].style.left=Math.max(bw,Math.min(W-bw,(v.x+1)/2*W))+'px';lel[i].style.top=((1-v.y)/2*Hh)+'px';
      lel[i].style.display=(W<600&&['су моншасы','натронды әк'].includes(l[0]))?'none':''});
    if(visible&&(!RM||drag||simState.running))requestAnimationFrame(frame);else running=false;
  }
  function kick(){if(!running){running=true;t0=performance.now();requestAnimationFrame(frame)}}
  if(RM){['o','o','c','c'].forEach((k,i)=>{const p=spawn(k);p.t=.3+i*.12;p.crv.getPointAt(p.t,p.m.position)})}
  cv.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;try{cv.setPointerCapture(e.pointerId)}catch(_){}kick()});
  cv.addEventListener('pointermove',e=>{if(!drag)return;G.rotation.y=Math.max(-.8,Math.min(.8,G.rotation.y+(e.clientX-lx)*.008));lx=e.clientX});
  cv.addEventListener('pointerup',()=>{drag=false});
  if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)kick()}).observe(st);
  kick();
  return {kick};
}

/* step 4: air entrances on the birch */
const ENT=[
 {x:36,y:21,n:'Жапырақ: лептесіктер',img:'img/stoma.jpg',alt:'Модель: жапырақтың астыңғы беті, пазлға ұқсас жасушалары бар өң және екі тұйықтаушы жасушадан құралған лептесіктер. Қызғылт сары оттек лептесікке кіріп, көк көмірқышқыл газы шығып жатыр. Кесіндіде жасыл жасушалар мен олардың арасындағы ауа саңылаулары көрінеді',tags:[['лептесік',39.8,55.4],['жасушааралық кеңістіктер',58,80]],t:'Жапырақтың астыңғы бетінде лептесік көп (модельде жапырақтың астыңғы беті жоғары қарап жатыр). Лептесік дегеніміз — екі тұйықтаушы жасушаның арасындағы саңылау. Тыныс алу кезінде оттек жапыраққа лептесік арқылы кіреді, көмірқышқыл газы шығады. Күндіз жарықта фотосинтез де жүреді: онда лептесік арқылы көмірқышқыл газы көбірек кіріп, оттек көбірек шығады. Газдар жапырақ ішінде жасушааралық кеңістіктермен тарайды.'},
 {x:49.7,y:55.8,n:'Дің: жасымықшалар',img:'img/lent.jpg',alt:'Модель: қайың қабығының кесіндісі. Ақ қабықта күңгірт жасымықша, оның астында саңылаулары бар борпылдақ қоңыр жасушалар. Қызғылт сары оттек солар арқылы жасыл тірі жасушаларға өтіп жатыр',tags:[['жасымықша',47.1,47],['борпылдақ жасушалар',55.2,67.3]],t:'Дің тозбен қапталған. Ол ауа мен суды өткізбейді десе болады. Бірақ тозда жасымықшалар, яғни арасында саңылауы бар борпылдақ жасушалар бар. Қайыңда бұл — діңді көлденең кесіп өтетін қара сызықшалар. Оттек солар арқылы қабық астындағы тірі жасушаларға жетеді.'},
 {x:64.6,y:81.9,n:'Тамыр: тамыр түктері',img:'img/roothair.jpg',alt:'Модель: топырақ түйіршіктері арасындағы ақ тамыр түктері бар жас тамыр. Түйіршіктер арасындағы ауада қызғылт сары оттек молекулалары бар',tags:[['тамыр түктері',59.9,61.2],['топырақтағы ауа',42.1,24]],t:'Тамырлар оттекті топырақ түйіршіктерінің арасындағы ауадан алады. Оттек жас тамыр мен тамыр түктерінің жұқа қабырғасы арқылы өтеді. Топырақты ұзақ уақыт су басып тұрса, онда ауа қалмайды десе болады. Тамырлар оттексіз тыныс ала бастайды: энергия аз түзіледі, жасушаларда спирт жиналады.'}];
let eSel=0;
function renderEnt(){const pic=$('#usePic');pic.querySelectorAll('.uh').forEach(e=>e.remove());
  ENT.forEach((p,i)=>{const b=document.createElement('button');const key='e'+i;b.className='uh'+(eSel===i?' on':'')+(S.seen[key]?' seen':'');b.style.left=p.x+'%';b.style.top=p.y+'%';b.textContent=i+1;b.setAttribute('aria-label',(i+1)+'. '+p.n);b.setAttribute('aria-pressed',eSel===i);
    b.onclick=()=>{eSel=i;S.seen[key]=true;save();renderEnt()};pic.appendChild(b)});
  const p=ENT[eSel];$('#useName').textContent=(eSel+1)+'. '+p.n;$('#useTxt').textContent=p.t;const im=$('#zImg');im.src=p.img;im.alt=p.alt;
  [['#zTag1',0],['#zTag2',1]].forEach(([id,k])=>{const t=$(id);t.textContent=p.tags[k][0];t.style.left=p.tags[k][1]+'%';t.style.top=p.tags[k][2]+'%'});
  const n=ENT.filter((e,i)=>S.seen['e'+i]).length;$('#useCount').textContent='Ашылды: '+Math.max(n,1)+' / 3 кіретін жер.';}

/* checks */
const CHECKS={
 1:{o:['Тыныс алу кезінде ыдырайтын тұқым жарнағының қорынан','Ақ тамыршадағы фотосинтезден','Ауадағы көмірқышқыл газынан'],a:0,ok:'Дұрыс! Жасыл жапырақ шыққанша өскін тұқым жарнағының қорымен күн көреді. Жасушалары оны тыныс алғанда ыдыратып, өсуге керек энергия алады.',no:'Олай емес. Ақ тамыршада жасыл зат жоқ, демек фотосинтез де жоқ. Энергияны тұқым жарнағының қоры береді: жасушалар оны тыныс алғанда ыдыратады.'},
 2:{o:['Тұқым тыныс алғанда көмірқышқыл газын бөлді','Тұқым оттек бөлді','Су банкадағы шаңнан лайланды'],a:0,ok:'Дұрыс! Әк суын көмірқышқыл газы лайлайды. Пісірілген тұқым банкасында су мөлдір қалды, демек газды тірі тұқым бөлген.',no:'Олай емес. Әк суын дәл көмірқышқыл газы лайлайды. Бақылауды есіңе түсір: пісірілген тұқымның қасында су мөлдір.'},
 3:{o:['Бұл — бақылау: тамшыны дәл тұқым жылжытатыны осыдан көрінеді','Моншақтар да тыныс алып, оттек сіңіреді','Пробиркалардың түсі бірдей болуы үшін'],a:0,ok:'Дұрыс! Моншақ тыныс алмайды, бірақ тұқыммен бірдей орын алады. Тамшы жылжыса, себебі — судың жылуы немесе басқа нәрсе емес, тұқымның тыныс алуы.',no:'Олай емес. Шыны тыныс алмайды. Моншақ салынған пробирка — бақылау: бәрі біріншісіндегідей, тек тірі тұқым жоқ.'},
 4:{o:['Қабықтағы жасымықшалар арқылы','Діңдегі лептесіктер арқылы','Тамыр түктері арқылы'],a:0,ok:'Дұрыс! Жасымықшалар — тоздағы борпылдақ жерлер. Қайыңда бұл — ақ қабықтағы қара сызықшалар.',no:'Олай емес. Лептесік жапырақта, тамыр түктері тамырда болады. Жуан діңге ауа жасымықшалар арқылы кіреді.'}};
function renderChecks(){
  $$('.check[data-check]').forEach(card=>{
    const id=+card.dataset.check,q=CHECKS[id],box=card.querySelector('.opts'),fb=card.querySelector('.fbwrap');box.innerHTML='';
    const ans=S.checks[id]?q.a:store.get('ans'+id,null);
    q.o.forEach((t,i)=>{const b=document.createElement('button');b.className='opt'+(ans===i?(i===q.a?' right':' wrong'):'');b.textContent=t;
      if(S.checks[id])b.disabled=i!==q.a;b.onclick=()=>{if(S.checks[id])return;store.set('ans'+id,i);if(i===q.a){S.checks[id]=true;save()}renderAll()};box.appendChild(b)});
    fb.innerHTML='';
    if(ans!==null){const p=document.createElement('p');p.className='fb '+(ans===q.a?'ok':'no');p.textContent=ans===q.a?q.ok:q.no;p.setAttribute('role','status');fb.appendChild(p)}
    if(S.checks[id]){const e=document.createElement('div');e.className='earn';e.innerHTML='<img src="'+STK[id-1].img+'" alt=""><span>«'+STK[id-1].n+'» жапсырмасы альбомда сені күтіп тұр</span>';fb.appendChild(e)}
  });
}

/* practice */
const SORT=[['Қайың жапырағы','s'],['Діңнің ақ қабығы','l'],['Топырақтағы тамыр','r'],['Картоп түйнегінің қабығы','l']];
const SOPT=[['s','Лептесіктер'],['l','Жасымықшалар'],['r','Тамыр түктері']];
let sortAns=store.get('sortAns',{});
function renderSort(){
  const box=$('#sortq');box.innerHTML='';
  SORT.forEach(([t,a],i)=>{const sp=document.createElement('span');sp.textContent=t;box.appendChild(sp);
    const pr=document.createElement('div');pr.className='pair';
    SOPT.forEach(([k,lab])=>{const b=document.createElement('button');b.className=(sortAns[i]===k?(k===a?'on':'bad'):'');b.textContent=lab;b.setAttribute('aria-pressed',sortAns[i]===k);b.onclick=()=>{sortAns[i]=k;store.set('sortAns',sortAns);if(SORT.every(([t,a],j)=>sortAns[j]===a)){S.prac.sort=true;save()}renderAll()};pr.appendChild(b)});
    box.appendChild(pr)});
  const fb=$('#sortFb');fb.innerHTML='';
  const wrong=SORT.filter(([t,a],i)=>sortAns[i]&&sortAns[i]!==a).length;
  if(SORT.every(([t,a],j)=>sortAns[j]===a))fb.innerHTML='<p class="fb ok">Төртеуі де дұрыс! Лептесіктер — жапырақта. Жасымықшалар — дің мен бұтақтың қабығында, тіпті картоп түйнегінің қабығында да бар. Тамырлар ауаны топырақтан алады.</p>';
  else if(wrong)fb.innerHTML='<p class="fb no">Қателер бар (қызыл). Көмек: тоз бар жерге ауа жасымықша арқылы кіреді.</p>';
}
const USEQ=[['Өскін шығарған үрмебұршақ',0],['Пісірілген үрмебұршақ',1],['Құрғақ үрмебұршақ',1],['Бос банка',1]];
const UOPT=['Сөнеді','Жанып тұрады'];
let useqAns=store.get('useqAns',{});
function renderUseQ(){
  const box=$('#useq');box.innerHTML='';
  USEQ.forEach(([t,a],i)=>{const sp=document.createElement('span');sp.textContent=t;box.appendChild(sp);
    const pr=document.createElement('div');pr.className='pair';
    UOPT.forEach((lab,k)=>{const b=document.createElement('button');b.className=(useqAns[i]===k?(k===a?'on':'bad'):'');b.textContent=lab;b.setAttribute('aria-pressed',useqAns[i]===k);
      b.onclick=()=>{useqAns[i]=k;store.set('useqAns',useqAns);if(USEQ.every(([t,a],j)=>useqAns[j]===a)){S.prac.useq=true;save()}renderAll()};pr.appendChild(b)});box.appendChild(pr)});
  const fb=$('#useqFb');const all=USEQ.every(([t,a],j)=>useqAns[j]===a),bad=USEQ.some(([t,a],j)=>useqAns[j]!==undefined&&useqAns[j]!==a);
  fb.innerHTML=all?'<p class="fb ok">Дұрыс! Тек тірі, өскін шығарған тұқым жылдам тыныс алады. Құрғақ тұқымның тынысы баяу болғаны сонша, бір тәулікте оттекті жұмсамайды десе болады. Пісірілген тұқым өлі, ал бос банкада тыныс алатын ештеңе жоқ.</p>':(bad?'<p class="fb no">Қызыл батырма — қате болжам. Ойлан: қай банкада тірі әрі жылдам тыныс алатын тұқым бар?</p>':'');
}
const ORDER=['Өскін шығарған тұқымды банкаға салу','Банканың қақпағын тығыз жабу','Банканы бір тәулікке жылы, қараңғы жерге қою','Банканы ашып, жанып тұрған шырпы түсіру','Пісірілген тұқым банкасымен салыстыру: онда шырпы жанып тұр','Қорытынды жасау: тірі тұқым оттекті жұмсаған'];
let orderPos=store.get('orderPos',0);
const shuffled=[3,0,5,2,4,1];
function renderOrder(){
  const box=$('#order');box.innerHTML='';
  shuffled.forEach(i=>{const b=document.createElement('button');b.textContent=ORDER[i];if(i<orderPos)b.className='used';
    b.onclick=()=>{if(i<orderPos)return;if(i===orderPos){orderPos++;store.set('orderPos',orderPos);$('#orderFb').innerHTML='';if(orderPos===ORDER.length){S.prac.order=true;save()}renderAll()}else{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');$('#orderFb').innerHTML='<p class="fb no">Бұл қадам емес. Ойлан: одан бұрын не болуы керек?</p>'}};box.appendChild(b)});
  $('#path').textContent=orderPos?ORDER.slice(0,orderPos).map((s,i)=>(i+1)+'. '+s).join('   '):'';
  if(S.prac.order)$('#orderFb').innerHTML='<p class="fb ok">Жоспар дайын! Бақылауды ұмытпа: пісірілген тұқым салынған дәл сондай банка.</p>';
  else if(!orderPos)$('#orderFb').innerHTML='';
}
const CASE={o:['Ылғалды астық жылдам тыныс алады, тыныс алғанда жылу бөлінеді','Астықты күн шатыр арқылы қыздырған','Ылғалды астықта қараңғыда фотосинтез жүреді'],a:0};
function renderCase(){
  const box=$('#caseOpts');box.innerHTML='';const ans=store.get('caseAns',null);
  CASE.o.forEach((t,i)=>{const b=document.createElement('button');b.className='opt'+(ans===i?(i===CASE.a?' right':' wrong'):'');b.textContent=t;b.onclick=()=>{store.set('caseAns',i);if(i===CASE.a){S.prac.case=true;save()}renderAll()};box.appendChild(b)});
  const fb=$('#caseFb');fb.innerHTML='';
  if(ans===CASE.a)fb.innerHTML='<p class="fb ok">Дұрыс! Су астықты оятады, сонда ол құрғақ астықтан әлдеқайда жылдам тыныс алады. Ылғалды астықта зең саңырауқұлақтары да көбейеді, олар да тыныс алады. Жылу үйіндіден шығып үлгермейді, астық қызып, бұзылады. Сондықтан астықты сақтар алдында кептіреді.</p>';
  else if(ans!==null)fb.innerHTML='<p class="fb no">Олай емес. Қасындағы құрғақ астық та сол күннің астында жатыр, ал қараңғыда фотосинтез жүрмейді. Ылғалды астықтың құрғағынан айырмашылығын ойлан.</p>';
}

/* reflection */
function renderRefl(){
  $('#myPred').textContent=S.pred===null?'Сен әлі жауап таңдаған жоқсың. Сабақтың басындағы сұраққа орал.':PRED[S.pred]+(S.pred===1?' — дұрыс болжадың!':'');
  $$('#can input').forEach(i=>{i.checked=!!S.can[i.dataset.can];i.onchange=()=>{S.can[i.dataset.can]=i.checked;save()}});
}

/* album */
function renderAlbum(){
  const slots=$('#slots');slots.innerHTML='';const sheet=$('#sheet');sheet.innerHTML='';
  STK.forEach((s,i)=>{
    const sl=document.createElement('div');sl.className='slot';
    if(S.stuck.includes(i))sl.innerHTML='<div class="stk" style="--r:'+s.r+'deg"><img src="'+s.img+'" alt=""><span>'+s.n+'</span></div>';
    else sl.textContent=s.n;
    slots.appendChild(sl);
    const got=s.got(),on=S.stuck.includes(i);
    const b=document.createElement('button');b.className='peel';b.disabled=!got;
    b.setAttribute('aria-label',on?s.n+': альбомнан алып тастау':(got?s.n+': альбомға жапсыру':s.n+': '+s.need));
    b.innerHTML=on?'<span style="display:block;width:84px;height:84px;border-radius:50%;border:3px dashed #C4D2C9;margin:0 auto"></span><span>Альбомда</span>':'<img src="'+s.img+'" alt="" style="transform:rotate('+s.r+'deg)"><span>'+(got?s.n:s.need)+'</span>';
    b.onclick=()=>{S.stuck=on?S.stuck.filter(x=>x!==i):S.stuck.concat([i]);save();renderAlbum()};sheet.appendChild(b);
  });
  const earned=STK.filter(s=>s.got()).length;$('#albCount').textContent=S.stuck.length+'/6'+(earned>S.stuck.length?' +'+(earned-S.stuck.length):'');$('.albtn').setAttribute('aria-label','Альбом: жапсырылғаны '+S.stuck.length+' / '+earned+' жиналғаны');
  const sp=$('.sheet p');sp.textContent=S.stuck.length===6?'Барлық жапсырма альбомда. Жарайсың!':earned>S.stuck.length?'Жапсыру үшін түрлі түсті жапсырманы бас.':'Сұр жапсырмаларды әлі жинау керек.';
}

/* homework */
function buildHw(){
  const prev=$('#hwPrev'),msg=$('#hwMsg');
  const saved=store.get('hw',null);if(saved){prev.src=saved;prev.hidden=false;msg.textContent='Фото сақталды. Оны мұғалімге көрсет.'}
  $('#hwFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');const sc=Math.min(1,900/Math.max(im.width,im.height));c.width=im.width*sc;c.height=im.height*sc;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const url=c.toDataURL('image/jpeg',.8);prev.src=url;prev.hidden=false;msg.textContent='Фото сақталды. Оны мұғалімге көрсет.';store.set('hw',url)};im.src=r.result};r.readAsDataURL(f)};
  const ex=$('#explain');ex.value=store.get('explain','');ex.oninput=()=>store.set('explain',ex.value);
  const a=$('#hwA'),b=$('#hwB'),res=$('#hwRes');const base=res.textContent;
  const upd=()=>{store.set('hwA',a.value);store.set('hwB',b.value);const x=+a.value,y=+b.value;if(a.value&&b.value&&y>0){res.textContent=x<y?'Өскін шығарған үрмебұршақ банкасында сіріңке ертерек сөнді, айырмасы: '+(y-x)+' с. Тұқым оттектің бір бөлігін тыныс алуға жұмсаған.':'Айырмашылық байқалмады. Кішірек банка алып, үрмебұршақты банканың үштен біріне дейін сал. Тұқымның өскенін және банканың тығыз жабылғанын тексер. Тәжірибені қайтала.'}else res.textContent=base};
  a.value=store.get('hwA','');b.value=store.get('hwB','');a.oninput=upd;b.oninput=upd;upd();
}

function renderTop(){const n=doneCount();$('#progTxt').textContent='Өтті: '+n+' / 5';$('#progShort').textContent=n+'/5';$('#progRole').setAttribute('aria-valuenow',n);$('#progBar').style.width=(n/5*100)+'%'}
function renderAll(){const ae=document.activeElement;let fid=null,fi=-1,ftxt=null;if(ae&&ae.tagName==='BUTTON'){const host=ae.closest('[id]');if(host){fid=host.id;fi=Array.from(host.querySelectorAll('button')).indexOf(ae);ftxt=ae.textContent}}
  renderAll0();
  if(fid){const host=document.getElementById(fid);if(host){const bs=Array.from(host.querySelectorAll('button'));const t=bs.find(b=>b.textContent===ftxt)||bs[fi];if(t&&document.activeElement!==t)t.focus({preventScroll:true})}}}
function renderAll0(){renderChecks();renderSort();renderUseQ();renderOrder();renderCase();renderMap();renderAlbum();renderTop();renderRefl()}

$$('#seedSeg button').forEach(b=>b.onclick=()=>seed(b.dataset.sd));
$$('#contSeg button').forEach(b=>b.onclick=()=>{ct=b.dataset.ct;renderExp()});
$$('#testSeg button').forEach(b=>b.onclick=()=>{ts=b.dataset.ts;renderExp()});
renderPred();seed('dry');buildX();renderX();renderExp();buildSim();renderSim();renderEnt();buildHw();
sel=Math.max(0,STOPS.findIndex((s,j)=>!stopDone(j+1)));if(sel<0)sel=0;
renderAll();
})();
