/* AIDE урок 49: сон. Тело, мышцы, кости и мозг — анатомический атлас BodyParts3D, упрощены и затенены для урока.
   Координаты: 1 единица = 10 см; x — к левой стороне тела, y — вверх, z — вперёд (лицо). */
(function(){
'use strict';
const {T,RM,lin}=LAB;const {need,mat,tissue,xray,shell,BS,mesh,ease,V,Pulse,setGlow,MM}=BRAIN;const S={};LAB.scenes=S;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));const sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const BLUE=0x2F8CFF,OR=0xFF7A1F,PALE=0xD8F4E8;
function ready(el){el.classList.add('ready');el.dispatchEvent(new Event('ready'))}
function fail(el){return e=>{console.error(e);el.classList.add('nogl1');el.dispatchEvent(new Event('fail'))}}
function ao1(g,v=1){g.setAttribute('ao',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(v),1));return g}
const C3=p=>new T.CatmullRomCurve3(p.map(a=>new T.Vector3(a[0]*MM,a[1]*MM,a[2]*MM)));
const lab=(st,t,o,p,dx,dy,mx,my,key,c,mt)=>{const l=st.label(t,o,V(...p).toArray(),dx,dy,key,c||'');l.mdx=mx;l.mdy=my;if(mt)l.mtext=mt;return l};
function lensCam(st,el,cam2){const lens=el.querySelector('.lens');st.after=()=>{if(!lens||lens.hidden||lens.classList.contains('off'))return;const w=lens.clientWidth,h=lens.clientHeight,x=lens.offsetLeft+lens.clientLeft,y=st.h-(lens.offsetTop+lens.clientTop)-h,r=st.r;if(cam2.aspect!==w/h){cam2.aspect=w/h;cam2.updateProjectionMatrix()}r.setScissorTest(true);r.setScissor(x,y,w,h);r.setViewport(x,y,w,h);r.render(st.scene,cam2);r.setScissorTest(false);r.setViewport(0,0,st.w,st.h)};return lens}
const lum=(c)=>new T.Color(c).convertSRGBToLinear();
const flat=(c,o=1,x={})=>{const m=new T.MeshBasicMaterial(Object.assign({color:lum(c),toneMapped:false,transparent:true,opacity:o,depthWrite:false},x));m.__h=true;return m};
function path(g,pts,color,r,op){const q=pts.getPointAt?pts:C3(pts),m=flat(color,op,{depthTest:false});const o=new T.Mesh(new T.TubeGeometry(q,90,r,8),m);o.renderOrder=15;o.frustumCulled=false;g.add(o);return{q,m,o,op}}
const glowS=(c,s,o=1,dt=true)=>{const m=new T.SpriteMaterial({map:LAB.glowTex(),color:lum(c),toneMapped:false,blending:T.AdditiveBlending,transparent:true,depthWrite:false,depthTest:dt,opacity:o});const q=new T.Sprite(m);q.scale.setScalar(s);return q};
class Later{constructor(){this.q=[]}add(s,f){if(RM)f();else this.q.push({s,f})}clear(){this.q=[]}step(dt){for(const a of this.q.slice()){a.s-=dt;if(a.s<=0){this.q.splice(this.q.indexOf(a),1);a.f()}}}}
/* кора, по которой идут волны: синие медленные или оранжевые быстрые; uFr подсвечивает лобную часть */
function waveCx(o={}){const m=mat('cortex',Object.assign({bump:.2},o));const W=m.userData.w={uT:{value:0},uSl:{value:0},uFa:{value:0},uFr:{value:0},uFd:{value:1},uFc:{value:lum(0xB79CFF)}};const f=m.onBeforeCompile;
 m.onBeforeCompile=s=>{f(s);Object.assign(s.uniforms,W);s.fragmentShader=s.fragmentShader.replace('uniform float uRimS','uniform float uT,uSl,uFa,uFr,uFd;uniform vec3 uFc;uniform float uRimS').replace('outgoingLight*=uDm;',`
  float wv=pow(.5+.5*sin(vLp.z*5.2+vLp.y*1.1+uT*2.6),3.);outgoingLight=mix(outgoingLight,outgoingLight*vec3(.26,.46,1.05),uSl*.86);outgoingLight=mix(outgoingLight,outgoingLight*vec3(.80,.27,.085),clamp(uFa,0.,1.)*.88);outgoingLight+=vec3(.05,.38,1.25)*wv*uSl*(.5+1.1*aoK);
  float nf1=n3(vLp*5.5+vec3(0.,uT*2.3,uT*1.7)),nf2=n3(vLp*11.-vec3(uT*3.1,0.,uT*2.2));outgoingLight+=vec3(1.10,.27,.02)*smoothstep(.44,.80,nf1*.6+nf2*.4+.10)*uFa*(.7+1.2*aoK);
  float frn=smoothstep(1.12,1.42,vLp.z+.25*(vLp.y-15.6));outgoingLight=mix(outgoingLight,outgoingLight*uFd,frn);outgoingLight+=uFc*frn*uFr*(.10+.35*aoK);
  outgoingLight*=uDm;`)};m.customProgramCacheKey=()=>'wave';return m}
const eyeM=()=>tissue(0xF4F1EA,{fold:0xB89A90,rough:.15,coat:1}),irM=()=>tissue(0x6A3A16,{fold:0x1A0A04,rough:.2,coat:1});
/* только левая половина: срез по середине */
function half(m){const f=m.onBeforeCompile;m.onBeforeCompile=q=>{f(q);q.fragmentShader=q.fragmentShader.replace('float aoK=','if(vLp.x<-.012)discard;\nfloat aoK=')};m.customProgramCacheKey=()=>'half';m.side=T.DoubleSide;return m}
function holder(st,c,k){const g=new T.Group();g.scale.setScalar(k);g.position.set(-c[0]*MM*k,-c[1]*MM*k,-c[2]*MM*k);st.root.add(g);return g}

/* сколько мелатонина в крови: h — час суток, ph — телефон перед сном до 23:30 (форма кривой примерная) */
function melatonin(h,ph){const x=h<12?h+24:h;const up=ph?sm(22.6,26.6,x)*.96:sm(20.4,24.6,x);return up*(1-sm(28.2,32.4,x))}
const daylight=h=>sm(5.6,8.2,h)*(1-sm(18.6,21,h));
LAB.mel=melatonin;LAB.daylight=daylight;

/* ================= 1. Часы в мозге ================= */
S.clock=function(el,cb){
 const st=new BS(el,{fov:27,rotY:1.40,auto:0,fw:3.9,rotRange:.42,fit:{cam:[.40,.13,7.9],tg:[.40,.13,0],cam2:[.50,-.02,12.4],tg2:[.50,-.12,0]}});el.classList.add('still');const api={st};let h=12,hv=12,ph=false;
 Promise.all([need('brain'),need('head'),need('cut'),need('org')]).then(([B,H,K,O])=>{
  const g=holder(st,[0,1520,80],1.22);api.g=g;
  const cutG=(G,f)=>{const p=G.attributes.position,a=G.index.array,o=[];for(let i=0;i<a.length;i+=3)if(!f(p,a[i])&&!f(p,a[i+1])&&!f(p,a[i+2]))o.push(a[i],a[i+1],a[i+2]);const q=G.clone();q.setIndex(o);return q};
  /* кожа у глаза вырезана, чтобы глаз было видно */
  g.add(shell(cutG(H.skin,(p,i)=>p.getX(i)>.14&&Math.hypot(p.getX(i)-.31,(p.getY(i)-15.18)*1.15,p.getZ(i)-1.55)<.21),xray(0x86BEE6,{k:1.15,p:2.3,b:.02}),12));
  const cx=waveCx();g.add(mesh(B.cortexL,cx),mesh(B.callosum,mat('callosum')));
  const nt=(c,f)=>tissue(c,{fold:f,rough:.4,coat:.5,bump:.06});
  g.add(mesh(K.thal,half(nt(0xD9B8C8,0x5A2A48))),mesh(B.mid,nt(0xE9D9B4,0x7A6436)),mesh(B.pons,nt(0xE6D2A6,0x7A6436)),mesh(B.med,nt(0xE9D9B4,0x7A6436)),mesh(B.cerebL,mat('cereb')),mesh(K.pit,nt(0xE0A89A,0x5A2A24)),shell(B.cordC,xray(0xF3E6BE,{k:.7,p:1.3,b:.06}),5));
  const hy=tissue(0xE7C2A0,{fold:0x7A4A2A,rough:.4,coat:.5,glow:0xFFF2C0});g.add(mesh(K.hyp,hy));
  const opM=tissue(0xF0DCA8,{fold:0x7A5A20,rough:.4,coat:.6,glow:0xFFF3B0});g.add(mesh(K.optL,opM),mesh(cutG(K.optR,(p,i)=>p.getZ(i)>1.10&&p.getX(i)<-.05),opM));
  const pin=new T.Group();const pinM=tissue(0x7FC9AE,{fold:0x0F4A3A,rough:.28,coat:.9,glow:0xC8FFE6});const pc=V(-.5,1544,65);pin.position.copy(pc);pin.scale.setScalar(1.25);const pm=mesh(K.pin,pinM);pm.position.copy(pc).negate();pm.renderOrder=13;pinM.depthTest=false;pinM.transparent=true;pin.add(pm);g.add(pin);const ph0=glowS(0x8CF0CC,.5,0,false);ph0.position.copy(pc);ph0.renderOrder=12;g.add(ph0);
  const eM=eyeM();g.add(mesh(O.sclL,eM),mesh(O.irisL,irM()));const pu0=new T.Mesh(ao1(new T.SphereGeometry(.027,20,14)),tissue(0x0A0605,{rough:.1,coat:1}));pu0.position.copy(V(29.6,1517.7,162.6));g.add(pu0);
  /* часы мозга: два узелка прямо над перекрёстом зрительных нервов */
  const scM=tissue(0xFFE9A0,{fold:0xB07A10,rough:.2,coat:1,glow:0xFFF6CF});const sc=new T.Mesh(ao1(new T.SphereGeometry(.030,24,18)),scM);sc.scale.set(.8,1.1,1);sc.position.copy(V(3,1546.5,104));g.add(sc);sc.renderOrder=16;const ring=new T.Mesh(new T.TorusGeometry(.062,.0045,10,48),flat(0xFFF1B8,.9,{depthTest:false}));ring.position.copy(sc.position);ring.rotation.y=Math.PI/2;ring.renderOrder=17;g.add(ring);const hand=new T.Mesh(new T.BoxGeometry(.004,.046,.007),flat(0xFFF1B8,.95,{depthTest:false}));hand.geometry.translate(0,.022,0);hand.renderOrder=17;hand.position.copy(sc.position);g.add(hand);const halo=glowS(0xFFE9A0,.34,.5,false);halo.position.copy(sc.position);halo.renderOrder=16;g.add(halo);
  const P1=path(g,[[30,1519,140],[26,1525,126],[14,1534,114],[4,1541,107],[3,1546,104]],0xFFE27A,.010,.9),P2=path(g,[[3,1547,103],[1,1556,97],[0,1563,86],[0,1561,74],[0,1549,66]],0xFFF1B8,.007,.55);
  /* солнце, луна, телефон */
  const sky=new T.Group();g.add(sky);const sun=new T.Mesh(new T.SphereGeometry(.15,40,28),flat(0xFFE08A));const sg=glowS(0xFFC24A,1.35,.6),moon=new T.Mesh(ao1(new T.SphereGeometry(.115,40,28)),tissue(0xDDE6EE,{fold:0x7C8A98,rough:.9,coat:0,bump:.9,env:.5,glow:0xCFE0F0})),mg=glowS(0x9FC4E8,.7,.35);setGlow(moon.material,.35);sky.add(sun,sg,moon,mg);
  const tel=new T.Group();{const body=new T.Mesh(ao1(new T.BoxGeometry(.36,.72,.035)),tissue(0x20262C,{fold:0x0A0D10,rough:.25,coat:1}));const scr=new T.Mesh(new T.PlaneGeometry(.325,.66),flat(0xEAF4FF));scr.position.z=.0185;tel.add(body,scr);[[0,.20,.26,.13,0x9DB4C8],[0,.02,.26,.15,0xB8C8D4],[-.06,-.14,.14,.04,0x8FA6BA],[-.03,-.21,.2,.04,0xA8BAC8]].forEach(a=>{const q=new T.Mesh(new T.PlaneGeometry(a[2],a[3]),flat(a[4]));q.position.set(a[0],a[1],.0195);tel.add(q)});tel.position.copy(V(30,1476,250));tel.rotation.order='YXZ';tel.rotation.set(-.35,Math.PI+.75,0)}
  const tg=glowS(0xDCEBFF,1.25,.7);tg.position.copy(V(30,1484,236));g.add(tel,tg);
  /* частицы света и капли мелатонина */
  const N=70;const lp=new T.BufferGeometry(),LP=new Float32Array(N*3);lp.setAttribute('position',new T.BufferAttribute(LP,3));const lm=new T.PointsMaterial({map:LAB.glowTex(),color:lum(0xFFE9A0),size:.17,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,toneMapped:false});lm.__h=true;const LPT=new T.Points(lp,lm);LPT.frustumCulled=false;LPT.renderOrder=14;g.add(LPT);const ls=[...Array(N)].map((_,i)=>({u:i/N,a:(i*.618)%1,b:(i*.377)%1}));
  const M=230,im=new T.InstancedMesh(ao1(new T.SphereGeometry(.0165,12,10)),(()=>{const m=new T.MeshPhysicalMaterial({color:lin(0x8FF0C8),roughness:.12,clearcoat:1,emissive:lin(0x2FC492),emissiveIntensity:.6,transparent:true,opacity:.95,depthTest:false});m.__h=true;return m})(),M);im.renderOrder=18;im.frustumCulled=false;g.add(im);
  const RT=[[[0,1545,64],[0,1556,50],[0,1580,34],[0,1612,40],[0,1634,70],[0,1640,110]],[[0,1545,64],[0,1538,50],[0,1522,30],[0,1496,24],[0,1462,34],[0,1420,40]],[[0,1545,64],[0,1566,62],[0,1590,78],[0,1598,112],[0,1580,146],[0,1552,156]],[[0,1545,64],[0,1534,66],[0,1510,62],[0,1480,60],[0,1450,56],[0,1418,52]],[[0,1545,64],[0,1552,40],[0,1556,8],[0,1540,-10],[0,1512,-6]]].map(C3);
  const dr=[...Array(M)].map((_,i)=>({r:RT[i%5],u:(i*.7549)%1,j:[((i*.618)%1-.5)*.30,((i*.377)%1-.6)*.22,((i*.271)%1-.5)*.24],k:i/M}));const D=new T.Object3D();
  const LE=lab(st,'Көз',g,[33,1507,152],56,78,24,70),LS=lab(st,'Ми сағаты',g,[3,1546,104],150,-96,74,-100),LPi=lab(st,'Эпифиз',g,[0,1545,63],-96,96,-34,104),LMe=lab(st,'Мелатонин',g,[0,1608,38],-70,-64,-24,-50),LT=lab(st,'Телефон',g,[30,1508,252],-6,-60,-4,-40);
  const pu=new Pulse(g,80);let t=0,nx=0,ml=0,da=1,te=0,E1=0;const eyeP=V(30,1518,166);
  st.update=dt=>{dt=dt>0?Math.min(dt,.1):0;t+=dt;let dh=h-hv;hv+=RM?dh:dh*Math.min(1,dt*7);const tph=ph&&(hv>20.4&&hv<23.5);da+=(daylight(hv)-da)*Math.min(1,dt*6);te+=((tph?1:0)-te)*Math.min(1,dt*6);if(RM){da=daylight(hv);te=tph?1:0}const m0=melatonin(hv,ph);ml+=(m0-ml)*(RM?1:Math.min(1,dt*3));
   const a=(hv-6)/14*Math.PI,cx0=.95,cy=15.15,R=1.08;sun.position.set(.30,cy+R*Math.sin(a)*.95,2.46+.22*(1-sm(.1,.6,Math.sin(a)))*(hv<12?1:0)-R*Math.cos(a)*.35*(hv<12?.35:1));const up=sm(-.12,.06,Math.sin(a));const vis=hv>5.4&&hv<20.8;sun.visible=sg.visible=vis;sun.material.opacity=vis?up:0;sg.material.opacity=.6*up;sg.position.copy(sun.position);sun.material.color.copy(lum(0xFFD668)).lerp(lum(0xFF8F4E),1-sm(.05,.55,Math.sin(a)));sg.material.color.copy(sun.material.color);
   const n=hv<12?hv+24:hv,b=(n-20)/10.5*Math.PI;const mv=n>20.2&&n<30.4;moon.visible=mg.visible=mv;moon.position.set(.30,cy+R*Math.sin(b)*.95,2.55-R*Math.cos(b)*.35);mg.position.copy(moon.position);
   tel.visible=tg.visible=te>.02;tel.scale.setScalar(Math.max(.01,te));tg.material.opacity=.7*te;
   const L=Math.max(da,te);const src=te>.3?V(30,1488,244):sun.position;const on=Math.floor(N*sm(.02,.7,L));lm.color.copy(lum(te>.3?0xDCEBFF:0xFFE9A0));for(let i=0;i<N;i++){const q=ls[i];q.u=(q.u+dt*.42)%1;const u=RM?(i/N):q.u;if(i>=on){LP[i*3+1]=-99;continue}const k=(1-u);LP[i*3]=src.x+(eyeP.x-src.x)*u+(q.a-.5)*.42*k;LP[i*3+1]=src.y+(eyeP.y-src.y)*u+(q.b-.5)*.42*k;LP[i*3+2]=src.z+(eyeP.z-src.z)*u}lp.attributes.position.needsUpdate=true;
   P1.m.opacity=.14+.8*L;setGlow(opM,.5*L);setGlow(scM,.35+.5*L);halo.material.opacity=.28+.4*L;P2.m.opacity=.12+.6*ml*(1-L);hand.rotation.x=hv/12*Math.PI*2;setGlow(pinM,.55*ml);ph0.material.opacity=.15+.75*ml;
   nx-=dt;if(nx<=0&&!RM){nx=.85;if(L>.15)pu.fire(P1.q,{c:0xFFEFA8,sp:.7,size:11,tail:8});else if(ml>.1)pu.fire(P2.q,{c:0xFFF6D8,sp:.5,size:10,tail:8})}
   const c=ml*M;for(let i=0;i<M;i++){const q=dr[i];q.u=(q.u+dt*.085)%1;const p=q.r.getPoint(q.u),s=cl(c-i,0,1)*(.65+.5*((i*.53)%1))*sm(0,.05,q.u)*(1-sm(.86,1,q.u)),w=sm(0,.35,q.u);D.position.set(p.x+q.j[0]*w+.12*w,p.y+q.j[1]*w,p.z+q.j[2]*w);D.scale.setScalar(Math.max(.0001,s));D.updateMatrix();im.setMatrixAt(i,D.matrix)}im.instanceMatrix.needsUpdate=true;
   LMe.show=ml>.25;LT.show=te>.5;pu.step(dt,st.h);if(Math.abs(dh)>.01||RM)st.dirty=true;E1=0};
  ready(el);st.start()}).catch(fail(el));
 api.set=(a,b)=>{h=a;ph=b;st.poke()};return api};

/* ================= 2. Два сна: всё тело ================= */
/* график ночи: [начало в минутах от засыпания, стадия]; 0 — не спит, 1 — неглубокий медленный, 2 — глубокий медленный, 3 — быстрый */
const NIGHT=[[0,1],[18,2],[66,1],[82,3],[92,1],[112,2],[150,1],[184,3],[200,1],[228,2],[248,1],[292,3],[314,1],[398,3],[426,1],[500,3],[532,1],[540,0]];
const stageAt=m=>{let s=1;for(const a of NIGHT)if(m>=a[0])s=a[1];return s};LAB.NIGHT=NIGHT;LAB.stageAt=stageAt;
S.night=function(el,cb){
 const st=new BS(el,{fov:26,rotY:0,auto:0,fw:12.4,rotRange:.35,fit:{cam:[11.2,9.0,20.2],tg:[.9,-.55,0],cam2:[19.4,18.2,14.4],tg2:[1.1,-.6,.2]}});const api={st};let s=1,first=true;
 Promise.all([need('mus'),need('org'),need('fig')]).then(([Mu,O,F])=>{
  const W=new T.Group();st.root.add(W);const g=new T.Group();/* тело лежит на спине: голова вправо, лицо вверх */g.matrixAutoUpdate=false;g.matrix.set(0,1,0,-8.2, 0,0,1,0, 1,0,0,0, 0,0,0,1);W.add(g);api.g=g;
  g.add(shell(F.skin,xray(0x86BEE6,{k:.62,p:2.4,b:.015}),14));
  /* мышцы: с головы и с левой стороны груди сняты, чтобы были видны мозг, сердце и лёгкие */
  const mm=tissue(0xC2403A,{ao:.5,fold:0x430C0B,rough:.4,coat:.55,bump:.18,rim:0xFFC2B0,rimS:.22,glow:0xFF8A4A});const f=mm.onBeforeCompile;mm.onBeforeCompile=q=>{f(q);q.fragmentShader=q.fragmentShader.replace('float aoK=',`if(vLp.y>14.72&&vLp.z>-.2)discard;if(vLp.y>14.9)discard;{float e=.10*n3(vLp*7.);if(vLp.y<13.75+e&&vLp.y>9.85-e&&vLp.x>-.18-e&&abs(vLp.x)<1.70+.5*e&&vLp.z>-.55)discard;}
float aoK=`)};mm.customProgramCacheKey=()=>'musc';g.add(mesh(Mu.mus,mm));
  const bM=mat('bone');g.add(mesh(O.limb,bM));g.add(shell(O.skull,xray(0xD6E4F0,{k:.55,p:1.7,b:.04}),5));g.add(shell(F.ribs,xray(0xE6EEF4,{k:.85,p:1.4,b:.09}),8));g.add(shell(F.spine,xray(0xD6E4F0,{k:.35,p:1.6,b:.04}),4));g.add(mesh(Mu.lum,bM));
  const cxM=waveCx();g.add(mesh(F.cxL,cxM),mesh(F.cxR,cxM),mesh(F.cer,mat('cereb')));const stM=tissue(0xF3E6BE,{fold:0x6A5326,rough:.4,coat:.5,glow:0xFFE2A0});g.add(mesh(F.stem,stM));
  const hM=mat('heart',{bump:.1,glow:0xFF6A5A}),luM=mat('lung',{bump:.12}),dM=tissue(0xC65A50,{fold:0x40100F,rough:.4,coat:.5,glow:0xFFB08A});const HG=new T.Group(),hc=V(20,1226,122);HG.position.copy(hc);const hm=mesh(O.heart,hM),vm=mesh(O.vessel,tissue(0xC8605A,{fold:0x4A1010,rough:.35,coat:.7}));hm.position.copy(hc).negate();HG.add(hm);g.add(HG,vm);
  const LG=[['lungL',60],['lungR',-60]].map(([k,x])=>{const G=new T.Group(),c=V(x,1235,60);G.position.copy(c);const q=k==='lungL'?shell(O[k],xray(0xF0A9A4,{k:.75,p:1.15,b:.10}),7):mesh(O[k],luM);q.position.copy(c).negate();G.add(q);g.add(G);return G});g.add(mesh(O.diaph,dM));
  /* глаза поворачиваются вокруг своих центров */
  const eM=eyeM(),iM=irM(),emM=tissue(0xC8504A,{fold:0x4A1010,rough:.4,coat:.6,bump:.12,glow:0xFF8A4A});const EY=[['L',29.1],['R',-30.5]].map(([k,x])=>{const G=new T.Group(),c=V(x,1518,151);G.position.copy(c);[['scl',eM],['iris',iM]].forEach(([n,m])=>{const q=mesh(O[n+k],m);q.position.copy(c).negate();G.add(q)});const p=new T.Mesh(ao1(new T.SphereGeometry(.030,20,14)),tissue(0x0A0605,{rough:.1,coat:1}));p.position.set((k==='L'?.5:-.5)*MM,0,.117);G.add(p);g.add(G);g.add(mesh(O['eom'+k],emM));return G});
  /* матрас и подушка */
  const cloth=(c,f)=>tissue(c,{fold:f,rough:.95,coat:0,bump:.10,env:.45,rimS:.06});
  const rb=(w,h,d,r,m,n=10)=>{const q=new T.BoxGeometry(w,h,d,60,n,40),p=q.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const a=new T.Vector3(cl(v.x,-w/2+r,w/2-r),cl(v.y,-h/2+r,h/2-r),cl(v.z,-d/2+r,d/2-r)),b=v.clone().sub(a);if(b.lengthSq()>1e-9)v.copy(a).add(b.setLength(r));if(v.y>h/2-.02&&m.q)v.y-=.07*(Math.pow(Math.abs(Math.sin(v.x*1.35)),.25)*-1+1)+.07*(Math.pow(Math.abs(Math.sin(v.z*1.35)),.25)*-1+1);p.setXYZ(i,v.x,v.y,v.z)}q.computeVertexNormals();return ao1(q)};
  const mtM=cloth(0x33506B,0x0C1826);const mt=new T.Mesh((()=>{mtM.q=1;const q=rb(18.4,1.15,7.4,.42,mtM);return q})(),mtM);mt.position.set(.1,-1.06,0);W.add(mt);
  {const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');[[60,48,62,22,.5],[128,48,70,30,.75],[186,48,44,36,.7]].forEach(([a,b,r,q,o])=>{x.save();x.translate(a,b);x.scale(1,q/r);const G=x.createRadialGradient(0,0,0,0,0,r);G.addColorStop(0,`rgba(4,10,20,${o})`);G.addColorStop(1,'rgba(4,10,20,0)');x.fillStyle=G;x.fillRect(-r,-r,2*r,2*r);x.restore()});const sh=new T.Mesh(new T.PlaneGeometry(17.5,6.2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false}));sh.material.__h=true;sh.rotation.x=-Math.PI/2;sh.position.set(-.5,-.455,0);W.add(sh)}
  const pl=new T.Mesh((()=>{const q=new T.SphereGeometry(1,64,40),p=q.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const e=.55,sg=a=>Math.sign(a)*Math.pow(Math.abs(a),e);x=sg(x)*1.35;z=sg(z)*2.5;y=sg(y)*.46;const d=((x-.0)/1.0)**2+(z/1.05)**2;if(y>0)y-=.30*Math.exp(-d*1.1);p.setXYZ(i,x,y,z)}q.computeVertexNormals();return ao1(q)})(),cloth(0x7C93AC,0x24364A));pl.position.set(7.15,-.34,0);W.add(pl);
  /* приказ мышцам: из мозга вниз; в быстром сне его останавливает ствол */
  const DN=C3([[0,1600,70],[2,1570,78],[0,1535,80],[0,1505,74],[0,1480,60]]),DN2=C3([[0,1480,60],[0,1450,61],[0,1406,69],[0,1361,60],[0,1321,46],[0,1268,31],[0,1210,28],[0,1156,36],[0,1102,50],[0,1044,68],[0,1015,72]]);const LEG=[1,-1].map(s=>C3([[0,1015,72],[46*s,950,56],[92*s,860,48],[104*s,760,58],[102*s,620,70],[90*s,470,60],[84*s,300,56],[80*s,110,62]]));
  const pD=path(g,DN,0xFFE9A8,.035,.5),pD2=path(g,DN2,0xFFE9A8,.030,.5);const stop=new T.Group();{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');x.beginPath();x.arc(80,80,74,0,7);x.fillStyle='#fff';x.fill();x.beginPath();x.arc(80,80,64,0,7);x.fillStyle='#D8232A';x.fill();x.fillStyle='#fff';x.fillRect(36,67,88,26);const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;const m=new T.SpriteMaterial({map:tx,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});m.__h=true;const q=new T.Sprite(m);q.scale.setScalar(.72);q.renderOrder=22;stop.add(q);stop.position.copy(V(0,1470,60))}g.add(stop);
  const L1=lab(st,'Ми',g,[34,1610,100],50,-70,20,-50),L2=lab(st,'Жүрек',g,[40,1226,170],-30,-108,44,-104),L3=lab(st,'Бұлшықеттер',g,[128,520,112],-30,-112,56,-64),L4=lab(st,'Көкет',g,[92,1082,128],-74,-70,-30,44),L5=lab(st,'Көз',g,[43,1519,154],-30,-84,22,-104);L4.show=true;
  const LStop=lab(st,'Ми діңі бұйрықты жібермейді',g,[0,1470,22],-30,128,-10,110,undefined,'k-mot','Бұйрық өтпейді');LStop.show=false;
  const pu=new Pulse(g,170);let t=0,A={sl:0,fa:0,off:0,wk:0},bp=0,hb=0,nx=.3,ex=0,ey=0,tx=0,ty=0,ns=0;const cR=lin(0xC2403A),cG=lin(0x66707A),cW=lin(0xC8514A),LGc=lin(0xC65A50);
  st.update=dt=>{dt=dt>0?Math.min(dt,.1):0;t+=dt;const k=RM?1:Math.min(1,dt*2.4);const sl=s===2?1:s===1?.5:0,fa=s===3?1:0,wk=s===0?1:0;A.sl+=(sl-A.sl)*k;A.fa+=(fa-A.fa)*k;A.off+=(fa-A.off)*k;A.wk+=(wk-A.wk)*k;
   const w=cxM.userData.w;w.uT.value=RM?1.3:t;w.uSl.value=.95*A.sl;w.uFa.value=1.05*A.fa+.45*A.wk;
   mm.color.copy(cR).lerp(cG,.88*A.off);setGlow(mm,.10*A.wk);mm.userData.u.uRimS.value=.22-.08*A.off;setGlow(dM,.75*A.off*(.6+.4*Math.sin(bp)));setGlow(emM,.8*A.off);
   /* дыхание и пульс: в медленном сне ровно и реже, в быстром неровно */
   const br=(s===3?14+4*Math.sin(t*.9)+3*Math.sin(t*2.3):s===2?11.5:s===1?13:16)/60*6.283;bp+=br*dt;const b=.5-.5*Math.cos(bp);LG.forEach(G=>G.scale.set(1+.035*b,1+.02*b,1+.07*b));
   const hr=(s===3?66+8*Math.sin(t*.7)+4*Math.sin(t*1.9):s===2?54:s===1?59:74)/60;hb=(hb+hr*dt)%1;const pk=Math.exp(-((hb-.12)**2)/.004)+.55*Math.exp(-((hb-.34)**2)/.006);HG.scale.setScalar(RM?1:1-.075*pk);setGlow(hM,RM?.15:.45*pk);
   /* глаза: в быстром сне скачут под веками */
   if(s===3&&!RM){ns-=dt;if(ns<=0){ns=.12+.5*Math.abs(Math.sin(t*7.7));tx=(Math.sin(t*13.1)>0?1:-1)*(.18+.30*Math.abs(Math.sin(t*5.3)));ty=.16*Math.sin(t*9.7)}}else{tx=.04*Math.sin(t*.4)*(s===1?3:1);ty=0}ex+=(tx-ex)*Math.min(1,dt*(s===3?26:3));ey+=(ty-ey)*Math.min(1,dt*(s===3?26:3));EY.forEach(G=>G.rotation.set(ey,ex,0));
   stop.visible=A.off>.05;stop.scale.setScalar((.6+.4*A.off+(RM?0:.05*Math.sin(t*5)*A.off))*(st.narrow?1.15:1));stop.children.forEach(q=>q.material.opacity=A.off);LStop.show=A.off>.6;L4.show=true;L5.show=!st.narrow;
   pD.m.opacity=.25+.3*A.fa+.3*A.wk;pD2.m.opacity=.35*(1-A.off)+.04;
   nx-=dt;if(nx<=0&&!RM){if(s===3){nx=.42;pu.fire(DN,{c:0xFFD9A8,sp:2.6,size:20,tail:9})}else if(s===0){nx=.8;pu.fire(DN,{c:0xFFF0C0,sp:3.4,size:20,tail:9,done:()=>pu.fire(DN2,{c:0xFFF0C0,sp:7,size:20,tail:11,done:()=>LEG.forEach(q=>pu.fire(q,{c:0xFFF0C0,sp:12,size:18,tail:10}))})})}else{nx=s===2?3.2:2.0;pu.fire(DN,{c:0xFFF0C0,sp:2,size:13,tail:7,done:()=>pu.fire(DN2,{c:0xFFF0C0,sp:4,size:12,tail:8})})}}
   pu.step(dt,st.h)};
  
  ready(el);st.start()}).catch(fail(el));
 api.set=q=>{s=q;st.poke()};return api};

/* ================= 3. Ночная смена: память ================= */
S.mem=function(el,cb){
 const st=new BS(el,{fov:27,rotY:-1.36,auto:0,fw:3.2,rotRange:.5,fit:{cam:[0,.22,7.0],tg:[0,.02,0],cam2:[0,.25,9.2],tg2:[0,0,0]}});const api={st};
 Promise.all([need('brain'),need('cut')]).then(([B,K])=>{
  const g=holder(st,[10,1560,78],1.55);api.g=g;const lt=new Later();
  const cx=xray(0xE9B7A8,{k:.30,p:1.3,b:.06});g.add(shell(B.cortexR,cx,2));g.add(shell(K.thal,xray(0xD9B8C8,{k:.45,p:1.3,b:.05}),3));const cb0=xray(0xF2A03F,{k:.55,p:1.4,b:.05});g.add(shell(B.cerebL,cb0,3),shell(B.cerebR,cb0,3));['mid','pons','med'].forEach(k=>g.add(shell(B[k],xray(0xE9D9B4,{k:.55,p:1.3,b:.06}),3)));
  /* ближнее полушарие стеклянное: складки видны, а внутрь можно заглянуть */
  const gx=xray(0xE9B7A8,{k:.95,p:1.15,b:.10}),G1=shell(B.cortexL,gx,9);g.add(G1);const wx=xray(0x3F9BFF,{k:0,p:1.0,b:.35});const wS=new T.Mesh(B.cortexL,wx);wS.renderOrder=10;wx.onBeforeCompile=()=>{};wx.vertexShader='varying vec3 vN,vV,vP;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';wx.uniforms.t={value:0};wx.fragmentShader='uniform vec3 c;uniform float p,k,b,t;varying vec3 vN,vV,vP;void main(){float f=1.-clamp(abs(dot(normalize(vN),normalize(vV))),0.,1.);float w=pow(.5+.5*sin(vP.z*5.2+vP.y*1.1+t*2.6),4.);float a=(b+pow(f,p))*k*w;gl_FragColor=vec4(c*a,a);}';wx.depthFunc=T.LessEqualDepth;g.add(wS);
  const hp=tissue(0xF0C24E,{fold:0x7A4A08,rough:.25,coat:1,bump:.08,glow:0xFFF0B8,rimS:.4});const hL=mesh(K.hipL,hp);hL.renderOrder=3;g.add(hL);const hR=mesh(K.hipR,tissue(0xB8923C,{fold:0x5A3408,rough:.35,coat:.7}));g.add(hR);const hh=glowS(0xFFE08A,1.0,.35,false);hh.position.copy(V(28,1540,80));hh.renderOrder=2;g.add(hh);
  /* десять слов: десять созвездий клеток в коре */
  const CT=[[0,1586,100],[0,1604,62],[0,1556,48],[0,1570,138],[0,1610,104],[0,1586,26],[0,1545,118],[0,1562,16],[0,1596,134],[0,1576,74]],N=10;
  const Wp=[];const nm=()=>{const m=new T.MeshPhysicalMaterial({color:lin(0xFFF3D0),roughness:.2,clearcoat:1,emissive:lin(0xFFE9B0),emissiveIntensity:.9,transparent:true,depthTest:false});m.__h=true;return m};const sg=ao1(new T.SphereGeometry(.026,18,14));
  /* точка на поверхности левого полушария по высоте и глубине */
  const cp=B.cortexL.attributes.position,surf=(y,z)=>{let x=0;for(let i=0;i<cp.count;i++){if(Math.abs(cp.getY(i)-y*MM)<.045&&Math.abs(cp.getZ(i)-z*MM)<.045)x=Math.max(x,cp.getX(i))}return Math.max(6,x/MM-1)};
  const Wd=CT.map((c,i)=>{const G=new T.Group();g.add(G);const m=nm(),pts=[[0,0,0]];for(let k=0;k<5;k++){const a=k*1.2566+i*.7,r=9.5+3*((i*k*.37)%1);pts.push([0,r*Math.sin(a),r*Math.cos(a)])}const P=pts.map(p=>V(surf(c[1]+p[1],c[2]+p[2]),c[1]+p[1],c[2]+p[2]));Wp.push(P[0]);P.forEach((p,k)=>{const o=new T.Mesh(sg,m);o.position.copy(p);o.scale.setScalar(k?.62:1);o.renderOrder=17;G.add(o)});
   const lmT=flat(0xBFE0FF,0,{depthTest:false,blending:T.AdditiveBlending});const ln=(a,b,r=.0062)=>{const o=new T.Mesh(new T.TubeGeometry(new T.LineCurve3(a,b),1,r,6),lmT);o.renderOrder=16;G.add(o)};for(let k=1;k<6;k++){ln(P[0],P[k]);ln(P[k],P[k%5+1],.0045)}
   const hA=K.hipL.attributes.position,hpP=(()=>{let z0=9,z1=-9;for(let k=0;k<hA.count;k++){const z=hA.getZ(k);z0=Math.min(z0,z);z1=Math.max(z1,z)}const zz=z0+(z1-z0)*(.08+.84*((i*3)%10)/9);let bk=0,bd=9,sg2=i%2?1:-1;for(let k=0;k<hA.count;k++){const d=Math.abs(hA.getZ(k)-zz)-sg2*.12*hA.getY(k)-.1*hA.getX(k);if(k===0||d<bd){bd=d;bk=k}}return new T.Vector3().fromBufferAttribute(hA,bk)})();const bead=new T.Mesh(sg,nm());bead.position.copy(hpP);bead.scale.setScalar(.6);bead.renderOrder=18;g.add(bead);
   const mid=hpP.clone().lerp(P[0],.5).add(new T.Vector3(.10,.12,0));const q=new T.CatmullRomCurve3([hpP,mid,P[0]]);const cm=flat(0xFFE9A8,0,{depthTest:false});const co=new T.Mesh(new T.TubeGeometry(q,30,.0055,6),cm);co.renderOrder=15;g.add(co);const gl=glowS(0x9FD0FF,.46,0,false);gl.position.copy(P[0]);gl.renderOrder=14;g.add(gl);
   return{m,lmT,bead,cm,q,gl,b:0,bT:0,l:0,lT:0,c:0,cT:0}});
  const IN=C3([[30,1512,170],[24,1530,128],[26,1546,90],[34,1552,40],[36,1548,24],[34,1540,50],[28,1538,78]]);
  lab(st,'Гиппокамп',g,[33,1536,92],-60,128,-20,120);lab(st,'Қыртыс',g,[39,1603,123],-70,-74,-24,-56);const LN=lab(st,'Берік байланыс',g,[Wp[1].x/MM,Wp[1].y/MM,Wp[1].z/MM],60,-84,10,-70);LN.show=false;
  const pu=new Pulse(g,240);let t=0,sw=0,swT=0,mode='empty',run=false,nx=0,ni=0;
  const put=()=>Wd.forEach((w,i)=>{w.b=w.bT;w.l=w.lT;w.c=w.cT});
  api.reset=()=>{if(run)return;lt.clear();Wd.forEach(w=>{w.bT=w.lT=w.cT=0});mode='empty';swT=0;st.poke()};
  api.again=()=>{if(run)return;lt.clear();Wd.forEach(w=>{w.bT=1;w.cT=.55;w.lT=.10});put();mode='learned'};
  api.learn=()=>{if(run)return;run=true;mode='learn';cb&&cb('start','learn');Wd.forEach((w,i)=>{lt.add(.15+i*.28,()=>{pu.fire(IN,{c:0xFFF6D8,sp:3.4,size:10,tail:9,done:()=>{w.bT=1;w.cT=.55;w.lT=.10;cb&&cb('word',i+1)}});if(RM){w.bT=1;w.cT=.55;w.lT=.1}})});lt.add(4.3,()=>{run=false;mode='learned';cb&&cb('end','learn')});st.poke()};
  api.sleep=()=>{if(run)return;run=true;mode='sleep';swT=1;cb&&cb('start','sleep');for(let r=0;r<3;r++)Wd.forEach((w,i)=>{lt.add(.7+r*2.0+i*.19,()=>{const ok=i<8;if(!RM)pu.fire(w.q,{c:0xBFE0FF,sp:1.5,size:10,tail:8});w.lT=ok?[.4,.7,1][r]:.16;if(r===2){w.cT=ok?.10:.06;w.bT=ok?.35:.12}})});lt.add(7.6,()=>{swT=0;run=false;mode='slept';cb&&cb('end','sleep')});st.poke()};
  api.wake=()=>{if(run)return;run=true;mode='wake';cb&&cb('start','wake');for(let k=0;k<20;k++)lt.add(.3+k*.32,()=>{if(!RM)pu.fire(IN,{c:0xFFB9C4,sp:4.5,size:9,tail:8});const w=Wd[(k*7)%10],i=(k*7)%10;if(i%2&&i!==1){w.lT=.02;w.cT=.03;w.bT=.10}else{w.lT=.30;w.cT=.3;w.bT=.6}});lt.add(7.2,()=>{run=false;mode='woke';cb&&cb('end','wake')});st.poke()};
  st.update=dt=>{dt=dt>0?Math.min(dt,.1):0;if(RM&&run)st.dirty=true;t+=dt;lt.step(dt);sw+=(swT-sw)*(RM?1:Math.min(1,dt*2));wx.uniforms.t.value=t;wx.uniforms.k.value=1.5*sw;gx.uniforms.k.value=.95-.2*sw;let sb=0;
   Wd.forEach((w,i)=>{const k=RM?1:Math.min(1,dt*3);w.b+=(w.bT-w.b)*k;w.l+=(w.lT-w.l)*k;w.c+=(w.cT-w.c)*k;sb+=w.b;w.bead.material.opacity=cl(w.b,0,1);w.bead.visible=w.b>.02;w.bead.scale.setScalar(.35+.4*w.b);w.cm.opacity=.75*w.c;w.m.opacity=cl(.07+w.l*1.2,0,1);w.m.emissiveIntensity=.2+1.1*w.l;w.lmT.opacity=cl(w.l*1.15,0,1);w.gl.material.opacity=.75*Math.max(0,w.l-.1)*(RM?1:.85+.15*Math.sin(t*2+i))});
   setGlow(hp,.10+.03*sb+(mode==='sleep'?.2:0));hh.material.opacity=.10+.018*sb;LN.show=Wd[1].l>.8;pu.step(dt,st.h)};
  api._go&&api._go();ready(el);st.start()}).catch(fail(el));
 api.learn=api.sleep=api.wake=api.reset=api.again=()=>{};return api};

/* ================= 4. Недосып: тормоз и тревога ================= */
S.lack=function(el,cb){
 const st=new BS(el,{fov:27,rotY:.42,auto:0,fw:3.6,rotRange:.55,fit:{cam:[0,.12,8.2],tg:[0,-.05,0],cam2:[0,.1,10.6],tg2:[0,-.1,0]}});const api={st};let hrs=9;
 Promise.all([need('brain'),need('head'),need('cut'),need('org')]).then(([B,H,K,O])=>{
  const g=holder(st,[0,1552,80],1.5);api.g=g;g.add(shell(H.skin,xray(0x86BEE6,{k:1.05,p:2.2,b:.02}),14));[H.base,H.jaw].forEach(k=>{const o=new T.Mesh(k,xray(0xD6E4F0,{k:.10,p:1.9,b:.0}));o.renderOrder=3;g.add(o)});
  /* полушария: лобная часть светится, остальное стеклянное */
  const gm=o=>{const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(0xE9B7A8)},f:{value:new T.Color(0xB79CFF)},k:{value:.9},q:{value:1},t:{value:0}},vertexShader:'varying vec3 vN,vV,vP;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform vec3 c,f;uniform float k,q,t;varying vec3 vN,vV,vP;void main(){float e=1.-clamp(abs(dot(normalize(vN),normalize(vV))),0.,1.);float fr=smoothstep(1.10,1.40,vP.z+.25*(vP.y-15.6));float a=(.07+pow(e,1.25))*k;float dm=1.-.75*fr*min(q,1.);vec3 o=c*a*dm+f*fr*((.26+1.15*pow(e,1.1))*q);float al=a*dm+fr*.4*q;gl_FragColor=vec4(o,al);}'});m.__h=true;return m};
  const cM=gm();g.add(shell(B.cortexL,cM,8),shell(B.cortexR,cM,8));const ob=xray(0xE9D9B4,{k:.8,p:1.2,b:.07});['mid','pons','med','cordC'].forEach(k=>g.add(shell(B[k],ob,3)));g.add(shell(K.thal,xray(0xD9B8C8,{k:.6,p:1.2,b:.06}),3));const cb0=xray(0xF2A03F,{k:.5,p:1.4,b:.05});g.add(shell(B.cerebL,cb0,3),shell(B.cerebR,cb0,3));
  const aM=tissue(0xF27A8C,{fold:0x5A0E1E,rough:.22,coat:1,glow:0xFF6A80,rimS:.5});const AG=[['amyL',24.5],['amyR',-26.5]].map(([k,x])=>{const G=new T.Group(),c=V(x,1538.5,98.5);G.position.copy(c);const q=mesh(K[k],aM);q.position.copy(c).negate();G.add(q);const h=glowS(0xFF6A80,.9,.2,false);h.renderOrder=12;G.add(h);G.h=h;g.add(G);return G});
  const PB=[1,-1].map(s=>path(g,[[18*s,1582,150],[22*s,1572,138],[25*s,1558,122],[25*s,1545,106],[24.5*s,1539,99]],0xB79CFF,.013,.8));
  const IN=[1,-1].map(s=>C3([[29*s,1518,148],[26*s,1528,128],[25*s,1535,110],[24.5*s,1538,100]])),OUT=C3([[0,1538,92],[0,1515,82],[0,1480,66],[0,1440,50],[0,1420,44]]);
  const L1=lab(st,'Маңдай қыртысы',g,[20,1600,150],70,-70,24,-70),L2=lab(st,'Бадамша',g,[25,1539,104],120,40,56,60);
  const pu=new Pulse(g,220);const lt=new Later();let t=0,al=0,alT=.12,br=1,run=false,peak=0;
  const tone=()=>sm(4,9,hrs);
  api.set=x=>{hrs=x;if(!run)alT=.12;st.poke()};
  /* листок с тройкой перед лицом */
  const pap=new T.Group();let pA=0,pT=0;{const c=document.createElement('canvas');c.width=300;c.height=380;const x=c.getContext('2d');x.fillStyle='#FBFCFF';x.fillRect(0,0,300,380);x.strokeStyle='#BFD2EA';x.lineWidth=2;for(let i=1;i<15;i++){x.beginPath();x.moveTo(0,i*26);x.lineTo(300,i*26);x.stroke()}x.strokeStyle='#E79AA4';x.beginPath();x.moveTo(40,0);x.lineTo(40,380);x.stroke();x.fillStyle='#33507E';for(let i=0;i<5;i++)x.fillRect(56,72+i*26,[190,150,205,120,170][i],5);x.fillStyle='#D8232A';x.font="900 170px 'Ysabeau Infant',sans-serif";x.textAlign='center';x.fillText('3',196,350);const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;const m=new T.MeshBasicMaterial({map:tx,side:T.DoubleSide,transparent:true,toneMapped:false});m.__h=true;const q=new T.Mesh(new T.PlaneGeometry(.40,.506),m);q.renderOrder=25;pap.add(q);pap.m=m;pap.position.copy(V(6,1486,214));pap.rotation.set(-.10,-.30,.05);pap.visible=false;g.add(pap)}
  api.fire=()=>{if(run)return;run=true;cb&&cb('start');const k=tone();for(let i=0;i<4;i++)lt.add(i*.16,()=>IN.forEach(q=>pu.fire(q,{c:0xFFD0D8,sp:1.1,size:10,tail:8})));
   lt.add(.75,()=>{alT=.55+.45*(1-k);peak=alT;cb&&cb('alarm',{v:alT})});const n=Math.round(2+7*k);for(let i=0;i<n;i++)lt.add(1.25+i*.15,()=>PB.forEach(p=>pu.fire(p.q,{c:0xE4D8FF,sp:1.1,size:6+8*k,tail:8})));
   lt.add(2.1,()=>{alT=k>.75?.16:k>.35?.45:.82;cb&&cb('brake',{k})});for(let i=0;i<5;i++)lt.add(1.0+i*.3,()=>{if(alT>.4)pu.fire(OUT,{c:0xFFB0BC,sp:2,size:11,tail:8})});
   lt.add(4.2,()=>{cb&&cb('end',{h:hrs,k});run=false});if(k>.35)lt.add(k>.75?4.6:8,()=>{if(!run){alT=.12;cb&&cb('calm')}});lt.add(0,()=>pT=1);lt.add(4.2,()=>pT=0);st.poke()};
  st.update=dt=>{dt=dt>0?Math.min(dt,.1):0;if(RM&&run)st.dirty=true;t+=dt;lt.step(dt);const k=tone();br+=(k-br)*(RM?1:Math.min(1,dt*3));al+=(alT-al)*(RM?1:Math.min(1,dt*5));cM.uniforms.q.value=.10+.95*br;PB.forEach(p=>p.m.opacity=.10+.75*br);setGlow(aM,.12+.75*al);AG.forEach(G=>{G.scale.setScalar(1+.55*al+(RM?0:.05*al*Math.sin(t*9)));G.h.material.opacity=.15+.45*al;G.h.scale.setScalar(.45+.75*al)});pA+=(pT-pA)*(RM?1:Math.min(1,dt*7));pap.visible=pA>.02;pap.position.y=(st.narrow?1464:1486)*MM;pap.m.opacity=pA;pap.scale.setScalar(.8+.2*pA);pu.step(dt,st.h)};
  ready(el);st.start()}).catch(fail(el));
 api.set=x=>{hrs=x};api.fire=()=>{};return api};
})();
