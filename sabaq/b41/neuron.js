/* AIDE урок 42: нейрон и нерв в глянцевом «желейном» стиле. window.NEU */
(function(){
const A=window.ANAT,T=A.T,{ELL,CAP,sdfMesh,sweep,fbm,sstep,jellify,lin}=A,V=(x,y,z)=>new T.Vector3(x,y,z);
const NV='#7C4DDB',SIG='#2EE6D6',MYE='#F2E7D3';
const N={};
function rnd(seed){let s=seed;return ()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}}
function jm(c,o){return jellify(new T.MeshPhysicalMaterial(Object.assign({color:lin(c),roughness:.16,clearcoat:1,clearcoatRoughness:.12},o||{})),{force:true,rim:.55,sss:.22})}
function tube(pts,r0,r1,mat,rad){const c=new T.CatmullRomCurve3(pts);return new T.Mesh(sweep(c,Math.max(10,pts.length*12),t=>{const r=r0+(r1-r0)*t;return [r,r]},rad||12),mat)}
function sigMat(){return new T.MeshBasicMaterial({color:lin(SIG),depthTest:false,transparent:true})}
function pulse(group,r){const m=new T.Mesh(new T.SphereGeometry(r||.8,18,12),sigMat());m.renderOrder=20;const h=new T.Mesh(new T.SphereGeometry((r||.8)*2.5,16,12),new T.MeshBasicMaterial({color:lin(SIG),transparent:true,opacity:.28,depthTest:false,depthWrite:false}));h.renderOrder=19;m.add(h);m.visible=false;group.add(m);return m}
N.pulse=pulse;N.jm=jm;N.tube=tube;

/* ---------------- НЕЙРОН ----------------
   тело в начале координат, аксон идёт вдоль +x на длину L */
N.neuron=function(opt){opt=opt||{};const g=new T.Group();const L=opt.L||74,R=rnd(opt.seed||7);
  const parts={dend:new T.Group(),soma:new T.Group(),nucleus:new T.Group(),axon:new T.Group(),myelin:new T.Group(),term:new T.Group()};
  Object.values(parts).forEach(p=>g.add(p));
  /* корни дендритов */
  const roots=[[-1,.15,.1],[-.7,.75,.25],[-.55,-.7,-.3],[.05,1,-.35],[-.1,-.95,.45],[-.6,.1,-.85],[-.45,.2,.9]].map(v=>V(...v).normalize());
  const S=[ELL([0,0,0],[6.2,5.4,5.4],2.4)];roots.forEach(d=>{const e=d.clone().multiplyScalar(9.5);S.push(CAP([0,0,0],[e.x,e.y,e.z],2.4,1.05,2.6))});
  S.push(CAP([3,0,0],[11,0,0],2.6,.75,2.4));
  const somaC=lin(opt.soma||'#A77BF2'),somaC2=lin('#8B5BE6');
  const sG=sdfMesh(S,[-13,-13,-13],[13,13,13],.34,(x,y,z,nx,ny,nz,c)=>{const f=fbm(x*.35,y*.35,z*.35);c.copy(somaC).lerp(somaC2,.35+.4*f)});
  const somaM=jm('#ffffff',{vertexColors:true,transparent:true,opacity:opt.somaOp||.82,depthWrite:false});somaM.color.setRGB(1,1,1);
  const soma=new T.Mesh(sG,somaM);soma.renderOrder=6;parts.soma.add(soma);
  /* ядро и ядрышко */
  const nuc=new T.Mesh(new T.SphereGeometry(2.6,32,24),jm('#4B2499'));nuc.position.set(-.6,.5,.2);nuc.renderOrder=5;parts.nucleus.add(nuc);
  const nl=new T.Mesh(new T.SphereGeometry(.8,16,12),jm('#2A1260'));nl.position.set(.5,1.1,1.6);nuc.add(nl);
  /* дендриты: ветвятся два раза */
  const dM=jm(opt.dend||'#B48BF5');const tips=[];const dCurves=[];
  function branch(p0,dir,len,r0,depth,path){const pts=[p0.clone()];let p=p0.clone(),d=dir.clone();const n=4;
    for(let i=1;i<=n;i++){d.add(V((R()-.5)*.5,(R()-.5)*.5,(R()-.5)*.5)).normalize();p=p.clone().add(d.clone().multiplyScalar(len/n));pts.push(p)}
    const r1=depth>0?r0*.62:r0*.18;parts.dend.add(tube(pts,r0,depth>0?r1:r0*.18,dM,10));const np=path.concat([pts]);
    if(depth>0){const k=depth===2?3:2;for(let j=0;j<k;j++){const nd=d.clone().add(V((R()-.5)*1.4,(R()-.5)*1.4,(R()-.5)*1.4)).normalize();branch(p,nd,len*.68,r1,depth-1,np)}}
    else{tips.push(p.clone());dCurves.push(np.flat())}}
  const TH=opt.th||1;roots.forEach(d=>branch(d.clone().multiplyScalar(9),d,opt.dl||11,1.15*TH,2,[]));
  /* аксон */
  const aPts=[];for(let i=0;i<=12;i++){const t=i/12;aPts.push(V(10+t*(L-10),-Math.sin(t*Math.PI)*4*(opt.bend==null?1:opt.bend)-t*2,Math.sin(t*2.2)*2.5))}
  const aC=new T.CatmullRomCurve3(aPts);const axM=jm('#9466F5');
  const ax=new T.Mesh(sweep(aC,160,t=>[.62*TH,.62*TH],12),axM);parts.axon.add(ax);
  /* миелиновая оболочка: участки с промежутками (перехваты) */
  const myM=jm(MYE,{roughness:.22});const nodes=[];const a0=.1,a1=.9,segN=opt.segN||8;const step=(a1-a0)/segN,gap=step*.16;
  for(let i=0;i<segN;i++){const s0=a0+i*step+gap/2,s1=s0+step-gap;nodes.push(s0-gap/2);
    const pts=[];for(let j=0;j<=10;j++)pts.push(aC.getPoint(s0+(s1-s0)*j/10));
    const seg=new T.Mesh(sweep(new T.CatmullRomCurve3(pts),40,t=>{const e=Math.min(1,Math.min(t,1-t)*7);const r=(.62+1.0*Math.sqrt(e))*TH;return [r,r]},16),myM);parts.myelin.add(seg)}
  nodes.push(a1);
  /* окончания аксона с утолщениями */
  const tM=jm('#C59BFF');const end=aC.getPoint(1),eDir=aC.getTangent(1);const termTips=[];
  for(let k=0;k<5;k++){const d=eDir.clone().add(V((R()-.5)*1.3,(R()-.5)*1.6,(R()-.5)*1.6)).normalize();const p1=end.clone().add(d.clone().multiplyScalar(3+R()*2)),p2=p1.clone().add(d.clone().add(V(0,(R()-.5)*.8,(R()-.5)*.8)).multiplyScalar(2.5+R()*1.5));
    parts.term.add(tube([end.clone().sub(eDir.clone().multiplyScalar(1)),p1,p2],.5*TH,.32*TH,tM,8));const kn=new T.Mesh(new T.SphereGeometry(1.05*TH,16,12),tM);kn.position.copy(p2);kn.scale.set(1,.85,1);parts.term.add(kn);termTips.push(p2)}
  if(opt.nomy)parts.myelin.visible=false;g.userData.lab={soma:V(1,3.8,3.2),nucleus:V(-.6,.5,2.8),dend:tips[2]||V(-18,6,0),axon:aC.getPoint(.07),myelin:aC.getPoint(a0+step*2.5).add(V(0,1.5,0)),term:termTips[0],hill:V(10,0,0)};
  return {group:g,parts,axon:aC,nodes,dCurve:new T.CatmullRomCurve3(dCurves[3]||dCurves[0]),tips,termTips,L,myM,axM}};

/* ---------------- ПРЯМОЙ АКСОН для симуляции скорости ---------------- */
N.axonLine=function(opt){opt=opt||{};const g=new T.Group();const L=opt.L||80,n=opt.segN||7;
  const ax=new T.Mesh(new T.CylinderGeometry(.6,.6,L,20,1),jm('#9466F5'));ax.rotation.z=Math.PI/2;g.add(ax);
  const my=new T.Group();g.add(my);const myM=jm(MYE,{roughness:.22});const step=L*.9/n,gap=step*.14;const nodesX=[];
  for(let i=0;i<n;i++){const x0=-L*.45+i*step+gap/2,x1=x0+step-gap;nodesX.push(x0-gap/2);const pts=[V(x0,0,0),V(x1,0,0)];
    const m=new T.Mesh(sweep(new T.CatmullRomCurve3(pts),30,t=>{const e=Math.min(1,Math.min(t,1-t)*7);const r=.6+1.15*Math.sqrt(e);return [r,r]},18),myM);my.add(m)}
  nodesX.push(L*.45);
  const glow=new T.Mesh(new T.CylinderGeometry(.95,.95,5,20,1,true),new T.MeshBasicMaterial({color:lin(SIG),transparent:true,opacity:.75,depthWrite:false}));glow.rotation.z=Math.PI/2;glow.renderOrder=12;glow.visible=false;g.add(glow);
  const p=pulse(g,1.1);
  return {group:g,myelin:my,nodesX,L,glow,p}};

/* ---------------- НЕРВ В РАЗРЕЗЕ ----------------
   идёт вдоль x; срез у +x: оболочка, пучки и волокна выступают ступеньками */
N.nerve=function(opt){opt=opt||{};const g=new T.Group();const R=rnd(opt.seed||3);const L=opt.L||46,RS=10.3;
  const parts={sheath:new T.Group(),bundles:new T.Group(),fibers:new T.Group(),vessel:new T.Group()};Object.values(parts).forEach(p=>g.add(p));
  const shM=jm('#EBC9B4',{transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide});
  const sh=new T.Mesh(new T.CylinderGeometry(RS,RS,L,48,1,true),shM);sh.rotation.z=Math.PI/2;sh.renderOrder=7;parts.sheath.add(sh);
  const ring=new T.Mesh(new T.RingGeometry(RS-1.1,RS,48),jm('#E2B79E',{side:T.DoubleSide}));ring.rotation.y=Math.PI/2;ring.position.x=L/2;parts.sheath.add(ring);
  const bC=[[0,0],[6.1,1.4],[-5.5,3.4],[-1.4,-6.2],[4.1,-5.3],[1.7,6.5]];const bR=[3.1,2.7,2.6,2.5,2.2,2.3];
  const bM=jm('#DDB59F',{transparent:true,opacity:.45,depthWrite:false,side:T.DoubleSide});
  const fM=jm(MYE,{roughness:.2}),cM=jm('#8A5BEF');const fibers=[];
  bC.forEach(([y,z],bi)=>{const br=bR[bi];const ext=3.5+bi%3*1.6;const bl=L+ext;
    const b=new T.Mesh(new T.CylinderGeometry(br,br,bl,32,1,true),bM);b.rotation.z=Math.PI/2;b.position.set(ext/2,y,z);b.renderOrder=8;parts.bundles.add(b);
    const cap=new T.Mesh(new T.RingGeometry(br-.35,br,32),jm('#D6A58C',{side:T.DoubleSide}));cap.rotation.y=Math.PI/2;cap.position.set(L/2+ext,y,z);parts.bundles.add(cap);
    const nf=Math.round(br*br*.9);for(let k=0;k<nf;k++){const a=k/nf*Math.PI*2*2.6,rr=(br-.9)*Math.sqrt((k+.5)/nf);const fy=y+Math.cos(a)*rr,fz=z+Math.sin(a)*rr;const fr=.42+R()*.22;const fe=ext+2+R()*5;
      const f=new T.Mesh(new T.CylinderGeometry(fr,fr,L+fe,14,1),fM);f.rotation.z=Math.PI/2;f.position.set(fe/2,fy,fz);parts.fibers.add(f);
      const core=new T.Mesh(new T.CircleGeometry(fr*.48,14),cM);core.rotation.y=Math.PI/2;core.position.set(L/2+fe+.02,fy,fz);parts.fibers.add(core);
      fibers.push({y:fy,z:fz,r:fr,x1:L/2+fe,m:f,type:(bi+k)%2?'motor':'sens'})}});
  const vs=new T.Mesh(new T.CylinderGeometry(1.1,1.1,L+1.5,18,1),jm('#C9463B'));vs.rotation.z=Math.PI/2;vs.position.set(.75,-6.2,-3.2);parts.vessel.add(vs);
  const vh=new T.Mesh(new T.CircleGeometry(.6,16),new T.MeshBasicMaterial({color:lin('#6E1E18')}));vh.rotation.y=Math.PI/2;vh.position.set(L/2+1.52,-6.2,-3.2);parts.vessel.add(vh);
  g.userData.lab={sheath:V(0,RS*.92,-RS*.38),bundle:V(L/2+ext0(),bC[2][0]+bR[2]*.7,bC[2][1]),fiber:V(L/2+6,bC[1][0],bC[1][1]),vessel:V(L/2,-6.2,-3.2),toCNS:V(-L/2,0,-RS),toPer:V(L/2+9,RS*.2,0)};
  function ext0(){return 3.5+2%3*1.6}
  return {group:g,parts,fibers,L,RS}};
window.NEU=N;
})();
