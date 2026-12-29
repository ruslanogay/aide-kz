/* AIDE урок 40 — типы нервной системы. Стеклянные тела и светящиеся нервные системы (three r128 + anat.js + move.js). */
(function(){
'use strict';
const A=window.ANAT,T=A.T,{lin,V,ELL,CAP,FN,sdfMesh,sweep,fbm,clamp,sstep}=A,MV=window.MOVE;
const N={};
const P3=p=>Array.isArray(p)?new T.Vector3(p[0],p[1],p[2]):p;
const NV='#7C4DDB',NV2='#B79CFF',SIG='#2EE6D6';
N.colors={nerve:NV,signal:SIG};
const nerveMat=()=>A.jellify(new T.MeshPhysicalMaterial({color:lin(NV),roughness:.25,clearcoat:1,clearcoatRoughness:.1,emissive:lin('#4A21B0')}),{force:true,rim:.5,sss:.2});
const sigMat=()=>new T.MeshBasicMaterial({color:lin(SIG),transparent:true,opacity:.95,depthTest:false});
N.nerveMat=nerveMat;
/* трубка-нерв по точкам */
function nerve(pts,r0,r1,mat){const c=new T.CatmullRomCurve3(pts.map(P3));return new T.Mesh(sweep(c,Math.max(8,pts.length*10),t=>{const r=r0+(r1==null?0:(r1-r0)*t);return [r,r]},10),mat)}
N.nerve=nerve;
/* стекло: тело становится прозрачным, контур светится */
function glassify(o,op,tint){o.traverse(q=>{if(!q.isMesh)return;const m=q.material;const g=A.jellify(new T.MeshPhysicalMaterial({vertexColors:!!m.vertexColors,color:m.vertexColors?new T.Color(1,1,1):(m.color?m.color.clone():lin('#ddd')),transparent:true,opacity:op,roughness:.08,clearcoat:1,clearcoatRoughness:.05,depthWrite:false,side:T.DoubleSide}),{force:true,rim:1.1,sss:.05});
  if(tint)g.color=lin(tint);q.material=g;q.renderOrder=8;q.castShadow=false})}
N.glassify=glassify;
/* бегущий импульс по кривой */
function pulse(group,r){const m=new T.Mesh(new T.SphereGeometry(r||.6,16,12),sigMat());m.renderOrder=20;const h=new T.Mesh(new T.SphereGeometry((r||.6)*2.4,16,12),new T.MeshBasicMaterial({color:lin(SIG),transparent:true,opacity:.25,depthTest:false,depthWrite:false}));h.renderOrder=19;m.add(h);m.visible=false;group.add(m);return m}
N.pulse=pulse;

/* ======================= ГИДРА: сетчатая (диффузная) нервная система ======================= */
N.hydra=function(opt){opt=opt||{};const g=new T.Group();const body=new T.Group();g.add(body);
  const H=24,R0=3.1;
  const P=[CAP([0,0,0],[0,H,0],R0,2.5,0),ELL([0,H+1.2,0],[2.6,2.2,2.6],1.2),ELL([0,-.6,0],[3.7,1.1,3.7],1.4),ELL([0,H*.45,0],[3.5,7,3.5],2.5)];
  const bG=sdfMesh(P,[-5,-3,-5],[5,H+5,5],.32,(x,y,z,nx,ny,nz,c)=>{let col=A.lin('#9CC77A');const f=fbm(x*.6,y*.6,z*.6);const bc=opt.col||[.24,.5,.15];c.setRGB(bc[0]+.08*f,bc[1]+.06*f,bc[2]);if(y>H+.5){c.setRGB(.74,.66,.42)}if(y<.6)c.setRGB(.66,.58,.38)});
  const bm=new T.Mesh(bG,A.jellify(new T.MeshPhysicalMaterial({vertexColors:true,transparent:true,opacity:opt.op||.42,roughness:.1,clearcoat:1,depthWrite:false,side:T.DoubleSide}),{force:true,rim:opt.rim||.7,sss:.15}));bm.renderOrder=8;body.add(bm);
  /* щупальца */
  const tentMat=A.jellify(new T.MeshPhysicalMaterial({color:lin(opt.tcol||'#A9D58A'),transparent:true,opacity:opt.top||.5,roughness:.1,clearcoat:1,depthWrite:false,side:T.DoubleSide}),{force:true,rim:opt.rim||1.0,sss:.15});
  const NT=6,tents=[];
  for(let k=0;k<NT;k++){const a=k/NT*Math.PI*2+.3;const ca=Math.cos(a),sa=Math.sin(a);const base=V(ca*1.9,H+1.3,sa*1.9);
    const pts=[base];for(let i=1;i<=7;i++){const t=i/7;const rr=1.9+t*17;const yy=H+1.3+Math.sin(t*1.6)*10-t*t*20;pts.push(V(ca*rr+Math.sin(t*5+k)*.6,yy,sa*rr+Math.cos(t*4+k)*.6))}
    const cv=new T.CatmullRomCurve3(pts);const tm=new T.Mesh(sweep(cv,60,t=>{const r=.62-.38*t;const kn=1+.12*Math.max(0,Math.sin(t*Math.PI*14));return [r*kn,r*kn]},10),tentMat);tm.renderOrder=8;
    const tg=new T.Group();tg.add(tm);body.add(tg);tents.push({tg,cv,pts})}
  /* нервная сеть: нейроны на теле и в щупальцах, каждый связан с соседями */
  const nodes=[];let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<150;i++){const y=-0.2+Math.pow(rnd(),.9)*(H+1.8);const a=rnd()*Math.PI*2;const r=(y>H?2.2*(1-(y-H)/2.4):y<.5?3.2:R0-(R0-2.5)*y/H+.9*Math.exp(-Math.pow((y-H*.45)/7,2)))*.93;nodes.push({p:V(Math.cos(a)*r,y,Math.sin(a)*r),tent:-1})}
  for(let k=0;k<NT;k++)for(let i=1;i<=9;i++){const t=i/9.5;const p=tents[k].cv.getPoint(t);nodes.push({p,tent:k})}
  const edges=[];const has=new Set();
  nodes.forEach((n,i)=>{const d=nodes.map((m,j)=>[j,n.p.distanceTo(m.p)]).filter(([j])=>j!==i).sort((a,b)=>a[1]-b[1]).slice(0,3);d.forEach(([j,dd])=>{if(dd>7)return;const key=i<j?i+'_'+j:j+'_'+i;if(has.has(key))return;has.add(key);edges.push([i,j])})});
  /* связность: основания щупалец к телу, отдельные островки сети к главной части */
  const NB=150;for(let k=0;k<NT;k++){const i0=NB+k*9;nodes.map((m,j)=>[j,nodes[i0].p.distanceTo(m.p)]).filter(([j])=>j<NB).sort((a,b)=>a[1]-b[1]).slice(0,2).forEach(([j])=>{edges.push([i0,j])})}
  {const par=nodes.map((_,i)=>i);const f=x=>par[x]===x?x:(par[x]=f(par[x]));edges.forEach(([i,j])=>{par[f(i)]=f(j)});
   for(let it=0;it<40;it++){const root=f(0);const out=nodes.map((_,i)=>i).filter(i=>f(i)!==root);if(!out.length)break;let best=null;out.forEach(i=>nodes.forEach((m,j)=>{if(f(j)===root){const d=nodes[i].p.distanceTo(m.p);if(!best||d<best[2])best=[i,j,d]}}));edges.push([best[0],best[1]]);par[f(best[0])]=f(best[1])}}
  const nm=nerveMat();nm.color.setRGB(1,1,1);nm.emissive.setRGB(.12,.05,.3);
  const nG=new T.InstancedMesh(new T.SphereGeometry(opt.nr||.34,12,8),nm,nodes.length);const eG=new T.InstancedMesh(new T.CylinderGeometry(.09,.09,1,6),nm,edges.length);
  nG.instanceColor=new T.InstancedBufferAttribute(new Float32Array(nodes.length*3),3);eG.instanceColor=new T.InstancedBufferAttribute(new Float32Array(edges.length*3),3);
  const net=new T.Group();net.add(nG);net.add(eG);body.add(net);nG.renderOrder=6;eG.renderOrder=6;
  const dm=new T.Object3D(),up=V(0,1,0),cBase=lin('#9466F5'),cHot=lin(SIG);
  function place(){nodes.forEach((n,i)=>{dm.position.copy(n.p);dm.scale.setScalar(1);dm.quaternion.identity();dm.updateMatrix();nG.setMatrixAt(i,dm.matrix)});
    edges.forEach(([i,j],k)=>{const a=nodes[i].p,b=nodes[j].p;dm.position.copy(a).add(b).multiplyScalar(.5);const d=b.clone().sub(a);dm.scale.set(1,d.length(),1);dm.quaternion.setFromUnitVectors(up,d.normalize());dm.updateMatrix();eG.setMatrixAt(k,dm.matrix)});
    nG.instanceMatrix.needsUpdate=true;eG.instanceMatrix.needsUpdate=true}
  place();
  /* расстояния по сети от точки касания (кончик щупальца 0) */
  const start=nodes.findIndex(n=>n.tent===0&&n.p.distanceTo(tents[0].cv.getPoint(.95))<2.5);
  const adj=nodes.map(()=>[]);edges.forEach(([i,j])=>{const d=nodes[i].p.distanceTo(nodes[j].p);adj[i].push([j,d]);adj[j].push([i,d])});
  const dist=nodes.map(()=>1e9);dist[start<0?nodes.length-1:start]=0;const q=[start<0?nodes.length-1:start];
  while(q.length){q.sort((a,b)=>dist[a]-dist[b]);const u=q.shift();adj[u].forEach(([v,d])=>{if(dist[u]+d<dist[v]){dist[v]=dist[u]+d;q.push(v)}})}
  const maxD=Math.max(...dist.filter(d=>d<1e9));
  const st={t:-1,dist,maxD,startP:nodes[start<0?nodes.length-1:start].p.clone()};
  function color(t,speed){const front=t*speed;const tmp=new T.Color();nodes.forEach((n,i)=>{const d=dist[i];const k=d<1e9?Math.max(0,1-Math.abs(front-d)/8)*(front>=d?1:0):0;const after=front>d?.45:0;tmp.copy(cBase).lerp(cHot,Math.min(1,k+after));if(k>.05)tmp.multiplyScalar(1+k*.8);nG.setColorAt(i,tmp);dm.position.copy(np(i));dm.quaternion.identity();const ss=1+k*1.3;dm.scale.set(ss/body.scale.x,ss/body.scale.y,ss/body.scale.z);dm.updateMatrix();nG.setMatrixAt(i,dm.matrix)});nG.instanceMatrix.needsUpdate=true;
    edges.forEach(([i,j],e)=>{const d=(dist[i]+dist[j])/2;const k=Math.max(0,1-Math.abs(front-d)/8)*(front>=d?1:0);const after=front>d?.4:0;tmp.copy(cBase).lerp(cHot,Math.min(1,k+after));eG.setColorAt(e,tmp)});nG.instanceColor.needsUpdate=true;eG.instanceColor.needsUpdate=true}
  /* t — сек. после касания (или -1). speed — ед./с. Возвращает долю охваченной сети и сжатие */
  /* сжатие щупалец к основанию: TS=1 — вытянуты, 0.2 — бугорки */
  let TS=1;const np=i=>{const nd=nodes[i];if(nd.tent<0||TS===1)return nd.p;const b=tents[nd.tent].pts[0];return b.clone().add(nd.p.clone().sub(b).multiplyScalar(TS))};
  function setTS(v){if(Math.abs(v-TS)<1e-3)return;TS=v;tents.forEach(o=>{o.tg.position.copy(o.pts[0]).multiplyScalar(1-TS);o.tg.scale.setScalar(TS)});
    edges.forEach(([i,j],k)=>{const a=np(i),b=np(j);dm.position.copy(a).add(b).multiplyScalar(.5);const d=b.clone().sub(a);dm.scale.set(1,Math.max(1e-3,d.length()),1);dm.quaternion.setFromUnitVectors(up,d.normalize());dm.updateMatrix();eG.setMatrixAt(k,dm.matrix)});eG.instanceMatrix.needsUpdate=true}
  color(-1,1);
  function update(t,speed){speed=speed||30;if(t<0){setTS(1);body.scale.set(1,1,1);color(-1,1);return {cover:0,squeeze:0}}
    const cover=Math.min(1,t*speed/maxD);const tc=maxD/speed;const sq=t<tc?sstep(.35,1,cover)*.5:Math.max(0,.5*(1-sstep(tc+1.6,tc+3.6,t)));
    setTS(1-sq*1.6);body.scale.set(1+sq*.8,1-sq*1.2,1+sq*.8);color(t,speed);return {cover,squeeze:sq}}
  g.userData.lab={net:V(R0*.9,H*.55,1.2),tent:tents[0].cv.getPoint(.7),mouth:V(0,H+3,0),foot:V(2.5,-.4,1.6),body:V(-R0,H*.4,0)};
  return {group:g,update,state:st,tents,body,maxD}};

/* ======================= ДОЖДЕВОЙ ЧЕРВЬ: брюшная нервная цепочка ======================= */
N.wormNS=function(opt){opt=opt||{};const w=MV.worm({n:46});const g=new T.Group();g.add(w.group);
  const geo=w.update(1.3,{layers:'nerve',calm:true});const {xc,Rs,Ls}=geo;const NN=xc.length;
  const nm=nerveMat();const ns=new T.Group();w.group.add(ns);
  const gang=[];for(let i=3;i<NN-1;i++){const r=Rs[i];const p=V(xc[i],r*.42,0);const m=new T.Mesh(new T.SphereGeometry(1,16,12),nm);m.scale.set(Math.min(.62,Ls[i]*.28),.38,.5);m.position.copy(p);ns.add(m);gang.push({m,p,i});
    [1,-1].forEach(s=>ns.add(nerve([p,V(xc[i],r*.55,s*r*.6),V(xc[i]-.2,r*1.0,s*r*.85)],.09,.05,nm)))}
  const chain=nerve(gang.map(o=>o.p),.2,.2,nm);ns.add(chain);
  /* окологлоточное кольцо и надглоточный узел (головной мозг червя) */
  const r1=Rs[2],x1=xc[2],BY=r1*1.3;const br=new T.Mesh(new T.SphereGeometry(1,16,12),nm);br.scale.set(.6,.42,.75);br.position.set(x1,BY,0);ns.add(br);
  [1,-1].forEach(s=>ns.add(nerve([V(x1,BY,s*.4),V(x1+.1,r1*1.0,s*r1*.62),V(xc[3],Rs[3]*.42,s*.15)],.14,.14,nm)));
  /* глотка — ориентир: кольцо охватывает её */
  {const ph=[];for(let i=1;i<=7;i++)ph.push(V(xc[i],Rs[i]*1.0,0));const pm=new T.MeshPhysicalMaterial({color:lin('#E7A59A'),transparent:true,opacity:.5,roughness:.3,clearcoat:.6,depthWrite:false});const tb=new T.Mesh(sweep(new T.CatmullRomCurve3(ph),40,t=>[r1*.26*(t<.1?.6+t*4:1),r1*.26*(t<.1?.6+t*4:1)],10),pm);tb.renderOrder=7;ns.add(tb);g.userData.phar=V(xc[5],Rs[5]*1.0,Rs[5]*.3)}
  const pts=[V(x1,BY,0),...gang.map(o=>o.p)];
  const pul=[pulse(g,1.25),pulse(g,.42)];pul[1].visible=false;
  const hot=new T.Color('#2EE6D6'),cold=new T.Color(0,0,0);gang.forEach(o=>{o.m.material=nm.clone();o.m.material.userData.e0=o.m.material.emissive.clone()});
  const gOrder=from=>from==='tail'?gang.slice().reverse():gang;
  function update(t,from){/* from: 'head' | 'tail'; t — сек. после касания */
    const path=from==='tail'?pts.slice().reverse():pts;const L=path.length-1;const sp=14;// ганглиев в секунду
    if(t<0){pul.forEach(p=>p.visible=false);gang.forEach(o=>o.m.material.emissive.copy(o.m.material.userData.e0));g.scale.set(1,1,1);return 0}
    const f=t*sp;const k=Math.min(L,f);const i0=Math.floor(k),fr=k-i0;const a=path[i0],b=path[Math.min(L,i0+1)];
    const pos=a.clone().lerp(b,fr);pul[0].visible=f<L+2;w.group.updateMatrix();pul[0].position.copy(pos.applyMatrix4(w.group.matrix));
    const done=Math.min(1,f/L);gOrder(from).forEach((o,j)=>{const since=(f-(j+1))/sp;const k=since<0?0:Math.max(.35,1-since*.6);o.m.material.emissive.copy(o.m.material.userData.e0).lerp(hot,k);o.m.scale.multiplyScalar(1)});const sq=t>L/sp?Math.max(0,.18*(1-sstep(L/sp+.6,L/sp+1.8,t))):0;w.group.scale.set(1-sq,1+sq*.8,1+sq*.8);return done}
  g.userData.lab={phar:()=>w.group.localToWorld(g.userData.phar.clone()),brain:()=>w.group.localToWorld(V(x1,BY+r1*.1,0)),chain:()=>w.group.localToWorld(gang[Math.floor(gang.length*.5)].p.clone()),gang:()=>w.group.localToWorld(gang[Math.floor(gang.length*.08)].p.clone()),ring:()=>w.group.localToWorld(V(x1+.1,r1*1.0,r1*.62))};
  return {group:g,worm:w,update,head:V(x1,r1,0),tail:V(xc[NN-1],Rs[NN-1],0)}};

/* ======================= САРАНЧА: головной мозг и брюшная цепочка узлов ======================= */
N.locustNS=function(opt){opt=opt||{};const lc=MV.locust({pose:'rest',h:opt.h||.22});const P=lc.userData.parts;glassify(P.body,opt.op||.15,'#DDEBD0');if(P.hind)glassify(P.hind,.42,'#B9B46E');if(P.legs)glassify(P.legs,.3,'#C8CF98');
  /* пищевод — ориентир: мозг над ним, подглоточный узел под ним */
  {const pm=new T.MeshPhysicalMaterial({color:lin('#E7A59A'),transparent:true,opacity:.55,roughness:.3,clearcoat:.6,depthWrite:false});const tb=new T.Mesh(sweep(new T.CatmullRomCurve3([V(23.6,-2.6,0),V(22.2,1.6,0),V(19.5,2.3,0),V(15,1.6,0),V(9,1.2,0)]),40,t=>[.62,.62],10),pm);tb.renderOrder=7;P.body.add(tb)}
  const nm=nerveMat();const ns={};const mk=()=>{const g=new T.Group();P.body.add(g);return g};
  const E=(c,r)=>{const m=new T.Mesh(new T.SphereGeometry(1,18,12),nm);m.scale.set(r[0],r[1],r[2]);m.position.set(c[0],c[1],c[2]);return m};
  ns.brain=mk();[1,-1].forEach(s=>{ns.brain.add(E([20.6,5.3,s*1.25],[1.7,1.55,1.3]));ns.brain.add(E([21,5.0,s*3.0],[.9,1.1,1.2]));
    ns.brain.add(nerve([V(21.6,6.2,s*1.1),V(22.8,6.6,s*1.25),V(23.3,6.4,s*1.3)],.22,.15,nm))});
  ns.sub=mk();ns.sub.add(E([21.6,-1.4,0],[1.6,1.15,1.45]));[1,-1].forEach(s=>ns.sub.add(nerve([V(20.8,4.0,s*1.0),V(21.4,1.4,s*1.3),V(21.6,-.6,s*.7)],.25,.25,nm)));
  ns.sub.add(nerve([V(23.5,-2.2,0),V(24.4,-3.4,.6)],.16,.12,nm));
  const tg=[[14.6,-2.6,1.15],[10.0,-3.0,1.2],[5.8,-2.8,1.5]];
  ns.thor=mk();tg.forEach(c=>ns.thor.add(E(c,[c[2]*1.15,1.0,1.3])));
  const chainPts=[V(21.6,-1.6,0),V(18,-2.4,0),...tg.map(c=>V(c[0],c[1],0))];
  [.34,-.34].forEach(z=>ns.thor.add(nerve(chainPts.map(p=>p.clone().setZ(z)),.22,.22,nm)));
  const ag=[];for(let i=0;i<4;i++)ag.push([-1.2-i*5.2,-2.0+i*.2]);ag.push([-23.2,-1.3]);
  ns.abd=mk();ag.forEach((c,i)=>ns.abd.add(E([c[0],c[1],0],[i===4?.95:.7,.55,.7])));
  const abPts=[V(5.8,-2.8,0),...ag.map(c=>V(c[0],c[1],0))];[.26,-.26].forEach(z=>ns.abd.add(nerve(abPts.map(p=>p.clone().setZ(z)),.16,.16,nm)));
  ns.legn=mk();const legH=[[15.4,-2.4,2.6],[10.4,-2.8,3.0],[5.4,-2.0,3.7]];
  legH.forEach((h,i)=>[1,-1].forEach(s=>{const c=tg[i];ns.legn.add(nerve([V(c[0],c[1],s*.8),V((c[0]+h[0])/2,c[1]-.6,s*2.0),V(h[0],h[1]-.6,s*h[2]),V(h[0]+(i===2?-3:1.5),h[1]-(i===2?-.5:2.5),s*(h[2]+1.2))],.17,.1,nm))}));
  /* в разборе: что двигать вместе */
  const shell=new T.Group();['head','pronotum','thorax','abdomen','wingsF','legs','hind'].forEach(k=>{});
  const lab={brain:V(20.6,7.1,1.6),sub:V(21.6,-2.4,1.2),thor:V(10,-3.6,1.1),abd:V(-2,-2.6,.8),legn:V(10.4,-4.2,3.4),shell:V(-14,4.5,3.6)};
  /* путь импульса: от лапы задней ноги до грудного узла и к мозгу */
  return {group:lc,parts:P,ns,lab,chain:[...chainPts,...abPts.slice(1)]}};

/* ======================= ТУШКАНЧИК: головной и спинной мозг ======================= */
N.jerboaNS=function(opt){opt=opt||{};const jb=MV.jerboa({});glassify(jb,opt.op||.2,'#F6EBDB');const nm=nerveMat();const ns=new T.Group();jb.add(ns);
  /* головной мозг: полушария, мозжечок, ствол */
  const bP=[ELL([60,27.5,3.0],[8.2,6.2,4.0],0),ELL([60,27.5,-3.0],[8.2,6.2,4.0],0),ELL([50.8,25.2,0],[3.4,4.2,6.2],1.8),CAP([52,22,0],[46.5,19.2,0],2.4,2.0,1.6),ELL([66.5,24.5,0],[2.4,1.8,3.2],1.2)];
  const bG=sdfMesh(bP,[40,14,-9],[72,36,9],.3,(x,y,z,nx,ny,nz,c)=>{const gy=Math.abs(Math.sin(x*1.6+Math.sin(y*1.3)*1.4+z*.6));let k=sstep(.75,.95,gy)*(x<51?1:0);if(Math.abs(z)<.35&&x>52)k=1;const base=lin(x<54?'#9F7BEA':'#8E67E2');c.setRGB(base.r*(1-.35*k),base.g*(1-.35*k),base.b*(1-.25*k))});
  const brain=new T.Mesh(bG,A.jellify(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:1,clearcoatRoughness:.12}),{force:true,rim:.45,sss:.22}));ns.add(brain);{const sk=new T.Mesh(new T.SphereGeometry(1,40,28),A.jellify(new T.MeshPhysicalMaterial({color:lin('#F3E7D2'),transparent:true,opacity:.24,roughness:.15,clearcoat:1,depthWrite:false,side:T.DoubleSide}),{force:true,rim:.9,sss:.05}));sk.scale.set(19,13,11.5);sk.position.set(57,25,0);sk.renderOrder=9;ns.add(sk)}
  /* спинной мозг в позвоночнике */
  const sc=[V(46.5,19.2,0),V(38,21.5,0),V(24,23.5,0),V(8,23.5,0),V(-8,21,0),V(-22,15,0),V(-33,7,0),V(-40,1,0)];const cord=nerve(sc,1.25,.7,nm);ns.add(cord);
  const cv=new T.CatmullRomCurve3(sc);const vert=new T.Group();ns.add(vert);const bone=A.jellify(new T.MeshPhysicalMaterial({color:lin('#F1E7D2'),transparent:true,opacity:.55,roughness:.3,clearcoat:1,depthWrite:false}),{force:true,rim:.5,sss:.1});
  for(let i=0;i<26;i++){const t=.02+i/26*.96;const p=cv.getPoint(t),tn=cv.getTangent(t);const r=new T.Mesh(new T.CylinderGeometry(2.6-1.0*t,2.6-1.0*t,1.7,16,1,true),bone);r.position.copy(p);r.quaternion.setFromUnitVectors(V(0,1,0),tn);r.renderOrder=7;vert.add(r)}
  /* нервы к лапам (сторона +z) */
  const z=18.5;const legN=[V(-12,19,1.5),V(-17,8,z*.6),V(-20,-10,z),V(-13,-34,z),V(-50,-58,z),V(-88,-64,z),V(-96,-66,z)];ns.add(nerve(legN,.8,.4,nm));
  const legM=[V(-12,19,-1.5),V(-17,8,-z*.6),V(-20,-10,-z),V(-13,-34,-z),V(-50,-58,-z),V(-88,-64,-z)];ns.add(nerve(legM,.8,.4,nm));
  [1,-1].forEach(s=>ns.add(nerve([V(32,22,s*1.2),V(36,4,s*8),V(42,-14,s*9.5),V(46,-22,s*10)],.6,.35,nm)));
  /* мышца бедра, которая вспыхивает в рефлексе */
  const mus=new T.Mesh(new T.SphereGeometry(1,24,16),A.jellify(new T.MeshPhysicalMaterial({color:lin('#D9603B'),transparent:true,opacity:.55,roughness:.35,clearcoat:1,emissive:lin('#000000')}),{force:true,rim:.4,sss:.2}));
  mus.scale.set(11,7,5);mus.position.set(-19,-17,z-2);mus.rotation.z=-1.1;mus.renderOrder=9;jb.add(mus);
  const sens=legN.slice().reverse();// от лапы к спинному мозгу
  const upCord=[V(-12,19,0),V(-8,21,0),V(8,23.5,0),V(24,23.5,0),V(38,21.5,0),V(46.5,19.2,0),V(52,23,0)];
  const lab={brain:V(60,35.5,4),cord:V(-40,1.5,1.2),vert:V(-8,23.5,2.2),nerve:V(-16,-30,z+1),paw:V(-92,-67,z),muscle:V(-19,-12,z+2)};
  /* сердце и нерв к нему (урок 42: регуляция работы органов) */
  const HP=opt.hp||[24,-4,0];const heart=new T.Group();{const hm=A.jellify(new T.MeshPhysicalMaterial({color:lin('#D9473C'),roughness:.2,clearcoat:1}),{force:true,rim:.5,sss:.3});
    [[0,0,0,5.2,6,4.6],[-1.8,2.6,1.4,3.2,3.4,3],[1.6,2.8,-.6,2.8,3,2.6]].forEach(([x,y,z,a,b,c])=>{const s=new T.Mesh(new T.SphereGeometry(1,28,20),hm);s.scale.set(a,b,c);s.position.set(x,y,z);heart.add(s)});
    heart.position.set(...HP);heart.rotation.z=-.5;heart.scale.setScalar(opt.hs||1.55);jb.add(heart)}
  const eyeNM=nerveMat(),hrtNM=nerveMat();
  const hN=[V(31,15.6,1.2),V(30.5,10,2.6),V(29,4,3.6),V(HP[0]+3,HP[1]+3,3)];ns.add(nerve(hN,.36,.32,hrtNM));const hPath=[V(52,24,0),V(46,19.5,.3),V(40,17.6,.5),V(34,16.4,.8),...hN];
  const eyeM=A.jellify(new T.MeshPhysicalMaterial({color:lin('#1A120C'),roughness:.15,clearcoat:1}),{force:true,rim:.3,sss:0});[1,-1].forEach(s=>{const e=new T.Mesh(new T.SphereGeometry(4.5,24,18),eyeM);e.scale.set(1,1.05,.8);e.position.set(66.5,29,s*12.8);e.renderOrder=11;jb.add(e)});
  const eN=[V(64.6,29.4,9.6),V(62.6,31,6),V(60.5,32.8,2)];ns.add(nerve(eN,.36,.32,eyeNM));const eyeP=[66.5,29,12.8];
  lab.heart=V(HP[0]-6,HP[1]-6,HP[2]+6);lab.eye=V(66.5,32,14);lab.brainE=V(62,39.5,5);
  return {group:jb,ns,brain,cord,mus,lab,heart,eyeNM,hrtNM,paths:{sens,motor:legN.slice(0,4),up:upCord,down:upCord.slice().reverse(),heart:hPath,eye:eN}}};

window.NERVE=N;
})();
