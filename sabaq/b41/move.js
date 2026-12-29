/* AIDE урок 39 — органы движения животных. Глянцевые («желейные») 3D-модели поверх anat.js (three r128).
   Единица — миллиметр. Ось тела x (голова на +x), вверх +y, бока ±z. */
(function(){
'use strict';
const A=window.ANAT,T=A.T,{lin,V,ELL,SPH,CAP,FN,sdfEval,sdfMesh,sweep,mergeG,fbm,worley,clamp,sstep}=A;
const M={};
const P3=p=>Array.isArray(p)?new T.Vector3(p[0],p[1],p[2]):p;
const gl=(c,o,j)=>A.jellify(new T.MeshPhysicalMaterial(Object.assign({color:lin(c),roughness:.28,clearcoat:1,clearcoatRoughness:.08},o||{})),Object.assign({force:true,rim:.28,sss:.07},j||{}));
const vcm=(o,j)=>A.jellify(new T.MeshPhysicalMaterial(Object.assign({vertexColors:true,roughness:.32,clearcoat:1,clearcoatRoughness:.1},o||{})),Object.assign({force:true,rim:.26,sss:.06},j||{}));
const C3=h=>{const c=lin(h);return [c.r,c.g,c.b]};
const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const setc=(c,a)=>c.setRGB(a[0],a[1],a[2]);
M.gl=gl;M.vcm=vcm;

/* стержень с профилем радиуса и сплюснутым сечением (flat<1 — сплюснут по оси w) */
function spindle(a,b,rFn,flat,upHint,k,sub){a=P3(a);b=P3(b);const ax=new T.Vector3().subVectors(b,a);const L=ax.length();ax.normalize();
  const up=P3(upHint||[0,1,0]).clone();let u=up.addScaledVector(ax,-up.dot(ax));if(u.lengthSq()<1e-6)u=new T.Vector3(0,0,1);u.normalize();const w=new T.Vector3().crossVectors(ax,u);
  flat=flat||1;
  return {k,sub,_ax:ax,_u:u,_w:w,_a:a,_L:L,f:(x,y,z)=>{const px=x-a.x,py=y-a.y,pz=z-a.z;let s=px*ax.x+py*ax.y+pz*ax.z;const t=clamp(s/L,0,1);s=t*L;
    const dx=px-ax.x*s,dy=py-ax.y*s,dz=pz-ax.z*s;const du=dx*u.x+dy*u.y+dz*u.z,dw=(dx*w.x+dy*w.y+dz*w.z)/flat;const r=rFn(t);
    const over=(px*ax.x+py*ax.y+pz*ax.z)-s;return (Math.sqrt(du*du+dw*dw+over*over)-r)*Math.min(1,flat)}}}
M.spindle=spindle;
/* локальные координаты точки относительно стержня: t вдоль, u, w поперёк */
function spLocal(sp,x,y,z){const px=x-sp._a.x,py=y-sp._a.y,pz=z-sp._a.z;return [(px*sp._ax.x+py*sp._ax.y+pz*sp._ax.z)/sp._L,px*sp._u.x+py*sp._u.y+pz*sp._u.z,px*sp._w.x+py*sp._w.y+pz*sp._w.z]}

/* прямой сегмент ноги (sweep) */
function seg(a,b,r0,r1,mat,rad){a=P3(a);b=P3(b);const c=new T.LineCurve3(a,b);return new T.Mesh(sweep(c,8,t=>{const r=r0+(r1-r0)*t;return [r,r]},rad||14),mat)}
function ball(p,r,mat){const m=new T.Mesh(new T.SphereGeometry(r,20,14),mat);m.position.copy(P3(p));return m}
M.seg=seg;M.ball=ball;

/* ======================= САРАНЧА ======================= */
/* opt.pose: 'rest' | 'jump'; opt.cut: прозрачное бедро задней ноги с мышцей внутри (сторона +z); opt.h — шаг сетки */
M.locust=function(opt){opt=opt||{};const h=opt.h||.2;const g=new T.Group();const parts={};g.userData.parts=parts;const lab={};g.userData.lab=lab;
  const GREEN=C3('#6E9637'),GREEN2=C3('#4A6B22'),TAN=C3('#C9A766'),TAN2=C3('#A98446'),BROWN=C3('#6B4A2A'),CREAM=C3('#E7D49B');
  /* голова */
  const headP=[ELL([20,2.6,0],[4.7,6.1,4.5],0,false,[0,0,-.28]),ELL([23.4,-1.2,0],[2.3,3.2,3.4],1.4,false,[0,0,-.2]),
    CAP([24.6,4.5,0],[25.3,-1.0,0],.55,.5,.8)];
  const headG=sdfMesh(headP,[12,-6,-7],[28,11,7],h*.8,(x,y,z,nx,ny,nz,c)=>{
    const eye=Math.hypot((x-21.1)/2.35,(y-5.0)/3.2,(Math.abs(z)-3.9)/1.65)<1.12;
    if(eye){setc(c,C3('#3A2616'));return}
    let col=mix3(GREEN,C3('#B7A35C'),sstep(1.0,-3.5,y));col=mix3(col,CREAM,sstep(-2,-4.5,y)*.5);
    const f=fbm(x*.7,y*.7,z*.7);col=mix3(col,GREEN2,.35*f);if(Math.abs(z)<.7&&x>24)col=mix3(col,C3('#C8B66C'),.6);const sp=sstep(.62,.72,fbm(x*1.6,y*1.6,z*1.6));col=mix3(col,C3('#4E3A22'),.45*sp);setc(c,col)});
  const head=new T.Mesh(headG,vcm());parts.head=new T.Group();parts.head.add(head);
  [1,-1].forEach(s=>{const eg=new T.SphereGeometry(1,36,24);const ep=eg.attributes.position;const ec=[];for(let i=0;i<ep.count;i++){const wv=worley(ep.getX(i)*7,ep.getY(i)*7,ep.getZ(i)*7);const e=sstep(0,.14,wv[1]-wv[0]);const cc=mix3(C3('#1C120B'),C3('#5A3B22'),.2+.55*e*(.5+.5*ep.getY(i)));ec.push(...cc)}eg.setAttribute('color',new T.Float32BufferAttribute(ec,3));
    const em=new T.Mesh(eg,vcm({roughness:.12,clearcoatRoughness:.03},{rim:.35,sss:.02}));em.scale.set(2.2,3.0,1.25);em.position.set(21.1,5.0,s*4.05);em.rotation.z=-.25;parts.head.add(em)});
  // жвалы и щупики
  const dark=gl('#3B2618',{roughness:.3});
  [1,-1].forEach(s=>{const md=new T.Mesh(new T.SphereGeometry(1,18,12),dark);md.scale.set(1.25,1.5,1.0);md.position.set(23.8,-4.0,s*1.2);parts.head.add(md);
    parts.head.add(seg([23.6,-3.2,s*2.4],[25.4,-6.4,s*3.0],.32,.24,gl('#B99A5E')));
    // усики: тонкие, из «бусинок»
    const pts=[V(23.3,6.4,s*1.3),V(26.5,9.6,s*2.6),V(31,12.6,s*4.2),V(37,14.2,s*6.0),V(42.5,14.4,s*7.4)];const cv=new T.CatmullRomCurve3(pts);
    parts.head.add(new T.Mesh(sweep(cv,90,t=>{const r=.42-.18*t;const b=.85+.15*Math.cos(t*Math.PI*2*16);return [r*b,r*b]},10),gl('#8A6A3A',{roughness:.35})));});
  lab.eye=V(21.3,5.6,4.6);lab.antenna=V(33,13,4.6);lab.mouth=V(24.2,-4.4,1.6);
  /* переднеспинка (седло) с килем */
  const proP=[ELL([14.4,3.4,0],[6.3,5.5,5.15],0),CAP([8.6,8.1,0],[19.6,8.3,0],.55,.5,1.2),
    {isect:true,k:1.2,f:(x,y,z)=>-(y-(-1.6+.18*(x-8)))}];
  const proG=sdfMesh(proP,[6,-3,-7],[22,10,7],h,(x,y,z,nx,ny,nz,c)=>{let col=mix3(GREEN,GREEN2,sstep(.6,-.4,ny));
    if(Math.abs(z)>4.2&&y<3)col=mix3(col,TAN,.45);col=mix3(col,C3('#9DBA57'),.35*sstep(7.4,8.6,y));const f=fbm(x*.9,y*.9,z*.9);col=mix3(col,GREEN2,.2*f);setc(c,col)});
  parts.pronotum=new T.Mesh(proG,vcm());lab.pronotum=V(14,9,2);
  /* грудь: три сегмента под седлом */
  const thP=[ELL([13,0.4,0],[5.2,4.3,4.1],0),ELL([8.2,0.6,0],[4.4,4.5,4.3],1.2),ELL([4.2,0.6,0],[3.6,4.4,4.2],1.2)];
  const thG=sdfMesh(thP,[-1,-5,-6],[19,6,6],h,(x,y,z,nx,ny,nz,c)=>{let col=mix3(C3('#7C873C'),C3('#CDBB7C'),sstep(0,-3.5,y));const f=fbm(x*.8,y*.8,z*.8);col=mix3(col,TAN2,.3*f);setc(c,col)});
  parts.thorax=new T.Mesh(thG,vcm());lab.thorax=V(8,-3.6,4.3);
  /* брюшко: 10 колец */
  const abP=[];for(let i=0;i<10;i++){const x=1.6-i*2.75,r=4.15*(1-i*.052),yy=.7-i*.1;abP.push(ELL([x,yy,0],[1.85,r,r*.96],i?0.55:0))}
  abP.push(ELL([-26.3,-.4,0],[1.6,1.5,1.3],.8));
  const abG=sdfMesh(abP,[-29,-6,-6],[4,6,6],h,(x,y,z,nx,ny,nz,c)=>{const i=(1.6-x)/2.75;const ring=Math.abs((i+.5)%1-.5);
    let col=mix3(C3('#8A7740'),C3('#D9C483'),sstep(.5,-3,y));col=mix3(col,C3('#5B4A26'),sstep(.14,0,ring)*.6);if(y>1.2)col=mix3(col,C3('#6E5B2E'),.5*sstep(1.2,3.6,y));
    const f=fbm(x*.7,y*.7,z*.7);col=mix3(col,TAN2,.2*f);setc(c,col)});
  parts.abdomen=new T.Mesh(abG,vcm());lab.abdomen=V(-14,-2,3.6);
  /* надкрылья (кожистые, с жилками и пятнами) */
  parts.wingsF=new T.Group();
  [1,-1].forEach(s=>{const wp=[ELL([0,0,0],[20.5,.32,3.1],0)];
    const wg=sdfMesh(wp,[-21.5,-1,-4],[21.5,1,4],h*.9,(x,y,z,nx,ny,nz,c)=>{const wv=worley(x*.9+s*5,z*1.6,y*.5);const vein=1-sstep(0,.09,wv[1]-wv[0]);
      const sp=sstep(.55,.7,fbm(x*.35+9,z*.6,3));let col=mix3(C3('#B79A62'),C3('#8D7446'),.35*fbm(x*.4,z*.5,1));col=mix3(col,C3('#4A3520'),.55*sp);col=mix3(col,C3('#5B4527'),.45*vein);
      const edge=sstep(2.2,3.1,Math.abs(z));col=mix3(col,C3('#7E9A47'),.5*edge*(x>-6?1:0));setc(c,col)});
    const w=new T.Mesh(wg,vcm({roughness:.4},{rim:.2,sss:.05}));const wr=new T.Group();wr.add(w);w.position.set(-1,0,s*3.1);
    wr.position.set(-6.4,6.7,s*.35);wr.rotation.set(s*.78,0,-.05);wr.userData.s=s;parts.wingsF.add(wr)});
  lab.wingF=V(-12,5.2,4.4);
  /* задние крылья: веер с жилками (видны в полёте и в разборе) */
  parts.wingsH=new T.Group();
  {const cv=document.createElement('canvas');cv.width=512;cv.height=256;const x=cv.getContext('2d');x.clearRect(0,0,512,256);
    {const gr=x.createRadialGradient(256,250,20,256,250,246);gr.addColorStop(0,'rgba(236,226,196,0.75)');gr.addColorStop(.55,'rgba(222,236,244,0.5)');gr.addColorStop(1,'rgba(205,222,236,0.42)');x.fillStyle=gr}
    x.beginPath();x.moveTo(256,250);for(let i=0;i<=60;i++){const a=Math.PI+i/60*Math.PI;const rr=246*(1-.05*Math.pow(Math.sin(i/60*Math.PI*11),2));x.lineTo(256+Math.cos(a)*rr,250+Math.sin(a)*rr)}x.closePath();x.fill();
    const N=24,ang=i=>Math.PI+(i/N)*Math.PI;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    for(let i=0;i<=N;i++){const a=ang(i);x.strokeStyle=i%2?'rgba(110,86,58,.7)':'rgba(84,62,40,.95)';x.lineWidth=i%2?1.2:2.2;x.beginPath();x.moveTo(256,250);x.quadraticCurveTo(256+Math.cos(a+.06)*130,250+Math.sin(a+.06)*130,256+Math.cos(a)*240,250+Math.sin(a)*240);x.stroke()}
    x.strokeStyle='rgba(100,80,55,.55)';x.lineWidth=.9;for(let i=0;i<N;i++)for(let k=0;k<5;k++){const r=60+rnd()*175,a0=ang(i)+.01,a1=ang(i+1)-.01;x.beginPath();x.moveTo(256+Math.cos(a0)*r,250+Math.sin(a0)*r);x.lineTo(256+Math.cos(a1)*(r+6*(rnd()-.5)),250+Math.sin(a1)*(r+6*(rnd()-.5)));x.stroke()}
    x.lineWidth=7;x.strokeStyle='rgba(150,112,58,1)';x.beginPath();x.moveTo(14,250);x.lineTo(256,250);x.stroke();x.lineWidth=4;x.strokeStyle='rgba(120,85,45,1)';x.beginPath();x.moveTo(256,250);x.lineTo(498,250);x.stroke();
    const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;
    [1,-1].forEach(s=>{const geo=new T.PlaneGeometry(1,.5,32,16);const pos=geo.attributes.position;for(let i=0;i<pos.count;i++){const px=pos.getX(i),py=pos.getY(i);pos.setZ(i,Math.sin(Math.atan2(py+.25,px)*22)*.012)}geo.computeVertexNormals();
      const m=new T.Mesh(geo,new T.MeshPhysicalMaterial({map:tex,transparent:true,side:T.DoubleSide,roughness:.2,clearcoat:1,depthWrite:false,alphaTest:.02}));m.scale.set(44,44,1);m.position.set(0,11,0);
      const wr=new T.Group();wr.add(m);wr.userData.s=s;wr.position.z=s*.6;wr.rotation.z=s*.3;parts.wingsH.add(wr);wr.visible=false;wr.renderOrder=8})}
  /* ноги: передние и средние */
  const legM=gl('#A7A04E',{roughness:.3}),legM2=gl('#7C7436',{roughness:.3}),clawM=gl('#3B2618');
  parts.legs=new T.Group();
  const smallLeg=(hip,knee,ank,foot,s,fr)=>{const gr=new T.Group();const z=p=>[p[0],p[1],p[2]*s];
    gr.add(seg(z(hip),z(knee),fr*1.05,fr*.8,legM));gr.add(ball(z(knee),fr*.72,legM2));gr.add(seg(z(knee),z(ank),fr*.62,fr*.5,legM));gr.add(ball(z(ank),fr*.5,legM2));
    const tl=[z(ank),z(foot)];for(let k=0;k<3;k++){const a=P3(tl[0]).lerp(P3(tl[1]),k/3),b=P3(tl[0]).lerp(P3(tl[1]),(k+.9)/3);gr.add(seg(a,b,fr*.46,fr*.38,legM2))}
    const cl=ball(z(foot),fr*.42,clawM);gr.add(cl);return gr};
  [1,-1].forEach(s=>{parts.legs.add(smallLeg([15.4,-2.4,2.6],[18.8,-6.4,6.4],[21.4,-11.3,7.2],[24.6,-12.5,7.8],s,.95));
    parts.legs.add(smallLeg([10.4,-2.8,3.0],[11.0,-6.9,7.6],[12.2,-11.6,9.2],[15.0,-12.5,10.2],s,1.0))});
  lab.legFront=V(19,-7.5,7.2);lab.legMid=V(11.4,-8,8.6);
  /* задние ноги: мощное бедро (ёлочный узор мышц под покровом), голень с шипами, лапка */
  parts.hind=new T.Group();
  const hipX=5.4,hipY=-2.0,hipZ=3.7,LF=23.5,LT=22.5,LS=7.5;
  const ang=opt.pose==='jump'?{f:-.4,t:-.1}:{f:.36,t:-2.5};// углы в плоскости бока (рад, от оси -x)
  parts.hindLegs=[];
  [1,-1].forEach(s=>{const gr=new T.Group();const hip=V(hipX,hipY,hipZ*s);
    const fd=V(-Math.cos(ang.f),Math.sin(ang.f),.16*s).normalize();const knee=hip.clone().addScaledVector(fd,LF);
    const ta=ang.f+ang.t;const td=V(-Math.cos(ta),Math.sin(ta),.03*s).normalize();const ank=knee.clone().addScaledVector(td,LT);
    const sd=opt.pose==='jump'?V(-Math.cos(ta-.5),Math.sin(ta-.5),0).normalize():V(1,-.08,.03*s).normalize();const foot=ank.clone().addScaledVector(sd,LS);
    const fem=spindle(hip,knee,t=>2.75*Math.pow(Math.sin(Math.PI*(.12+.82*t)),.55)*(1-.5*t)+.55,.66,[0,1,0]);
    const cut=opt.cut&&s===(opt.cutSide||1);
    const femG=sdfMesh([fem],[Math.min(hip.x,knee.x)-4,Math.min(hip.y,knee.y)-4,Math.min(hip.z,knee.z)-4],[Math.max(hip.x,knee.x)+4,Math.max(hip.y,knee.y)+4,Math.max(hip.z,knee.z)+4],h*.8,(x,y,z,nx,ny,nz,c)=>{
      const [t,u,w]=spLocal(fem,x,y,z);const chev=((t*LF*.62+Math.abs(u)*.9)%1.15)/1.15;const stripe=sstep(.0,.12,chev)*sstep(.32,.2,chev);
      let col=mix3(C3('#9FB25A'),C3('#C9B572'),sstep(.5,-1.2,u));col=mix3(col,C3('#6E7F35'),.5*stripe*(Math.abs(w)>.6?1:.4));
      if(u>1.4)col=mix3(col,C3('#55702B'),.4);if(t>.9)col=mix3(col,C3('#1E1712'),sstep(.9,.96,t));setc(c,col)});
    let femM;
    if(cut){femM=new T.Mesh(femG,A.jellify(new T.MeshPhysicalMaterial({vertexColors:true,transparent:true,opacity:.42,roughness:.15,clearcoat:1,depthWrite:false,side:T.DoubleSide}),{force:true,rim:.9,sss:.02}));femM.renderOrder=6;
      // мышца-разгибатель внутри: перистые пучки к сухожилию
      const mus=new T.Group();const musM=gl('#E0623E',{roughness:.35},{rim:.3,sss:.12});const tenM=gl('#F4EEDD',{roughness:.25});
      const p=t=>hip.clone().lerp(knee,t);const ten=seg(p(.18),p(.97),.34,.26,tenM);mus.add(ten);
      const fem2=spindle(hip,knee,t=>2.2*Math.pow(Math.sin(Math.PI*(.12+.82*t)),.6)*(1-.55*t)+.25,.6,[0,1,0]);
      const musG=sdfMesh([fem2,{isect:true,k:.3,f:(x,y,z)=>{const [t]=spLocal(fem,x,y,z);return Math.max(.06-t,t-.9)*LF}}],[Math.min(hip.x,knee.x)-4,Math.min(hip.y,knee.y)-4,Math.min(hip.z,knee.z)-4],[Math.max(hip.x,knee.x)+4,Math.max(hip.y,knee.y)+4,Math.max(hip.z,knee.z)+4],h*.7,(x,y,z,nx,ny,nz,c)=>{
        const [t,u,w]=spLocal(fem2,x,y,z);const fib=Math.abs(((t*LF*.95+Math.abs(u)*1.25)%1)-.5);let col=mix3(C3('#E8714A'),C3('#B9402A'),sstep(.32,.5,fib)*.75);setc(c,col)});
      const mm=new T.Mesh(musG,vcm({roughness:.4},{rim:.25,sss:.14}));mus.add(mm);gr.add(mus);parts.muscle=mus;parts.tendon=ten;
      lab.muscle=hip.clone().lerp(knee,.42).add(V(0,0,1.6));lab.cuticle=hip.clone().lerp(knee,.62).add(V(0,1.6,1.2));lab.tendon=hip.clone().lerp(knee,.8);}
    else femM=new T.Mesh(femG,vcm());
    gr.add(femM);parts.femur=parts.femur||femM;
    gr.add(ball(knee,1.0,gl('#2A1D14')));
    // голень: красноватая, с двумя рядами шипов
    const tibM=gl('#C46A45',{roughness:.3});gr.add(seg(knee,ank,.78,.62,tibM));
    const spM=gl('#F1E3C4',{roughness:.3}),spT=gl('#2A1D14');
    for(let r=0;r<2;r++)for(let k=1;k<10;k++){const t=k/10;const p=knee.clone().lerp(ank,t);const nrm=V(-td.y,td.x,0).normalize().multiplyScalar(-1);
      const cone=new T.Mesh(new T.ConeGeometry(.2,1.3,8),k%3?spM:spT);cone.position.copy(p).addScaledVector(nrm,.62).add(V(0,0,(r?.32:-.32)*s));
      cone.quaternion.setFromUnitVectors(V(0,1,0),nrm.clone().addScaledVector(td,-.55).normalize());gr.add(cone)}
    gr.add(ball(ank,.62,legM2));
    for(let k=0;k<3;k++){const a=ank.clone().lerp(foot,k/3),b=ank.clone().lerp(foot,(k+.9)/3);gr.add(seg(a,b,.6,.5,gl('#B4884F')))}
    gr.add(ball(foot,.5,clawM));
    parts.hind.add(gr);parts.hindLegs.push({gr,hip,knee,ank,foot});
    if(s===(opt.cutSide||1)){lab.femur=hip.clone().lerp(knee,.45).add(V(0,2.6,1.8));lab.tibia=knee.clone().lerp(ank,.55).add(V(0,0,.8));lab.knee=knee.clone();lab.foot=foot.clone()}});
  /* сборка */
  const body=new T.Group();['head','pronotum','thorax','abdomen','wingsF','wingsH','legs','hind'].forEach(k=>body.add(parts[k]));g.add(body);parts.body=body;
  if(opt.pose==='jump'){body.rotation.z=.32;}
  return g};


/* ======================= ТУШКАНЧИК (большой, Allactaga major) ======================= */
/* opt.cut — прозрачная кожа на задней ноге стороны +z: видны кости и мышцы */
M.jerboa=function(opt){opt=opt||{};const h=opt.h||.9;const g=new T.Group();const parts={};g.userData.parts=parts;const lab={};g.userData.lab=lab;
  const SAND=C3('#C99A5E'),SAND2=C3('#A87A45'),BELLY=C3('#F4EEE2'),PINK=C3('#E8A99B');
  const fur=(x,y,z,nx,ny,nz,c)=>{let col=mix3(SAND,BELLY,sstep(.05,-.55,ny));const f=fbm(x*.08,y*.08,z*.08);col=mix3(col,SAND2,.3*f*(ny>0?1:.3));col=mix3(col,SAND2,.16*fbm(x*.9,y*.9,z*.9));
    const stripe=Math.exp(-Math.pow((Math.hypot(x+20,y+4)-24)/3.2,2))*(Math.abs(z)>10?1:0)*sstep(-.2,.3,ny+.3);col=mix3(col,BELLY,.75*stripe);setc(c,col)};
  /* туловище, голова, бёдра */
  const bodyP=[ELL([0,0,0],[42,29,27],0,false,[0,0,-.12]),ELL([30,7,0],[24,24,21],6),ELL([56,24,0],[21,20,18],7),ELL([74,17,0],[12,10.5,10],5),
    ];const cs=opt.cutSide||1;bodyP.push(ELL([-22,-8,-17*cs],[23,25,12.5],6));if(!opt.cut)bodyP.push(ELL([-22,-8,17*cs],[23,25,12.5],6));
  const bodyG=sdfMesh(bodyP,[-50,-38,-34],[90,50,34],h,fur);parts.body=new T.Mesh(bodyG,vcm({roughness:.8,clearcoat:.12,clearcoatRoughness:.6},{rim:.35,sss:.06}));
  g.add(parts.body);lab.body=V(5,26,8);
  g.add(ball([86.5,16,0],2.8,gl('#D88A86',{roughness:.3})));
  /* глаза */
  [1,-1].forEach(s=>{const e=ball([66.5,29,s*12.8],4.8,gl('#1A120C',{roughness:.18,clearcoatRoughness:.12},{rim:.25,sss:0}));e.scale.set(1,1.05,.8);g.add(e)});
  lab.eye=V(66,32,13);
  /* уши */
  [1,-1].forEach(s=>{const eP=[ELL([0,0,0],[6.8,23,2.0],0)];const eg=sdfMesh(eP,[-8,-24,-3],[8,24,3],.45,(x,y,z,nx,ny,nz,c)=>{let col=nz*s<0?mix3(PINK,SAND,sstep(-14,-22,y)*.6):SAND;col=mix3(col,SAND2,.25*fbm(x*.2,y*.2,1));if(y>18)col=mix3(col,C3('#6A4A2C'),.5);setc(c,col)});
    const em=new T.Mesh(eg,vcm({roughness:.45},{rim:.35,sss:.12}));em.position.set(47,62,s*11);em.rotation.set(s*.2,s*-.25,.42);g.add(em)});
  lab.ear=V(40,78,12);
  /* усы (вибриссы) */
  const whM=gl('#2A1E16',{roughness:.4});[1,-1].forEach(s=>{for(let k=0;k<5;k++){const a=-.5+k*.22;const p0=V(80,14+k*.8,s*7);const p1=V(80+28*Math.cos(a),14+28*Math.sin(a)*.6,s*(22+k*3));const cv=new T.QuadraticBezierCurve3(p0,V((p0.x+p1.x)/2,(p0.y+p1.y)/2+3,(p0.z+p1.z)/2),p1);g.add(new T.Mesh(sweep(cv,16,t=>[.32*(1-t)+.08,.32*(1-t)+.08],5),whM))}});
  /* передние лапки — маленькие, прижаты к груди */
  [1,-1].forEach(s=>{const pm=gl('#EDE3D2',{roughness:.6,clearcoat:.2});g.add(seg([36,-12,s*9],[46,-22,s*10],3.0,2.4,pm));g.add(ball([47,-23.5,s*10],2.5,pm));for(let k=-1;k<=1;k++)g.add(seg([47.5,-24.5,s*10+k*1.4],[50.5,-27.5,s*10+k*1.9],.75,.45,gl('#E8B6A6',{roughness:.5,clearcoat:.2})))});
  lab.front=V(46,-24,11);
  /* задние ноги: бедро — голень — длинная стопа (цевка) — 3 пальца */
  const H=[-22,-10],K=[-12,-36],An=[-52,-60],Tb=[-92,-67],Tt=[-104,-67];
  parts.legs=[];
  [1,-1].forEach(s=>{const z=18.5*s,zz=v=>V(v[0],v[1],z);const gr=new T.Group();const cut=opt.cut&&s===(opt.cutSide||1);
    const sk=[spindle(zz(H),zz(K),t=>13-5*t,1,[0,0,1]),spindle(zz(K),zz(An),t=>8.4-5*t+3*Math.exp(-Math.pow((t-.25)/.2,2)),.85,[0,1,0],4),spindle(zz(An),zz(Tb),t=>3.6-1.1*t,.8,[0,1,0],2.4),
      spindle(zz(Tb),zz(Tt),t=>2.4-.8*t,.7,[0,1,0],1.2)];
    for(let k=-1;k<=1;k+=2)sk.push(spindle(zz(Tb),V(Tt[0]+2,Tt[1]+1.5,z+k*4.2),t=>2.0-.7*t,.7,[0,1,0],1.0));
    if(cut)sk.push(ELL([-22,-8,z-1.5],[23,25,12.5],6));
    const skG=sdfMesh(sk,[-112,-74,z-16],[4,20,z+16],h*.8,(x,y,zq,nx,ny,nz,c)=>{let col=mix3(SAND,BELLY,sstep(.1,-.5,ny));if(x<-88)col=mix3(col,C3('#EDE0CB'),.7);setc(c,col)});
    let skM;
    if(cut){skM=new T.Mesh(skG,A.jellify(new T.MeshPhysicalMaterial({vertexColors:true,transparent:true,opacity:.3,roughness:.15,clearcoat:1,depthWrite:false,side:T.DoubleSide}),{force:true,rim:1.0,sss:.02}));skM.renderOrder=6;
      const bone=gl('#F3EBD7',{roughness:.3},{rim:.25,sss:.1}),musM=gl('#D9573A',{roughness:.38},{rim:.3,sss:.14}),tenM=gl('#F7F1E4',{roughness:.25});
      const bones=new T.Group();
      const bseg=(a,b,r)=>{bones.add(seg(a,b,r,r*.85,bone));bones.add(ball(a,r*1.3,bone));bones.add(ball(b,r*1.2,bone))};
      bseg(zz(H),zz(K),2.6);bseg(zz(K),zz(An),2.1);bseg(zz(An),zz(Tb),1.6);
      for(let k=-1;k<=1;k++)bseg(zz(Tb),V(Tt[0]+(k?2:0),Tt[1]+(k?1.5:0),z+k*4.2),1.0);
      const pelvis=new T.Mesh(new T.SphereGeometry(1,20,14),bone);pelvis.scale.set(14,4,3);pelvis.position.set(-24,-2,z-6*Math.sign(z));pelvis.rotation.z=.5;bones.add(pelvis);
      gr.add(bones);parts.bones=bones;
      // мышцы: бедро (вокруг кости) и икра (сзади голени), сухожилие к пятке
      const mus=new T.Group();
      const mP=[spindle(zz([H[0]+1,H[1]+2]),zz([K[0]-1,K[1]+5]),t=>9.5-4*t+2*Math.sin(Math.PI*t),1,[0,0,1])];
      const sg=Math.sign(z);const mG=sdfMesh([...mP,{isect:true,k:.3,f:(x,y,zq)=>(zq-z)*sg-.4}],[-40,-46,z-14],[0,4,z+14],.6,(x,y,zq,nx,ny,nz,c)=>{const f=Math.abs(((x*.35+y*.9)%1.6)/1.6-.5);setc(c,mix3(C3('#E2694A'),C3('#B23E2A'),sstep(.3,.48,f)*.7))});
      mus.add(new T.Mesh(mG,vcm({roughness:.4},{rim:.28,sss:.14})));
      const cP=[spindle(V(K[0]-4,K[1]-3,z),V(An[0]+12,An[1]+4.5,z),t=>4.6*Math.sin(Math.PI*(.1+.8*t))+.6,1,[0,1,0])];
      const cG=sdfMesh([...cP,{isect:true,k:.3,f:(x,y,zq)=>(zq-z)*sg-.6}],[-50,-62,z-10],[-4,-24,z+10],.5,(x,y,zq,nx,ny,nz,c)=>{const f=Math.abs(((x*.4-y*.6)%1.5)/1.5-.5);setc(c,mix3(C3('#E2694A'),C3('#B23E2A'),sstep(.3,.48,f)*.7))});
      const calf=new T.Mesh(cG,vcm({roughness:.4},{rim:.28,sss:.14}));calf.position.y=2.6;mus.add(calf);
      mus.add(seg(V(An[0]+11,An[1]+7,z),V(An[0]-1,An[1]+2.4,z),.9,.7,tenM));
      gr.add(mus);parts.muscles=mus;
      lab.boneF=V((H[0]+K[0])/2+3,(H[1]+K[1])/2,z+4);lab.boneT=V((K[0]+An[0])/2,(K[1]+An[1])/2-2,z+3);lab.boneM=V((An[0]+Tb[0])/2,(An[1]+Tb[1])/2,z+3);
      lab.muscle=V(-17,-22,z+9);lab.calf=V(-28,-42,z+5);lab.knee=V(K[0],K[1],z+3);
    } else skM=new T.Mesh(skG,vcm({roughness:.8,clearcoat:.12,clearcoatRoughness:.6},{rim:.35,sss:.06}));
    gr.add(skM);g.add(gr);parts.legs.push(gr)});
  lab.foot=V(Tb[0],Tb[1],18);
  /* хвост с кисточкой */
  const tp=[V(-38,-6,0),V(-82,-4,0),V(-130,6,0),V(-182,18,0),V(-224,23,0)];const tc=new T.CatmullRomCurve3(tp);
  g.add(new T.Mesh(sweep(tc,80,t=>{const r=5.6-3.6*t;return [r,r]},14),gl('#C4985E',{roughness:.45})));
  const tsP=[ELL([0,0,0],[19,6.2,3.2],0)];const tsG=sdfMesh(tsP,[-21,-8,-5],[21,8,5],.6,(x,y,z,nx,ny,nz,c)=>{const fl=.5+.5*Math.sin(x*1.6+y*.9)*0;setc(c,x>-4?C3('#1A1410'):mix3(C3('#FBF8F2'),C3('#E9E2D6'),.3*fbm(x*.3,y*.3,z)))});
  const ts=new T.Mesh(tsG,vcm({roughness:.55},{rim:.3,sss:.05}));ts.position.set(-240,24,0);ts.rotation.z=-.05;g.add(ts);
  lab.tail=V(-150,12,5);lab.tassel=V(-243,30,3);
  return g};

/* ======================= ОСТРОВОК СТЕПИ (подставка для обложки и карты) ======================= */
M.island=function(opt){opt=opt||{};const rx=opt.rx||300,rz=opt.rz||160,th=opt.th||60,h=opt.h||4;const g=new T.Group();
  const top=C3(opt.top||'#E2C28A'),top2=C3(opt.top2||'#CDA66A'),soil1=C3('#B9864F'),soil2=C3('#8C5A33'),soil3=C3('#6A4128');
  const P=[FN((x,y,z)=>{const r=Math.hypot(x/rx,z/rz);const bump=3*fbm(x*.02,1,z*.02);return Math.max((r-1)*Math.min(rx,rz),Math.abs(y+th/2)-th/2-bump*(y>0?1:0))},0)];
  const geo=sdfMesh([FN((x,y,z)=>{const r=Math.hypot(x/rx,z/rz);const d1=(r-1)*Math.min(rx,rz);const d2=Math.abs(y+th/2)-th/2;const k=10;const hh=Math.max(k-Math.abs(d1-d2),0)/k;return Math.max(d1,d2)+hh*hh*k*.25},0)],[-rx-8,-th-8,-rz-8],[rx+8,14,rz+8],h,(x,y,z,nx,ny,nz,c)=>{
    if(ny>.55){let col=mix3(top,top2,.6*fbm(x*.03,3,z*.03));const gr=sstep(.55,.7,fbm(x*.02+7,1,z*.02));if(opt.grass!==false)col=mix3(col,C3('#A8B55E'),.55*gr);setc(c,col);return}
    const t=-y/th;let col=t<.25?soil1:t<.62?soil2:soil3;col=mix3(col,soil3,.2*fbm(x*.05,y*.05,z*.05));if(t<.08)col=mix3(top,soil1,t/.08);setc(c,col)});
  g.add(new T.Mesh(geo,vcm({roughness:.55,clearcoat:.6},{rim:.2,sss:.05})));
  /* пучки травы и камешки */
  const grM=gl('#93A84A',{roughness:.4}),grM2=gl('#B9BE62',{roughness:.4}),stM=gl('#D9D2C2',{roughness:.35});
  const rnd=(()=>{let a=opt.seed||7;return()=>{a=(a*16807)%2147483647;return a/2147483647}})();
  for(let i=0;i<(opt.tufts==null?26:opt.tufts);i++){const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*.9;const x=Math.cos(a)*rx*r,z=Math.sin(a)*rz*r;if(opt.clear&&opt.clear(x,z))continue;
    const tuft=new T.Group();const n=5+Math.floor(rnd()*5);for(let k=0;k<n;k++){const bl=new T.Mesh(new T.ConeGeometry(1.6,16+rnd()*16,6),k%2?grM:grM2);bl.position.set((rnd()-.5)*8,8,(rnd()-.5)*8);bl.rotation.set((rnd()-.5)*.6,0,(rnd()-.5)*.6);tuft.add(bl)}
    tuft.position.set(x,0,z);g.add(tuft)}
  for(let i=0;i<(opt.stones==null?10:opt.stones);i++){const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*.92;const x=Math.cos(a)*rx*r,z=Math.sin(a)*rz*r;if(opt.clear&&opt.clear(x,z))continue;
    const st=new T.Mesh(new T.IcosahedronGeometry(3+rnd()*5,1),stM);st.scale.set(1,.55,1);st.position.set(x,1,z);g.add(st)}
  return g};

/* ======================= ДОЖДЕВОЙ ЧЕРВЬ: живая модель перистальтики ======================= */
/* M.worm() -> {group, update(time,{surface:'paper'|'glass', layers:'skin'|'muscle'}), dist}
   Сегменты: кольцевые мышцы сжаты -> сегмент длинный и тонкий; продольные сжаты -> короткий и толстый, щетинки наружу. */
M.worm=function(opt){opt=opt||{};const N=opt.n||56,R0=opt.r||3.4,L0=opt.seg||2.1,RAD=28;const g=new T.Group();const st={x:0,dist:0,slip:0};
  const nRing=N*6;const PTS=nRing+1;
  // кожа: сетка, обновляемая каждый кадр
  const geo=new T.BufferGeometry();const pos=new Float32Array(PTS*(RAD+1)*3),nor=new Float32Array(PTS*(RAD+1)*3),col=new Float32Array(PTS*(RAD+1)*3);const ind=[];
  for(let i=0;i<nRing;i++)for(let j=0;j<RAD;j++){const a=i*(RAD+1)+j,b=a+RAD+1;ind.push(a,b,a+1,b,b+1,a+1)}
  geo.setIndex(ind);geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(nor,3));geo.setAttribute('color',new T.BufferAttribute(col,3));
  const skinMat=A.jellify(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:1,clearcoatRoughness:.08,transparent:true,opacity:1,side:T.DoubleSide}),{force:true,rim:.35,sss:.12});
  const skin=new T.Mesh(geo,skinMat);skin.renderOrder=6;g.add(skin);
  // кольцевые мышцы — по кольцу в каждом сегменте; продольные — 8 лент вдоль тела
  const circM=gl('#E35A3C',{roughness:.35},{rim:.3,sss:.15}),longM=gl('#F29A5C',{roughness:.35},{rim:.3,sss:.15});
  const ringGeo=new T.TorusGeometry(1,.24,8,28);const rings=new T.InstancedMesh(ringGeo,circM,N);g.add(rings);
  const NB=8;const bandGeo=new T.BufferGeometry();const bpos=new Float32Array(NB*PTS*2*3);const bind=[];for(let b=0;b<NB;b++)for(let i=0;i<nRing;i++){const a=(b*PTS+i)*2;bind.push(a,a+2,a+1,a+1,a+2,a+3)}
  bandGeo.setIndex(bind);bandGeo.setAttribute('position',new T.BufferAttribute(bpos,3));const bands=new T.Mesh(bandGeo,new T.MeshPhysicalMaterial({color:lin('#F29A5C'),roughness:.4,clearcoat:.8,side:T.DoubleSide}));g.add(bands);
  // жидкость внутри (гидроскелет) — голубые «отсеки»
  const fluid=new T.InstancedMesh(new T.SphereGeometry(1,18,12),new T.MeshPhysicalMaterial({color:lin('#3E9BE6'),transparent:true,opacity:.8,roughness:.1,clearcoat:1,depthWrite:false}),N);fluid.renderOrder=4;g.add(fluid);
  // щетинки: 8 на сегмент (4 пары), на брюшной стороне
  const setM=gl('#B89466',{roughness:.35});const setae=new T.InstancedMesh(new T.ConeGeometry(.13,1,6),setM,N*8);g.add(setae);
  const dm=new T.Object3D();
  const SAND=C3('#C9786E'),DARK=C3('#8E4250'),CLIT=C3('#D9907A');
  const state=new Array(N).fill(0);
  function update(time,p){p=p||{};const grip=p.surface==='glass'?.08:1;const muscle=p.layers==='muscle';
    const w=2*Math.PI*(p.freq||.55);const k=2*Math.PI/(N*.42);
    // длина и радиус сегментов
    const Ls=[],Rs=[],C=[];let tot=0;for(let i=0;i<N;i++){const c=Math.sin(w*time-k*i)*(p.calm?0:1);C.push(c);const L=L0*(1+.42*c),R=R0*(1-.22*c)*(i<3?.55+.15*i:i>N-4?.6+.12*(N-1-i):1);Ls.push(L);Rs.push(R);tot+=L}
    // продвижение: толстые сегменты (c<0) упираются щетинками и стоят на месте; на стекле щетинки не держат
    {const d=[];let acc=0;for(let i=0;i<N;i++){d.push(acc+Ls[i]/2);acc+=Ls[i]}
      if(st.X){let wa=0,sa=0,sc=0;for(let i=0;i<N;i++){const wg=sstep(-.25,-.8,C[i]);wa+=wg;sa+=wg*(st.X[i]+d[i]);sc+=st.X[i]+d[i]}
        const hA=wa>0?sa/wa:st.x,hC=sc/N;const nx=grip*hA+(1-grip)*hC;const adv=nx-st.x;st.x=nx;st.dist+=adv}
      st.X=d.map(v=>st.x-v)}
    // центр каждого сегмента по оси x (голова на +x)
    const xc=[];let x=st.x;for(let i=0;i<N;i++){xc.push(x-Ls[i]/2);x-=Ls[i]}
    const rAt=u=>{const fi=u*N-.5;const i0=clamp(Math.floor(fi),0,N-1),i1=clamp(i0+1,0,N-1);const f=clamp(fi-i0,0,1);return Rs[i0]*(1-f)+Rs[i1]*f};
    const xAt=u=>{const fi=u*N;const i0=clamp(Math.floor(fi),0,N-1);const f=fi-i0;let xx=st.x;for(let i=0;i<i0;i++)xx-=Ls[i];return xx-Ls[i0]*f};
    let q=0;for(let i=0;i<=nRing;i++){const u=i/nRing;const segF=u*N%1;const groove=1-.07*Math.pow(Math.cos(Math.PI*segF),12);const tip=Math.min(1,Math.sin(Math.PI*clamp(u,.0,1))*3.2+.12);
      const r=rAt(u)*groove*tip;const xx=xAt(Math.min(u,.99999));const si=Math.min(N-1,Math.floor(u*N));const cl=si>=12&&si<=17;
      for(let j=0;j<=RAD;j++){const a=j/RAD*Math.PI*2;const cy=Math.cos(a),cz=Math.sin(a);pos[q]=xx;pos[q+1]=r*cy+r;pos[q+2]=r*cz;nor[q]=0;nor[q+1]=cy;nor[q+2]=cz;
        let c3=mix3(SAND,DARK,sstep(-.2,.9,cy)*.55);if(cl)c3=mix3(c3,CLIT,.65);c3=mix3(c3,C3('#E8B0A0'),sstep(-.4,-.9,cy)*.5);c3=mix3(c3,DARK,(1-groove)*4);col[q]=c3[0];col[q+1]=c3[1];col[q+2]=c3[2];q+=3}}
    geo.attributes.position.needsUpdate=true;geo.attributes.normal.needsUpdate=true;geo.attributes.color.needsUpdate=true;geo.computeBoundingSphere();
    const nerve=p.layers==='nerve';skinMat.opacity=muscle?.28:nerve?.3:1;skinMat.depthWrite=!(muscle||nerve);if(nerve)setae.visible=false;
    rings.visible=bands.visible=fluid.visible=muscle;
    for(let i=0;i<N;i++){const r=Rs[i];dm.position.set(xc[i],r,0);dm.rotation.set(0,Math.PI/2,0);const sq=1-.0*C[i];dm.scale.set(r*.7,r*.7,1+.9*Math.max(0,C[i]));dm.updateMatrix();rings.setMatrixAt(i,dm.matrix);
      dm.scale.set(Ls[i]*.42,r*.62,r*.62);dm.rotation.set(0,0,0);dm.updateMatrix();fluid.setMatrixAt(i,dm.matrix);
      const out=sstep(-.1,-.7,C[i]);for(let k2=0;k2<8;k2++){const side=k2<4?1:-1;const ang=-Math.PI/2+side*(.42+.32*(k2%2))*(k2%4<2?1:1.0);const pair=Math.floor((k2%4)/2);const a=Math.PI+side*(.55+.5*pair);
        const cy=Math.cos(a),cz=Math.sin(a);const len=.3+.85*out;dm.position.set(xc[i]+(k2%2?.35:-.35),r+cy*(r+len*.45),cz*(r+len*.45));dm.scale.set(1,len,1);dm.rotation.set(0,0,0);dm.quaternion.setFromUnitVectors(V(0,1,0),V(-.35,cy,cz).normalize());dm.updateMatrix();setae.setMatrixAt(i*8+k2,dm.matrix)}}
    rings.instanceMatrix.needsUpdate=true;fluid.instanceMatrix.needsUpdate=true;setae.instanceMatrix.needsUpdate=true;
    // продольные ленты
    let bq=0;for(let b=0;b<NB;b++){const a=b/NB*Math.PI*2;const cy=Math.cos(a),cz=Math.sin(a);for(let i=0;i<=nRing;i++){const u=i/nRing;const r=rAt(u)*.66*Math.min(1,Math.sin(Math.PI*u)*3.2+.12);const xx=xAt(Math.min(u,.99999));const hw=.42+.25*(1-rAt(u)/R0);
      for(const sg of [-1,1]){const aa=a+sg*hw/Math.max(r,.6)*.9;bpos[bq]=xx;bpos[bq+1]=r*Math.cos(aa)+rAt(u);bpos[bq+2]=r*Math.sin(aa);bq+=3}}}
    bandGeo.attributes.position.needsUpdate=true;bandGeo.computeVertexNormals();bandGeo.computeBoundingSphere();
    return {C,Ls,Rs,xc,tot}}
  update(0,{});
  return {group:g,update,state:st,lab:{head:()=>V(st.x-2,R0*1.6,0),clitellum:()=>V(st.x-30,R0*2.2,0)}}};

/* ======================= ОДНОКЛЕТОЧНЫЕ (единица — микрометр/10) ======================= */
const jellyShell=(col,op)=>{const m=A.jellify(new T.MeshPhysicalMaterial({color:lin(col),transparent:true,opacity:op==null?.5:op,roughness:.08,clearcoat:1,clearcoatRoughness:.05,depthWrite:false,side:T.DoubleSide}),{force:true,rim:.9,sss:.12});return m};
/* ИНФУЗОРИЯ-ТУФЕЛЬКА: тело-«туфелька», тысячи ресничек бьют волной */
M.paramecium=function(){const g=new T.Group();const L=25,Rb=7.2;
  const P=[ELL([0,0,0],[L,Rb,Rb*.86],0),ELL([-6,0,0],[L*.72,Rb*1.06,Rb*.9],4),ELL([5,-1,4.2],[10,3.2,3.6],2.5,true,[0,-.35,0])];
  const bodyG=sdfMesh(P,[-28,-10,-10],[28,10,10],.5);const body=new T.Mesh(bodyG,jellyShell('#8FD0BE',.62));body.renderOrder=6;g.add(body);
  const inner=new T.Group();g.add(inner);
  const mac=new T.Mesh(new T.SphereGeometry(1,28,18),gl('#8F6BC8',{},{rim:.35,sss:.2}));mac.scale.set(5.0,3.2,2.6);mac.position.set(-3,1.4,-1.9);inner.add(mac);
  const cvM=gl('#69B7F0',{transmission:0,opacity:1},{rim:.4,sss:.2});
  [[15,2.5,0],[-15,2.5,0]].forEach(p=>{const cv=ball(p,2.0,cvM);inner.add(cv);for(let k=0;k<6;k++){const a=k/6*Math.PI*2;inner.add(seg(V(p[0],p[1],p[2]),V(p[0]+Math.cos(a)*4.2,p[1]+Math.sin(a)*1.2,p[2]+Math.sin(a)*3.6),.42,.2,cvM))}});
  const fvM=gl('#E8B86A',{},{rim:.3,sss:.2});[[-8,-1.5,1.5],[-12,1,-2],[8,-2,-1.5],[-4,-2.6,2.6],[2,2.5,2]].forEach(p=>inner.add(ball(p,1.3+Math.random()*.6,fvM)));
  // реснички
  const pts=[];for(let i=0;i<900;i++){const u=Math.random()*2-1,v=Math.random()*Math.PI*2;const x=u*L*.98,r=Math.sqrt(Math.max(0,1-u*u));const y=Math.cos(v)*Rb*r,z=Math.sin(v)*Rb*.86*r;const d=sdfEval(P,x,y,z);
    // притянуть на поверхность
    let p=V(x,y,z);for(let k=0;k<6;k++){const e=.05;const gx=(sdfEval(P,p.x+e,p.y,p.z)-sdfEval(P,p.x-e,p.y,p.z))/(2*e),gy=(sdfEval(P,p.x,p.y+e,p.z)-sdfEval(P,p.x,p.y-e,p.z))/(2*e),gz=(sdfEval(P,p.x,p.y,p.z+e)-sdfEval(P,p.x,p.y,p.z-e))/(2*e);const dd=sdfEval(P,p.x,p.y,p.z);const n=V(gx,gy,gz).normalize();p.addScaledVector(n,-dd);if(k===5)pts.push({p:p.clone(),n})}}
  const cil=new T.InstancedMesh(new T.CylinderGeometry(.09,.14,1,5).translate(0,.5,0),gl('#CDEFE6',{roughness:.3},{rim:.4,sss:.1}),pts.length);g.add(cil);
  const dm=new T.Object3D(),ax=V(1,0,0);
  function update(t,sp){sp=sp==null?1:sp;const w=2*Math.PI*1.4;for(let i=0;i<pts.length;i++){const {p,n}=pts[i];const ph=w*t*sp-p.x*.38;const beat=Math.sin(ph);
      const tg=ax.clone().addScaledVector(n,-ax.dot(n)).normalize();const dir=n.clone().multiplyScalar(.55+.25*Math.cos(beat)).addScaledVector(tg,.9*Math.sin(beat)+.6).normalize();
      dm.position.copy(p);dm.quaternion.setFromUnitVectors(V(0,1,0),dir);dm.scale.set(1,1.7,1);dm.updateMatrix();cil.setMatrixAt(i,dm.matrix)}
    cil.instanceMatrix.needsUpdate=true;g.rotation.x=Math.sin(t*sp*1.3)*.25}
  update(0);return {group:g,update,lab:{cilia:V(4,Rb+1.8,0),nucleus:V(-1,4,-.5),vacuole:V(15,4.5,0),groove:V(6,-3.5,6)}}};
/* ЭВГЛЕНА ЗЕЛЁНАЯ: веретено, красный глазок, один жгут */
M.euglena=function(){const g=new T.Group();const P=[ELL([0,0,0],[16,4.8,4.3],0),ELL([12,0,0],[6,3.2,3.0],2),ELL([-13,0,0],[5,2.4,2.2],2)];
  const body=new T.Mesh(sdfMesh(P,[-20,-7,-7],[20,7,7],.35),jellyShell('#A9DC86',.6));body.renderOrder=6;g.add(body);
  const chl=gl('#3E9B3A',{},{rim:.3,sss:.2});for(let i=0;i<14;i++){const c=new T.Mesh(new T.SphereGeometry(1,16,10),chl);c.scale.set(2.2,.9,1.1);const a=i*2.4;const rr=1.9*Math.abs(Math.sin(i*1.7));c.position.set(-10+i*1.55,Math.cos(a)*rr,Math.sin(a)*rr);c.rotation.set(i*.7,i*1.3,i*.4);g.add(c)}
  const nuc=ball([-2,0,0],2.3,gl('#8F6BC8',{},{rim:.35,sss:.2}));g.add(nuc);
  const eye=ball([13.4,1.5,1.5],1.55,gl('#D4141B',{roughness:.3},{rim:.25,sss:.25}));g.add(eye);
  const flM=gl('#D8F2C8',{roughness:.3},{rim:.4,sss:.1});let fl=null;
  function update(t,sp){sp=sp==null?1:sp;if(fl){g.remove(fl);fl.geometry.dispose()}const pts=[];for(let i=0;i<=40;i++){const u=i/40;const x=16+u*36;const a=Math.sin(2*Math.PI*(1.6*t*sp)-u*7)*u*5.5;pts.push(V(x,a,Math.cos(2*Math.PI*1.6*t*sp-u*7)*u*2.4))}
    fl=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),60,.32,6),flM);g.add(fl);g.userData.flTip=pts[28].clone();g.userData.flMid=pts[13].clone();g.rotation.x=t*sp*1.2}
  update(0);return {group:g,update,lab:{flagellum:V(40,4,0),eyespot:V(13.6,3,1.6),chloro:V(-6,3.6,1),nucleus:V(-2,2.6,0)}}};
/* АМЁБА: тело течёт в ложноножки; зёрна цитоплазмы бегут в растущую ложноножку */
M.amoeba=function(){const g=new T.Group();const sg=new T.SphereGeometry(1,96,64);const base=sg.attributes.position.array.slice();
  const body=new T.Mesh(sg,jellyShell('#B9CCEE',.62));body.renderOrder=6;g.add(body);
  const lobes=[[1,.1,.15],[-.3,.05,1],[-.6,.05,-.8],[.5,.05,-.85],[.35,.05,.95],[-1,.05,.1]].map(v=>V(...v).normalize());
  const nuc=ball([-6,0,0],4.4,gl('#8F6BC8',{},{rim:.35,sss:.2}));nuc.scale.set(1,.7,.85);g.add(nuc);
  const cv=ball([-14,1,4],3.0,gl('#69B7F0',{},{rim:.4,sss:.25}));g.add(cv);
  const grM=gl('#F2D7A0',{},{rim:.2,sss:.2});const NG=90;const gr=new T.InstancedMesh(new T.SphereGeometry(.55,8,6),grM,NG);g.add(gr);const seeds=[];for(let i=0;i<NG;i++)seeds.push([Math.random(),Math.random()*2-1,Math.random()*2-1]);
  const dm=new T.Object3D();
  const amp=t=>lobes.map((l,i)=>{const ph=t*.35+i*1.7;return i===0?1.15+.55*(.5-.5*Math.cos(t*.5)):.25+.55*Math.max(0,Math.sin(ph))});
  function update(t,sp){sp=sp==null?1:sp;const tt=t*sp;const a=amp(tt);const p=sg.attributes.position;
    for(let i=0;i<p.count;i++){const x=base[i*3],y=base[i*3+1],z=base[i*3+2];const d=V(x,y,z);let r=1;lobes.forEach((l,k)=>{const c=d.dot(l);r+=a[k]*Math.pow(Math.max(0,c),14)*1.6});
      r*=1+.04*Math.sin(x*7+tt*2)*Math.cos(z*5);p.setXYZ(i,x*r*15,y*(1+.4*(r-1))*7.5,z*r*15)}
    p.needsUpdate=true;sg.computeVertexNormals();
    // зёрна текут к главной ложноножке (ось +x)
    for(let i=0;i<NG;i++){const [u,v,w]=seeds[i];const f=((u+tt*.22)%1);const x=-16+f*(24+a[0]*15);const sp2=1-f*.55;dm.position.set(x,v*2.4*sp2,w*8*sp2);dm.updateMatrix();gr.setMatrixAt(i,dm.matrix)}
    gr.instanceMatrix.needsUpdate=true;{let best=-1e9,bi=0;const l0=lobes[0];for(let i=0;i<p.count;i++){const d=p.getX(i)*l0.x+p.getY(i)*l0.y+p.getZ(i)*l0.z;if(d>best){best=d;bi=i}}g.userData.tip=V(p.getX(bi)-4,p.getY(bi)+2,p.getZ(bi))}}
  update(0);return {group:g,update,lab:{pseudo:()=>g.userData.tip.clone().add(V(-2,5,0)),nucleus:V(-6,4,0),flow:V(6,2,0)}}};

/* ======================= РАЗРЕЗ НОГИ: скелет снаружи (саранча) и внутри (тушканчик) =======================
   Кадр ноги: тазобедренный конец в (0,0,0), колено в (-Lu,0,0); нижний сегмент (low) крепится к колену и тянется вдоль -x.
   Передняя (к зрителю, +z) четверть покровов вырезана окном, чтобы видеть, что внутри. */
M.legSection=function(kind){const g=new T.Group();const parts={};g.userData.parts=parts;const lab={};g.userData.lab=lab;const ins=kind==='insect';
  const Lu=30,Lt=ins?27:28,FLEX=ins?1.95:1.35;const up=new T.Group(),low=new T.Group();g.add(up);g.add(low);low.position.set(-Lu,0,0);parts.low=low;
  const win=(x0,x1,zc)=>({isect:true,k:.25,f:(x,y,z)=>Math.min(z-zc,x0-x,x-x1)});// вырезаем окно z>zc при x1<x<x0
  const tube=(pts,r,mat)=>new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,r,10),mat);
  const shellMat=(op)=>{const m=A.jellify(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.25,clearcoat:1,clearcoatRoughness:.08,side:T.DoubleSide,transparent:op<1,opacity:op,depthWrite:op>=1}),{force:true,rim:op<1?.9:.3,sss:.06});return m};
  let TEN,tenMat,tenR;
  if(ins){
    /* бедро: толстый хитиновый футляр с ёлочным узором, внутри перистая мышца-разгибатель на сухожилии */
    const rF=t=>6.0*Math.pow(Math.sin(Math.PI*(.1+.84*t)),.5)*(1-.42*t)+1.3;
    const fem=spindle(V(2,0,0),V(-Lu,0,0),rF,.78);
    const femG=sdfMesh([FN((x,y,z)=>Math.abs(fem.f(x,y,z))-.55,.0),win(-1.5,-Lu+2.5,.3)],[-Lu-3,-9,-9],[5,9,9],.34,(x,y,z,nx,ny,nz,c)=>{
      const [t,u,w]=spLocal(fem,x,y,z);const inner=(ny*y+nz*z)<0;const cutFace=nz>.75&&Math.abs(z-.3)<.45;
      if(cutFace){setc(c,C3('#EEF0C6'));return}
      if(inner){setc(c,mix3(C3('#D7DE9A'),C3('#B9C77A'),.4*fbm(x*.5,y*.5,z*.5)));return}
      const chev=((-x*.55+Math.abs(y)*.75)%1.6)/1.6;const stripe=sstep(0,.1,chev)*sstep(.3,.18,chev);
      let col=mix3(C3('#93B24A'),C3('#D2C27C'),sstep(1.5,-4.5,y));col=mix3(col,C3('#5E7A2A'),.55*stripe*(y>-2?1:.4));col=mix3(col,C3('#4B6421'),sstep(3.5,6,y)*.35);
      if(x<-Lu+3.2)col=mix3(col,C3('#22180F'),sstep(-Lu+3.2,-Lu+1.6,x));setc(c,col)});
    const femM=new T.Mesh(femG,shellMat(1));up.add(femM);parts.shell=femM;
    const mus=new T.Group();up.add(mus);
    const rM=t=>Math.max(.2,rF(t)-.95);const fm=spindle(V(2,0,0),V(-Lu,0,0),rM,.74);
    const musG=sdfMesh([fm,{isect:true,k:.2,f:(x,y,z)=>Math.max(z-.25,x+1.2,(-Lu+4.5)-x)}],[-Lu-1,-8,-8],[3,8,8],.3,(x,y,z,nx,ny,nz,c)=>{
      const fib=Math.abs(((-x*.42+Math.abs(y)*.7)%1)-.5);let col=mix3(C3('#EC7A52'),C3('#B63C26'),sstep(.3,.48,fib)*.8);if(nz<.6)col=mix3(col,C3('#C9502F'),.3);setc(c,col)});
    mus.add(new T.Mesh(musG,vcm({roughness:.38},{rim:.25,sss:.16})));parts.muscle=mus;
    const flx=spindle(V(-4,-3.6,0),V(-Lu+6,-2.6,0),t=>1.5*Math.sin(Math.PI*(.08+.84*t))+.3,.8);
    up.add(new T.Mesh(sdfMesh([flx,{isect:true,k:.2,f:(x,y,z)=>z-.28}],[-Lu-1,-7,-4],[0,0,4],.26,(x,y,z,nx,ny,nz,c)=>setc(c,mix3(C3('#C9502F'),C3('#9E3420'),.4*sstep(.3,.6,Math.abs(((-x*.5)%1)-.5))))),vcm({roughness:.4},{rim:.22,sss:.14})));parts.flexor=up.children[up.children.length-1];
    tenMat=gl('#F6F0DE',{roughness:.22});tenR=.42;
    TEN=[{up:[V(-4,0,.45),V(-14,0,.5),V(-24,.6,.5)],low:[V(.6,2.3,.45),V(-1.8,1.8,.4)],r:.42,fol:3},{up:[V(-Lu+6,-2.6,.35)],low:[V(.4,-2.3,.3),V(-2,-1.6,.3)],r:.3,fol:0}];// разгибатель — выше оси сустава, сгибатель — ниже
    /* колено: тёмный сустав и полулунные пластинки-«пружины» */
    const dk=gl('#241912',{roughness:.25});up.add(ball([-Lu,0,0],2.2,dk));
    parts.springs=[];[1,-1].forEach(s=>{const cr=new T.Mesh(new T.TorusGeometry(2.6,.45,10,28,Math.PI*.9),gl('#3A2A1C',{roughness:.2}));cr.position.set(-Lu+.6,0,s*1.7);cr.rotation.z=Math.PI*.55;up.add(cr);parts.springs.push(cr)});
    /* голень: красноватая, два ряда шипов; лапка с подушечками и коготками */
    const tb=spindle(V(-.5,0,0),V(-Lt,0,0),t=>1.75-.45*t,.85);
    const tbG=sdfMesh([tb],[-Lt-2,-3,-3],[2,3,3],.22,(x,y,z,nx,ny,nz,c)=>{let col=mix3(C3('#8FA445'),C3('#D3CD86'),sstep(-1,1.6,y)*.6);if(x>-2.2)col=mix3(col,C3('#2A1D14'),sstep(-2.2,-1,x));setc(c,col)});
    low.add(new T.Mesh(tbG,vcm({roughness:.28},{rim:.3,sss:.08})));
    const spM=gl('#F3E6C6',{roughness:.3}),spT=gl('#2A1D14');
    for(let r=0;r<2;r++)for(let k=2;k<13;k++){const x=-k*Lt/13.5;const cone=new T.Mesh(new T.ConeGeometry(.24,1.7,8),k%4?spM:spT);cone.position.set(x,-1.45,r?.75:-.75);cone.rotation.z=-2.35;low.add(cone)}
    const ts=new T.Group();ts.position.set(-Lt,0,0);ts.rotation.z=.5;low.add(ts);const tM=gl('#B98E55',{roughness:.3}),pad=gl('#F0D7A6',{roughness:.4});
    for(let k=0;k<3;k++){ts.add(seg([-k*2.7,0,0],[-(k+.9)*2.7,0,0],.9,.75,tM));ts.add(ball([-(k+.45)*2.7,-.75,0],.6,pad))}
    [1,-1].forEach(s=>ts.add(seg([-8.2,0,0],[-9.6,-1.4,s*.6],.28,.08,dk)));
    lab.shell=V(-12,6.6,.4);lab.muscle=V(-9,2.6,.3);lab.tendon=V(-22,.4,.6);lab.joint=V(-Lu,-2.2,2)}
  else{
    /* бедро тушканчика: кожа с мехом (прозрачная, окно вырезано), внутри кость и мышцы на ней */
    const rS=t=>6.9*Math.pow(Math.sin(Math.PI*(.12+.82*t)),.45)*(1-.3*t)+1.4;const sk=spindle(V(3,0,0),V(-Lu-1,0,0),rS,.8);
    const skG=sdfMesh([FN((x,y,z)=>Math.abs(sk.f(x,y,z))-.4,0),win(-1,-Lu+1,.4)],[-Lu-4,-9,-9],[6,9,9],.36,(x,y,z,nx,ny,nz,c)=>{
      const inner=(ny*y+nz*z)<0;const cutFace=nz>.75&&Math.abs(z-.4)<.4;if(cutFace){setc(c,C3('#F2B8A8'));return}
      if(inner){setc(c,C3('#F7E2D6'));return}let col=mix3(C3('#E3BE85'),C3('#F6EBDA'),sstep(1,-4,y));col=mix3(col,C3('#B8915A'),.25*fbm(x*1.3,y*1.3,z*1.3));setc(c,col)});
    const skM=new T.Mesh(skG,shellMat(.36));skM.renderOrder=7;up.add(skM);parts.skin=skM;
    const bone=gl('#F2EAD6',{roughness:.3},{rim:.22,sss:.12});
    const bG=sdfMesh([CAP([-1,0,0],[-Lu+2.4,0,0],1.45,1.35,.0),ELL([1.4,1.6,0],[2.5,2.5,2.4],1.2),CAP([-.2,.6,0],[1.2,1.5,0],1.3,1.3,1),ELL([-Lu+1.2,-.3,1.4],[2.3,2.1,1.6],1.1),ELL([-Lu+1.2,-.3,-1.4],[2.3,2.1,1.6],1.1),ELL([-3,-.5,0],[2.4,1.9,1.9],1.2)],
      [-Lu-2,-4,-4],[5,5,4],.2,(x,y,z,nx,ny,nz,c)=>{const t=-x/Lu;let col=mix3(C3('#FBF4E4'),C3('#E2D2AE'),Math.sin(Math.PI*clamp(t,0,1))*.55);setc(c,col)});
    up.add(new T.Mesh(bG,vcm({roughness:.3},{rim:.22,sss:.12})));parts.bone=up.children[up.children.length-1];
    const mus=new T.Group();up.add(mus);
    const q=spindle(V(-1.5,2.4,0),V(-Lu+5,2.9,0),t=>3.5*Math.pow(Math.sin(Math.PI*(.05+.9*t)),.7)+.5,.85,[0,1,0]);
    const h2=spindle(V(-1,-2.2,0),V(-Lu+4,-3.0,0),t=>2.7*Math.pow(Math.sin(Math.PI*(.05+.9*t)),.7)+.4,.85,[0,1,0]);
    const mG=(sp,a,b)=>sdfMesh([sp],[-Lu-1,-8,-6],[2,8,6],.26,(x,y,z,nx,ny,nz,c)=>{const [t,u,w]=spLocal(sp,x,y,z);const f=Math.abs(((Math.atan2(w,u)/(2*Math.PI)*16+t*1.5)%1+1)%1-.5);let col=mix3(C3(a),C3(b),sstep(.3,.47,f)*.6);col=mix3(col,C3('#F3E9DC'),sstep(.9,.98,t)+sstep(.08,.02,t));setc(c,col)});
    mus.add(new T.Mesh(mG(q,'#E46A48','#B73E28'),vcm({roughness:.38},{rim:.26,sss:.16})));
    const ham=new T.Mesh(mG(h2,'#CF5A3C','#A3381F'),vcm({roughness:.4},{rim:.24,sss:.14}));up.add(ham);parts.muscle=mus;
    tenMat=gl('#F7F1E4',{roughness:.22});tenR=.55;
    TEN=[{up:[V(-Lu+5.5,3.2,0),V(-Lu+2.2,3.7,0)],low:[V(-.6,3.6,0),V(-3.2,2.0,0)],r:.55,fol:1},{up:[V(-Lu+4.5,-3.1,0),V(-Lu+1.5,-3.4,0)],low:[V(-1.2,-2.6,0),V(-3.6,-1.6,0)],r:.42,fol:0}];
    up.add(ball([-Lu+.4,3.9,0],1.1,bone));// надколенник
    /* голень: кость, икроножная мышца с ахилловым сухожилием, кожа; длинная стопа */
    low.add(seg([-1.2,-.2,0],[-Lt+1,0,0],1.15,.95,bone));low.add(ball([-1.4,-.3,0],1.9,bone));
    const cf=spindle(V(-1.5,-2.4,0),V(-Lt*.55,-2.0,0),t=>2.4*Math.pow(Math.sin(Math.PI*(.06+.9*t)),.8)+.3,.85,[0,1,0]);
    low.add(new T.Mesh(mG(cf,'#DD6444','#AE3B24'),vcm({roughness:.4},{rim:.25,sss:.15})));
    low.add(seg([-Lt*.5,-1.8,0],[-Lt+.4,-2.2,0],.42,.36,tenMat));low.add(ball([-Lt+.2,-2.1,0],1.25,bone));
    const rL=t=>4.3*(1-.35*t)+.6;const ls=spindle(V(1,0,0),V(-Lt-1,0,0),rL,.82);
    const lsG=sdfMesh([FN((x,y,z)=>Math.abs(ls.f(x,y,z))-.35,0),win(-2,-Lt+1,.35)],[-Lt-3,-6,-6],[3,6,6],.3,(x,y,z,nx,ny,nz,c)=>{const inner=(ny*y+nz*z)<0;const cutFace=nz>.75&&Math.abs(z-.35)<.35;if(cutFace){setc(c,C3('#F2B8A8'));return}if(inner){setc(c,C3('#F4C9B8'));return}setc(c,mix3(C3('#E3BE85'),C3('#F6EBDA'),sstep(1,-3,y)))});
    const lsM=new T.Mesh(lsG,shellMat(.36));lsM.renderOrder=7;low.add(lsM);
    const ft=new T.Group();ft.position.set(-Lt,0,0);ft.rotation.z=-1.05;low.add(ft);parts.foot=ft;
    ft.add(ball([0,0,0],1.4,bone));ft.add(seg([-.5,0,0],[-17,0,0],.9,.75,bone));
    [-1,0,1].forEach(s=>{ft.add(seg([-17,0,s*.6],[-22,-.2,s*1.3],.5,.38,bone));ft.add(seg([-22,-.2,s*1.3],[-23.4,-.6,s*1.4],.3,.08,gl('#5A4632')))});
    const fsk=new T.Mesh(sdfMesh([CAP([-.5,0,0],[-21,-.1,0],2.3,1.6,.0),{isect:true,k:.2,f:(x,y,z)=>Math.min(z-.3,-2-x)}],[-25,-4,-4],[3,4,4],.28,(x,y,z,nx,ny,nz,c)=>{const inner=(ny*y+nz*z)<0;setc(c,inner?C3('#F4C9B8'):mix3(C3('#E3BE85'),C3('#F8EEDC'),sstep(.5,-2,y)))}),shellMat(.45));fsk.renderOrder=7;ft.add(fsk);
    lab.skin=V(-21,7.4,.2);lab.muscle=V(-12,5.2,.6);lab.bone=V(-17,-.4,1.6);lab.tendon=V(-Lu+.4,4.6,.6);lab.joint=V(-Lu+1,-1.6,2.2)}
  /* сухожилие через сустав: перестраивается при движении */
  const tenMs=[];const tmp=new T.Vector3();
  function rebuildTendon(){tenMs.forEach(m=>{g.remove(m);m.geometry.dispose()});tenMs.length=0;low.updateMatrix();parts.muscle.updateMatrix();
    TEN.forEach((t,j)=>{const pts=t.up.map((p,i)=>i<t.fol?p.clone().applyMatrix4(parts.muscle.matrix):p.clone());t.low.forEach(p=>{tmp.copy(p).applyMatrix4(low.matrix);pts.push(tmp.clone())});const m=tube(pts,t.r,tenMat);g.add(m);tenMs.push(m)});parts.tendon=tenMs[0]}
  function update(c,spring){// c: 0 — мышца расслаблена (нога согнута), 1 — сокращена (нога выпрямлена); spring: 0..1 — мышца напряжена, а нога ещё согнута (взвод перед прыжком)
    spring=spring||0;low.rotation.z=FLEX*(1-c)+(ins?.75*spring*(1-c):0);if(parts.springs)parts.springs.forEach(cr=>{cr.scale.set(1-.22*spring*(1-c),1+.12*spring*(1-c),1);cr.rotation.z=Math.PI*.55+.35*spring*(1-c)});if(parts.foot)parts.foot.rotation.z=-1.05*(1-c)-.15*c;const k=Math.max(c,spring);const sq=1-.14*k;parts.muscle.scale.set(sq,1+.16*k,1+.12*k);parts.muscle.position.x=(1-sq)*-4;rebuildTendon()}
  update(0);return {group:g,update,lab}};

/* лупа-пузырь и флажок финиша для карты */
M.bubble=function(r){const g=new T.Group();const m=new T.Mesh(new T.SphereGeometry(r,48,32),A.jellify(new T.MeshPhysicalMaterial({color:lin('#DDF3FF'),transparent:true,opacity:.22,roughness:.05,clearcoat:1,depthWrite:false}),{force:true,rim:1.1,sss:0}));m.renderOrder=9;g.add(m);
  const ring=new T.Mesh(new T.TorusGeometry(r,r*.045,12,64),gl('#F6C453',{roughness:.3}));g.add(ring);return g};
M.flag=function(){const g=new T.Group();g.add(seg([0,0,0],[0,95,0],2.2,1.8,gl('#6B4A2A')));g.add(ball([0,97,0],4,gl('#F6C453')));
  const cv=new T.PlaneGeometry(46,30,12,6);const p=cv.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*.18)*3*(x+23)/46)}cv.computeVertexNormals();cv.translate(23,0,0);
  const cl=new T.Mesh(cv,gl('#F6C453',{side:T.DoubleSide,roughness:.35},{rim:.3,sss:.1}));cl.position.set(1,78,0);g.add(cl);return g};

window.MOVE=M;
})();
