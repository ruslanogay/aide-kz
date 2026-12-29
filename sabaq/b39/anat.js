/* AIDE урок 29 — анатомические 3D-модели органов дыхания (three r128). Единица = 1 см.
   Координаты тела: человек смотрит на +z, вверх +y, правая сторона человека = -x.
   «Органы» строятся в системе, где развилка трахеи (карина) в (0,0,0). */
(function(){
const T=THREE;
const lin=h=>new T.Color(h).convertSRGBToLinear();

/* глянцевый «желейный» вид: блики студии, светлый край (rim), мягкое внутреннее свечение (sss) */
function jellify(m,o){o=o||{};if(m.transparent&&m.opacity<.5&&!o.force)return m;const rim=o.rim==null?.32:o.rim,sss=o.sss==null?.07:o.sss;
  m.onBeforeCompile=sh=>{sh.uniforms.uRim={value:rim};sh.uniforms.uSss={value:sss};m.userData.sh=sh;
    sh.fragmentShader='uniform float uRim;uniform float uSss;\n'+sh.fragmentShader
     .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb*uSss;')
     .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','float frR=pow(1.0-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.0,1.0),2.4);\n outgoingLight += mix(vec3(1.0),diffuseColor.rgb*1.6+0.25,0.45)*frR*uRim;\n gl_FragColor = vec4( outgoingLight, diffuseColor.a );')};
  m.customProgramCacheKey=()=>'jelly'+rim+'_'+sss;return m}
const M=(c,o)=>{o=Object.assign({roughness:.6},o||{});const mt=o.metalness||0;const m=new T.MeshPhysicalMaterial(Object.assign({color:lin(c),clearcoat:mt>.3?.3:.85,clearcoatRoughness:.14},o));m.roughness=Math.min(m.roughness,mt>.3?m.roughness:.42);return jellify(m)};
const MP=(c,o)=>{const m=new T.MeshPhysicalMaterial(Object.assign({color:lin(c),roughness:.5,clearcoat:.5,clearcoatRoughness:.3},o||{}));m.clearcoat=Math.max(m.clearcoat,.85);m.clearcoatRoughness=Math.min(m.clearcoatRoughness,.14);m.roughness=Math.min(m.roughness,.4);return jellify(m)};
/* студийное окружение для отражений */
let _env=null;function studioEnv(R){if(_env)return _env;const s=new T.Scene();s.background=new T.Color(0x5d6470);
  const box=new T.Mesh(new T.BoxGeometry(40,40,40),new T.MeshBasicMaterial({color:0x6a7180,side:T.BackSide}));s.add(box);
  const P=(w,h,c,i,pos)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(...pos);m.lookAt(0,0,0);s.add(m)};
  P(14,9,0xffffff,2.2,[-9,12,11]);P(5,18,0xd8e6ff,1.5,[15,2,-4]);P(18,4,0xfff0e0,.9,[0,-14,6]);P(8,8,0xffffff,1.0,[4,5,16]);
  const pm=new T.PMREMGenerator(R);_env=pm.fromScene(s,.04).texture;pm.dispose();return _env}

const V=(x,y,z)=>new T.Vector3(x,y,z);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const rr=(a,b)=>a+(b-a)*rnd();
const setSeed=s=>{seed=s};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

/* ---------- noise ---------- */
function hn(x,y,z){const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)}
function vnoise(x,y,z){const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),fx=x-ix,fy=y-iy,fz=z-iz;const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);const L=(a,b,t)=>a+(b-a)*t;
  return L(L(L(hn(ix,iy,iz),hn(ix+1,iy,iz),u),L(hn(ix,iy+1,iz),hn(ix+1,iy+1,iz),u),v),L(L(hn(ix,iy,iz+1),hn(ix+1,iy,iz+1),u),L(hn(ix,iy+1,iz+1),hn(ix+1,iy+1,iz+1),u),v),w)}
function fbm(x,y,z){return vnoise(x,y,z)*.5+vnoise(x*2.13,y*2.13,z*2.13)*.3+vnoise(x*4.37,y*4.37,z*4.37)*.2}
function worley(x,y,z){const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);let f1=9,f2=9;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const cx=ix+a,cy=iy+b,cz=iz+c;
    const px=cx+hn(cx,cy,cz),py=cy+hn(cy+17.3,cz,cx),pz=cz+hn(cz+5.1,cx+3.3,cy);const d=Math.hypot(px-x,py-y,pz-z);if(d<f1){f2=f1;f1=d}else if(d<f2)f2=d}
  return [f1,f2]}

/* ---------- SDF modelling ---------- */
function ELL(c,r,k,sub,rot){let m=null;if(rot){const q=new T.Matrix4().makeRotationFromEuler(new T.Euler(rot[0],rot[1],rot[2]));m=new T.Matrix4().copy(q).invert().elements}
  return {k,sub,bb:[c,Math.max(r[0],r[1],r[2])],f:(x,y,z)=>{let dx=x-c[0],dy=y-c[1],dz=z-c[2];
    if(m){const a=m[0]*dx+m[4]*dy+m[8]*dz,b=m[1]*dx+m[5]*dy+m[9]*dz,cc=m[2]*dx+m[6]*dy+m[10]*dz;dx=a;dy=b;dz=cc}
    dx/=r[0];dy/=r[1];dz/=r[2];const k0=Math.sqrt(dx*dx+dy*dy+dz*dz);const ex=dx/r[0],ey=dy/r[1],ez=dz/r[2];const k1=Math.sqrt(ex*ex+ey*ey+ez*ez)||1e-6;return k0*(k0-1)/k1}}}
function SPH(c,r,k,sub){return {k,sub,bb:[c,r],f:(x,y,z)=>Math.hypot(x-c[0],y-c[1],z-c[2])-r}}
function CAP(a,b,r1,r2,k,sub){const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2];const bb2=bx*bx+by*by+bz*bz;
  return {k,sub,bb:[[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],Math.sqrt(bb2)/2+Math.max(r1,r2)],f:(x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2];let t=(px*bx+py*by+pz*bz)/bb2;t=t<0?0:t>1?1:t;
    return Math.hypot(px-bx*t,py-by*t,pz-bz*t)-(r1+(r2-r1)*t)}}}
function FN(f,k,sub){return {k,sub,f}}
function sdfEval(P,x,y,z){let d=1e9;
  for(let i=0;i<P.length;i++){const p=P[i];const e=p.f(x,y,z);const k=p.k==null?.3:p.k;
    if(p.sub){if(k<=0){d=Math.max(d,-e);continue}const h=Math.max(k-Math.abs(-e-d),0);d=Math.max(d,-e)+h*h*.25/k}
    else if(p.isect){const h=Math.max(k-Math.abs(e-d),0);d=Math.max(d,e)+h*h*.25/(k||1e-6)}
    else if(d>=1e8)d=e;
    else{if(k<=0){d=Math.min(d,e);continue}const h=Math.max(k-Math.abs(d-e),0);d=Math.min(d,e)-h*h*.25/k}}
  return d}
/* surface nets; F(x,y,z) -> signed distance */
function netMesh(F,bmin,bmax,h,colorFn){
  const nx=Math.ceil((bmax[0]-bmin[0])/h),ny=Math.ceil((bmax[1]-bmin[1])/h),nz=Math.ceil((bmax[2]-bmin[2])/h);
  const sy=ny+1,sz=nz+1;const G=new Float32Array((nx+1)*sy*sz);
  for(let i=0;i<=nx;i++){const x=bmin[0]+i*h;for(let j=0;j<=ny;j++){const y=bmin[1]+j*h;for(let k=0;k<=nz;k++)G[(i*sy+j)*sz+k]=F(x,y,bmin[2]+k*h)}}
  const idx=(i,j,k)=>(i*sy+j)*sz+k;const Vx=new Int32Array(nx*ny*nz).fill(-1);const pos=[];const cid=(i,j,k)=>(i*ny+j)*nz+k;
  const E=[[0,0,0,1,0,0],[0,1,0,1,1,0],[0,0,1,1,0,1],[0,1,1,1,1,1],[0,0,0,0,1,0],[1,0,0,1,1,0],[0,0,1,0,1,1],[1,0,1,1,1,1],[0,0,0,0,0,1],[1,0,0,1,0,1],[0,1,0,0,1,1],[1,1,0,1,1,1]];
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){let cnt=0,ax=0,ay=0,az=0;
    for(const e of E){const v0=G[idx(i+e[0],j+e[1],k+e[2])],v1=G[idx(i+e[3],j+e[4],k+e[5])];if((v0<0)!==(v1<0)){const t=v0/(v0-v1);ax+=e[0]+(e[3]-e[0])*t;ay+=e[1]+(e[4]-e[1])*t;az+=e[2]+(e[5]-e[2])*t;cnt++}}
    if(cnt){Vx[cid(i,j,k)]=pos.length/3;pos.push(bmin[0]+(i+ax/cnt)*h,bmin[1]+(j+ay/cnt)*h,bmin[2]+(k+az/cnt)*h)}}
  const ind=[];
  for(let i=1;i<nx;i++)for(let j=1;j<ny;j++)for(let k=1;k<nz;k++){const v=G[idx(i,j,k)];
    {const w=G[idx(i+1,j,k)];if((v<0)!==(w<0)){const a=Vx[cid(i,j-1,k-1)],b=Vx[cid(i,j,k-1)],c=Vx[cid(i,j,k)],d=Vx[cid(i,j-1,k)];if(a>=0&&b>=0&&c>=0&&d>=0)ind.push(a,b,c,a,c,d)}}
    {const w=G[idx(i,j+1,k)];if((v<0)!==(w<0)){const a=Vx[cid(i-1,j,k-1)],b=Vx[cid(i,j,k-1)],c=Vx[cid(i,j,k)],d=Vx[cid(i-1,j,k)];if(a>=0&&b>=0&&c>=0&&d>=0)ind.push(a,c,b,a,d,c)}}
    {const w=G[idx(i,j,k+1)];if((v<0)!==(w<0)){const a=Vx[cid(i-1,j-1,k)],b=Vx[cid(i,j-1,k)],c=Vx[cid(i,j,k)],d=Vx[cid(i-1,j,k)];if(a>=0&&b>=0&&c>=0&&d>=0)ind.push(a,b,c,a,c,d)}}}
  const nrm=[],col=[];const e=h*.6;const c3=new T.Color();
  for(let q=0;q<pos.length;q+=3){const x=pos[q],y=pos[q+1],z=pos[q+2];
    const gx=F(x+e,y,z)-F(x-e,y,z),gy=F(x,y+e,z)-F(x,y-e,z),gz=F(x,y,z+e)-F(x,y,z-e);const l=Math.hypot(gx,gy,gz)||1;
    nrm.push(gx/l,gy/l,gz/l);if(colorFn){colorFn(x,y,z,gx/l,gy/l,gz/l,c3);col.push(c3.r,c3.g,c3.b)}}
  for(let q=0;q<ind.length;q+=3){const a=ind[q]*3,b=ind[q+1]*3,c=ind[q+2]*3;
    const ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2];
    const fx=uy*vz-uz*vy,fy=uz*vx-ux*vz,fz=ux*vy-uy*vx;if(fx*nrm[a]+fy*nrm[a+1]+fz*nrm[a+2]<0){const t=ind[q+1];ind[q+1]=ind[q+2];ind[q+2]=t}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nrm,3));if(colorFn)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ind);return g}
function sdfMesh(P,bmin,bmax,h,colorFn){return netMesh((x,y,z)=>sdfEval(P,x,y,z),bmin,bmax,h,colorFn)}

/* ---------- sweep with oval section ---------- */
function sweep(curve,segs,radFn,radial,upHint){radial=radial||12;const pos=[],nrm=[],ind=[];const up0=upHint||V(0,1,0);
  const P=new T.Vector3(),Tg=new T.Vector3(),N=new T.Vector3(),B=new T.Vector3();
  for(let i=0;i<=segs;i++){const t=i/segs;curve.getPointAt(t,P);curve.getTangentAt(t,Tg);
    N.copy(up0).addScaledVector(Tg,-up0.dot(Tg));if(N.lengthSq()<1e-6)N.set(1,0,0).addScaledVector(Tg,-Tg.x);N.normalize();B.crossVectors(Tg,N).normalize();
    const [ra,rb]=radFn(t);
    for(let j=0;j<=radial;j++){const a=j/radial*Math.PI*2;const ca=Math.cos(a),sa=Math.sin(a);
      pos.push(P.x+N.x*ra*ca+B.x*rb*sa,P.y+N.y*ra*ca+B.y*rb*sa,P.z+N.z*ra*ca+B.z*rb*sa);
      const nx=N.x*ca/ra+B.x*sa/rb,ny=N.y*ca/ra+B.y*sa/rb,nz=N.z*ca/ra+B.z*sa/rb;const l=Math.hypot(nx,ny,nz);nrm.push(nx/l,ny/l,nz/l)}}
  for(let i=0;i<segs;i++)for(let j=0;j<radial;j++){const a=i*(radial+1)+j,b=a+radial+1;ind.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nrm,3));g.setIndex(ind);return g}
function mergeG(list){const P=[],N=[],C=[];const anyC=list.some(l=>l[2]||l[0].attributes.color);
  for(const [g0,m,ch] of list){const g=g0.index?g0.toNonIndexed():g0.clone();if(m)g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal;const c=ch?(ch.isColor?ch:lin(ch)):null;const gc=g.attributes.color;
    for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));if(anyC){if(c)C.push(c.r,c.g,c.b);else if(gc)C.push(gc.getX(i),gc.getY(i),gc.getZ(i));else C.push(1,1,1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));if(anyC)g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g}
const MX=(p,r,s)=>{const m=new T.Matrix4();m.compose(p||V(0,0,0),new T.Quaternion().setFromEuler(r||new T.Euler()),s||V(1,1,1));return m};
const tube=(pts,r,seg,rad)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts),seg||40,r,rad||12);

/* ---------- glass shell with a soft rim (fresnel) ---------- */
function glassMat(col,op,rim){const m=new T.MeshStandardMaterial({color:lin(col||'#DCEFF8'),transparent:true,opacity:op==null?.1:op,roughness:.12,metalness:0,depthWrite:false});
  rim=rim==null?.5:rim;
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
    'float fr=pow(1.0-abs(dot(normalize(normal),normalize(vViewPosition))),2.2);gl_FragColor=vec4(outgoingLight+vec3(fr*.18),clamp(diffuseColor.a+fr*'+rim.toFixed(3)+',0.0,1.0));')};
  return m}

/* =========================================================
   ЛЁГКИЕ  (s=-1 правое, s=+1 левое)
   ========================================================= */
function lungPrims(s){const X=v=>v*s;
  const n=new T.Vector3(0,15,13).normalize();const A=[0,-6,-8];const dOb=n.y*A[1]+n.z*A[2];
  const ob=(x,y,z)=>n.y*y+n.z*z-dOb;
  const P=[
    ELL([X(7.6),-11,-.6],[6.0,11.6,7.8]),
    ELL([X(5.9),-1.6,-1.3],[3.5,5.6,4.2],3),
    ELL([X(7.4),-17.2,.2],[5.6,6.4,8.6],3.5),
    ELL([X(6.1),-12,-4.6],[4.6,10,5.2],3),
    ELL([0,-10,1.6],[3.4,16,6.6],1.4,true),
    s>0?SPH([1.2,-16,4.6],6.0,1.4,true):SPH([-1.0,-15.5,2.4],3.6,1.4,true),
    SPH([X(5),s<0?-33.6:-34.4,0],12,2.0,true),
    SPH([X(7.5),-30.5,10.5],10.5,2.2,true),
    FN((x,y,z)=>Math.abs(ob(x,y,z))-.12,.2,true)];
  if(s<0)P.push(FN((x,y,z)=>Math.max(Math.abs(y+9.6-.12*z+.02*(x+8)*(x+8)*.1)-.12,-ob(x,y,z)),.2,true));
  if(s>0)P.push(SPH([3.2,-13.5,8.2],3.4,1.2,true));
  const DY=3.6;P.forEach((p,i)=>{if(i===4||i===5)return;const f=p.f;p.f=(x,y,z)=>f(x,y-DY,z);if(p.bb)p.bb=[[p.bb[0][0],p.bb[0][1]+DY,p.bb[0][2]],p.bb[1]]});
  return P}
function lungColor(x,y,z,nx,ny,nz,c){
  c.copy(lin('#E8A6A0'));
  c.lerp(lin('#D5878B'),clamp((-z-2)/7,0,1)*.45+clamp((-y-16)/8,0,1)*.2);
  const w=worley(x*.5+3,y*.5,z*.5);const edge=sstep(0,.1,w[1]-w[0]);
  c.lerp(lin('#C98088'),(1-edge)*.28);
  const f=fbm(x*.35,y*.35,z*.35);c.multiplyScalar(.9+.2*f);
  if(hn(Math.floor(x*2.2),Math.floor(y*2.2),Math.floor(z*2.2))>.985)c.lerp(lin('#8F7C86'),.35);
}
const LUNG={};
function lungSDF(s){const k=s<0?'r':'l';if(!LUNG['p'+k])LUNG['p'+k]=lungPrims(s);return LUNG['p'+k]}
function lungGeo(s,h){const P=lungSDF(s);const x0=s<0?-15.5:2.2,x1=s<0?-2.2:15.5;return sdfMesh(P,[x0,-24.5,-11.5],[x1,10,10.5],h||.22,lungColor)}
function lungMat(op){return new T.MeshPhysicalMaterial({vertexColors:true,roughness:.48,clearcoat:.55,clearcoatRoughness:.28,transparent:op!=null&&op<1,opacity:op==null?1:op})}

/* =========================================================
   ТРАХЕЯ с хрящевыми полукольцами (карина в 0, верх на y=11)
   ========================================================= */
function trachea(opt){opt=opt||{};const g=new T.Group();const H=11,R=1.05;
  const tissue=M('#E7C6BC',{roughness:.5}),inner=M('#B8686B',{roughness:.6,side:T.BackSide}),ring=MP('#F1EBE1',{roughness:.42,clearcoat:.4}),memb=M('#D1958E',{roughness:.6});
  const body=new T.Mesh(new T.CylinderGeometry(R,R*1.02,H,40,1,true),tissue);body.position.y=H/2+.1;g.add(body);
  const inn=new T.Mesh(new T.CylinderGeometry(R*.93,R*.95,H,40,1,true),inner);inn.position.y=H/2+.1;g.add(inn);
  const gap=1.15;const nR=18;const rg=[];
  for(let i=0;i<nR;i++){const y=.55+i*(H-.8)/(nR-1);const a0=-Math.PI/2+gap/2,a1=3*Math.PI/2-gap/2;const pts=[];for(let k=0;k<=20;k++){const a=a0+(a1-a0)*k/20;const rr0=R+.03+.02*Math.sin(i*1.7);pts.push(V(rr0*Math.cos(a),y+.06*Math.sin(a*2+i),rr0*Math.sin(a)))}
    rg.push([sweep(new T.CatmullRomCurve3(pts),40,t=>[.27+.03*Math.sin(t*Math.PI),.075],8),null])}
  g.add(new T.Mesh(mergeG(rg),ring));
  const mw=2*R*Math.sin(gap/2)+.2;const mb=new T.Mesh(new T.PlaneGeometry(mw,H,1,8),Object.assign(memb,{side:T.DoubleSide}));mb.position.set(0,H/2+.1,-R*Math.cos(gap/2)-.04);mb.rotation.y=Math.PI;g.add(mb);
  return g}
/* главные бронхи + бронхиальное дерево внутри лёгких */
function mainBronchi(){return {r:[V(0,.15,-.3),V(-1.4,-1.0,-.4),V(-2.9,-2.4,-.7),V(-4.4,-3.6,-.9)],l:[V(0,.15,-.3),V(1.9,-.8,-.4),V(3.7,-2.2,-.6),V(5.3,-3.5,-1.1)]}}
function bronchialTree(opt){opt=opt||{};setSeed(opt.seed||21);const segs=[];const B=mainBronchi();const ringsG=[];
  const ringAlong=(crv,r,n)=>{for(let i=1;i<n;i++){const t=i/n;const p=crv.getPointAt(t),tg=crv.getTangentAt(t);const q=new T.Quaternion().setFromUnitVectors(V(0,0,1),tg);ringsG.push([new T.TorusGeometry(r+.005,.075,6,28),MX(p,new T.Euler().setFromQuaternion(q),V(1,1,2.6))])}};
  const addTube=(a,b,r0,r1)=>{const crv=new T.LineCurve3(a,b);segs.push([sweep(crv,2,t=>{const r=r0+(r1-r0)*t;return [r,r]},8),null])};
  [['r',-1,.78],['l',1,.68]].forEach(([k,s,r])=>{const crv=new T.CatmullRomCurve3(B[k]);segs.push([sweep(crv,30,t=>[r,r],14),null]);ringAlong(crv,r,9)});
  const maxG=opt.gen||7;
  const P={'-1':lungSDF(-1),'1':lungSDF(1)};
  const inside=(s,p)=>sdfEval(P[s],p.x,p.y,p.z);
  function grow(s,p,dir,len,r,gen){
    let L=len,end;for(let k=0;k<6;k++){end=p.clone().addScaledVector(dir,L);if(inside(s,end)<-.5)break;L*=.7}
    if(inside(s,end)>-.2)return;
    addTube(p,end,r,r*.82);
    if(gen>=maxG)return;
    const ax=new T.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).cross(dir).normalize();
    for(const sgn of [-1,1]){const a=rr(.38,.62)*sgn;const d=dir.clone().applyAxisAngle(ax,a).applyAxisAngle(dir,rr(-.6,.6)).normalize();
      grow(s,end,d,len*rr(.74,.86),r*rr(.68,.76),gen+1)}}
  // долевые бронхи: правый 3, левый 2
  const R0=B.r[3],L0=B.l[3];
  [[V(-.4,.9,-.1),1],[V(-.35,-.2,.85),2],[V(-.25,-1,-.25),1.4]].forEach(([d,m])=>grow(-1,R0,d.normalize(),3.2*m,.5,1));
  [[V(.35,.9,.1),1],[V(.25,-1,-.1),1.4],[V(.4,-.3,.7),1.6]].forEach(([d,m])=>grow(1,L0,d.normalize(),3.0*m,.46,1));
  const g=new T.Group();
  g.add(new T.Mesh(mergeG(segs),MP('#EBD4CA',{roughness:.45,clearcoat:.3})));
  g.add(new T.Mesh(mergeG(ringsG),MP('#F3EEE5',{roughness:.4})));
  return g}

/* =========================================================
   ГОРТАНЬ: щитовидный и перстневидный хрящи, надгортанник, подъязычная кость
   (низ гортани на y=0)
   ========================================================= */
function larynx(){const g=new T.Group();
  const BOX=(c,h,rad,ry)=>{const cs=Math.cos(ry),sn=Math.sin(ry);return {f:(x,y,z)=>{const dx=x-c[0],dy=y-c[1],dz=z-c[2];const lx=cs*dx-sn*dz,lz=sn*dx+cs*dz;
    const qx=Math.abs(lx)-h[0],qy=Math.abs(dy)-h[1],qz=Math.abs(lz)-h[2];return Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0)-rad}}};
  const TH=.95,ST=Math.sin(TH),CT=Math.cos(TH),FZ=1.35,L=2.75;
  const ptop=u=>4.3+.32*u-1.05*Math.exp(-u*u/.3),pbot=u=>1.8+.28*Math.exp(-((u-.6)**2)/.4)-.12*u;
  const plate=(x,y,z)=>{const ax=Math.abs(x),pz=z-FZ;const u=ax*ST-pz*CT;let w=ax*CT+pz*ST;w+=.09*u*u-.05;
    const d=Math.max(Math.abs(w)-.1,-u-.05,u-L,y-ptop(Math.max(0,u)),pbot(Math.max(0,u))-y);return d-.06};
  const WL=.05-.09*L*L,HX=L*ST+WL*CT,HZ=FZ-L*CT+WL*ST;
  const horns=[CAP([-HX,ptop(L)-.2,HZ],[-HX-.1,ptop(L)+1.25,HZ-.25],.17,.11,.1),CAP([HX,ptop(L)-.2,HZ],[HX+.1,ptop(L)+1.25,HZ-.25],.17,.11,.1),CAP([-HX,pbot(L)+.2,HZ],[-HX+.15,pbot(L)-.75,HZ-.15],.17,.13,.1),CAP([HX,pbot(L)+.2,HZ],[HX-.15,pbot(L)-.75,HZ-.15],.17,.13,.1)];
  const thyF=(x,y,z)=>{let d=plate(x,y,z);for(const h of horns)d=Math.min(d,h.f(x,y,z));return d};
  const cric=(x,y,z)=>{const r=Math.hypot(x,z*1.08)-1.22;const ring=Math.hypot(r,(y-.55)/1.0)-.26;const lam=ELL([0,1.25,-1.0],[.95,.95,.3],0).f(x,y,z);return Math.min(ring,lam)};
  const core=CAP([0,-.2,-.15],[0,3.5,-.3],1.05,1.0,.3);
  const F=(x,y,z)=>{const a=core.f(x,y,z),b=thyF(x,y,z),c=cric(x,y,z);const sm=(p,q,k)=>{const h=Math.max(k-Math.abs(p-q),0);return Math.min(p,q)-h*h*.25/k};return sm(sm(a,b,.25),c,.15)};
  const geo=netMesh(F,[-2.6,-.5,-1.8],[2.6,5.6,2.4],.036,(x,y,z,nx,ny,nz,c)=>{const b=thyF(x,y,z),cr=cric(x,y,z);
    if(b<.06){c.copy(lin('#ECE3D0'));c.lerp(lin('#D9C8AE'),clamp(Math.abs(x)/2.2,0,1)*.45)}else if(cr<.06)c.copy(lin('#E6E1D4'));else{c.copy(lin('#DDAEA3'))}
    c.multiplyScalar(.93+.1*fbm(x*3,y*3,z*3))});
  g.add(new T.Mesh(geo,MP('#FFFFFF',{vertexColors:true,roughness:.42,clearcoat:.45})));
  // надгортанник за подъязычной костью
  const eg=sdfMesh([ELL([0,0,0],[.85,1.45,.16],.1),ELL([0,-.3,.5],[.66,1.6,.42],.2,true)],[-1.1,-1.7,-.5],[1.1,1.7,.6],.05,(x,y,z,nx,ny,nz,c)=>{c.copy(lin('#E2C79A'));c.multiplyScalar(.93+.1*fbm(x*4,y*4,z*4))});
  const ep=new T.Mesh(eg,MP('#FFFFFF',{vertexColors:true,roughness:.4}));ep.position.set(0,5.6,-.6);ep.rotation.x=-.5;g.add(ep);g.userData.epi=ep;
  // подъязычная кость (U) и щитоподъязычная мембрана
  const hy=new T.Mesh(sweep(new T.CatmullRomCurve3([V(-2.3,6.0,-1.5),V(-1.6,5.85,.55),V(0,5.8,1.3),V(1.6,5.85,.55),V(2.3,6.0,-1.5)]),40,t=>[.25,.19],10),MP('#E9DEC4',{roughness:.5}));g.add(hy);
  // щитоподъязычная мембрана: лента от верхнего края щитовидного хряща к кости
  {const hc=new T.CatmullRomCurve3([V(-2.3,6.0,-1.5),V(-1.6,5.85,.55),V(0,5.8,1.3),V(1.6,5.85,.55),V(2.3,6.0,-1.5)]);const N=40,pos=[],ind=[];
   for(let i=0;i<=N;i++){const t=i/N;const sgn=t<.5?-1:1;const u=Math.abs(t-.5)*2*L;const px=sgn*u*ST,pz=FZ-u*CT+.02;const a=V(px*1.03,ptop(u)-.05,pz+.05);const b=hc.getPointAt(t);pos.push(a.x,a.y,a.z,b.x,b.y-.15,b.z)}
   for(let i=0;i<N;i++){const k=i*2;ind.push(k,k+1,k+2,k+1,k+3,k+2)}
   const mg=new T.BufferGeometry();mg.setAttribute('position',new T.Float32BufferAttribute(pos,3));mg.setIndex(ind);mg.computeVertexNormals();
   g.add(new T.Mesh(mg,MP('#E2C9A8',{roughness:.6,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false})))}
  return g}

/* =========================================================
   ДИАФРАГМА — купол: справа выше, слева ниже; в центре сухожильный центр
   (верх правого купола около y=0)
   ========================================================= */
function diaphragm(opt){opt=opt||{};const A=13.0,Bz=9.4,NR=40,NA=110;const pos=[],col=[],ind=[];const c=new T.Color();
  const Y=(x,z,r)=>{let y=-Math.pow(r,2.2)*(4.6+3.6*sstep(3,-7,z));y+=2.6*Math.exp(-((x+6.2)**2+(z+.5)**2)/34)+1.8*Math.exp(-((x-6.4)**2+(z+.5)**2)/32)-.5*Math.exp(-(x*x+(z-2.5)**2)/14);return y-.3};
  for(let i=0;i<=NR;i++){const r=i/NR;for(let j=0;j<=NA;j++){const a=j/NA*Math.PI*2;const x=A*r*Math.cos(a),z=Bz*r*Math.sin(a)-.8;pos.push(x,Y(x,z,r),z);
    const tr=.33+.1*Math.cos(3*a+Math.PI/2);const ten=sstep(tr+.06,tr-.04,r);
    c.copy(lin('#A9473E'));c.multiplyScalar(.84+.2*(.5+.5*Math.sin(a*70+r*6))*(.7+.3*vnoise(a*8,r*12,1)));
    c.lerp(lin('#CFC8BD'),ten);c.multiplyScalar(.95+.08*vnoise(x*.8,z*.8,3));col.push(c.r,c.g,c.b)}}
  for(let i=0;i<NR;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;ind.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ind);g.computeVertexNormals();
  const m=new T.Mesh(g,MP('#FFFFFF',{vertexColors:true,roughness:.5,clearcoat:.35,side:T.DoubleSide}));
  m.userData.base=Float32Array.from(pos);m.userData.A=A;m.userData.B=Bz;
  // ножки диафрагмы у позвоночника
  const grp=new T.Group();grp.add(m);
  grp.userData.sheet=m;return grp}
/* ДИАФРАГМА v2: край крепится к рёберной дуге, купол прилегает к основаниям лёгких */
function diaphragm2(lungs,opt){opt=opt||{};const cs=opt.cs||1.05,cy=opt.cy===undefined?-2.5:opt.cy;
  const NA=120,NR=34,cz=-.6;
  // 1) рёберная дуга: самая нижняя точка рёбер/хрящей в каждом направлении
  const rim=[];for(let j=0;j<NA;j++)rim.push(null);
  const addP=p=>{const x=p.x*cs,y=p.y+cy,z=p.z*cs;const a=(Math.atan2(z-cz,x)+Math.PI*2)%(Math.PI*2);const j=Math.floor(a/(Math.PI*2)*NA)%NA;const r=Math.hypot(x,z-cz);
    if(r<3)return;if(!rim[j]||y<rim[j].y)rim[j]={x,y,z,r}};
  for(const s of [-1,1]){for(let k=5;k<12;k++){const c=ribCurve(k,s);for(let i=0;i<=80;i++)addP(c.getPointAt(i/80))}
    for(let k=5;k<10;k++){try{const c=cartCurve(k,s);for(let i=0;i<=30;i++)addP(c.getPointAt(i/30))}catch(e){}}}
  for(let j=0;j<NA;j++)if(!rim[j]){let a=j,b=j;while(!rim[(a+NA)%NA])a--;while(!rim[b%NA])b++;const A=rim[(a+NA)%NA],B=rim[b%NA],t=(j-a)/(b-a);rim[j]={x:0,z:0,y:A.y+(B.y-A.y)*t,r:A.r+(B.r-A.r)*t}}
  // сгладить и уложить внутрь стенки
  let ry=rim.map(p=>p.y),rr=rim.map(p=>p.r);
  for(let it=0;it<6;it++){ry=ry.map((v,j)=>(ry[(j-1+NA)%NA]+2*v+ry[(j+1)%NA])/4);rr=rr.map((v,j)=>(rr[(j-1+NA)%NA]+2*v+rr[(j+1)%NA])/4)}
  rr=rr.map(v=>v*.93);ry=ry.map(v=>v+.5);
  // 2) высота куполов = дно лёгких над центром
  const v=new T.Vector3();const H={};
  lungs.forEach(m=>{m.updateMatrixWorld(true);const p=m.geometry.attributes.position,nr=m.geometry.attributes.normal;const arr=[];let sx=0,n=0;
    for(let i=0;i<p.count;i++){if(nr&&nr.getY(i)>-.5)continue;v.fromBufferAttribute(p,i).applyMatrix4(m.matrix);const ax=Math.abs(v.x);if(ax<4||ax>11.5||v.z<-6||v.z>4)continue;arr.push(v.y);sx+=v.x;n++}
    arr.sort((p,q)=>p-q);H[sx<0?'r':'l']={y:arr[Math.floor(arr.length*.5)],x:sx/n}});
  const Hr=H.r.y-.12,Hl=H.l.y-.12;
  const smax=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25};
  const top=(x,z)=>{const dr=Hr-((x-H.r.x)**2/70+(z+.5)**2/60)*1.6,dl=Hl-((x-H.l.x)**2/70+(z+.5)**2/60)*1.6;return smax(dr,dl,3)-.5*Math.exp(-(x*x)/6-(z-2)**2/20)};
  // 3) сетка
  const pos=[],col=[],ind=[],rad=[];const c=new T.Color();
  for(let i=0;i<=NR;i++){const r=i/NR;for(let j=0;j<=NA;j++){const jj=j%NA,a=jj/NA*Math.PI*2;
    const R=rr[jj]*r,x=Math.cos(a)*R,z=cz+Math.sin(a)*R;const t=top(x,z);
    const y=t-(5.6-2.2*Math.pow(Math.max(0,Math.sin(a)),2))*Math.pow(sstep(.5,1,r),1.5);pos.push(x,y,z);rad.push(r);
    const tr=.36+.1*Math.cos(3*a+Math.PI/2);const ten=sstep(tr+.07,tr-.04,r);
    c.copy(lin('#A8453C'));c.multiplyScalar(.82+.22*(.5+.5*Math.sin(a*90+r*4))*(.7+.3*vnoise(a*9,r*14,1)));
    c.lerp(lin('#D6CFC3'),ten);c.multiplyScalar(.95+.08*vnoise(x*.8,z*.8,3));col.push(c.r,c.g,c.b)}}
  for(let i=0;i<NR;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;ind.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ind);g.computeVertexNormals();
  const m=new T.Mesh(g,MP('#FFFFFF',{vertexColors:true,roughness:.5,clearcoat:.35,side:T.DoubleSide}));
  m.userData.base=Float32Array.from(pos);m.userData.rad=rad;
  const grp=new T.Group();grp.add(m);grp.userData.sheet=m;return grp}

/* опустить купол: amt 0..1 (вдох) */
function diaphragmBreath(grp,amt,depth){const m=grp.userData.sheet;const b=m.userData.base;const p=m.geometry.attributes.position;const A=m.userData.A,Bz=m.userData.B;depth=depth||2.2;
  const rd=m.userData.rad;for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1],z=b[i*3+2];const r=rd?rd[i]:Math.min(1,Math.hypot(x/A,z/Bz));p.setY(i,y-amt*depth*(1-r*r))}
  p.needsUpdate=true;m.geometry.computeVertexNormals()}

/* =========================================================
   СЕРДЦЕ с крупными сосудами (для контекста)
   ========================================================= */
function heart(){const P=[ELL([1.8,-15.2,3.8],[4.6,5.8,4.0],1.2,false,[0,.2,.62]),ELL([-1.9,-12.8,2.6],[2.6,3.3,2.8],1.0),ELL([2.6,-11.5,1.0],[2.4,2.0,2.4],1.0),
    CAP([.4,-10.5,3.0],[.7,-5.5,2.2],1.3,1.25,.6),CAP([.7,-5.5,2.2],[1.6,-3.6,-.8],1.25,1.15,.5),CAP([1.6,-3.6,-.8],[2.0,-5.5,-5.4],1.15,1.1,.5),CAP([2.0,-5.5,-5.4],[2.0,-22,-6.6],1.1,1.0,.4),
    CAP([2.2,-11.3,5.3],[1.4,-7.2,3.0],1.3,1.2,.6),CAP([-2.3,-9.6,1.6],[-2.0,-3.0,1.2],1.0,.95,.5),CAP([-1.6,-17.5,1.4],[-1.8,-21,1.0],1.0,1.0,.4)];
  const g=sdfMesh(P,[-5.5,-23,-8.5],[7.5,-2,9],.18,(x,y,z,nx,ny,nz,c)=>{
    const vessel=y>-9.8||(y<-17&&x<-.8)||z<-3.5;c.copy(lin(vessel?'#C98B7E':'#9D3A34'));
    
    if(y>-9.8&&x>1&&z>1.5)c.copy(lin('#C78A86'));
    c.multiplyScalar(.9+.18*fbm(x*.9,y*.9,z*.9))});
  const hm=new T.Mesh(g,MP('#FFFFFF',{vertexColors:true,roughness:.45,clearcoat:.5}));hm.geometry.translate(0,2.6,0);hm.geometry.scale(.92,.92,.92);return hm}

/* =========================================================
   ГРУДНАЯ КЛЕТКА: позвоночник, 12 пар рёбер, хрящи, грудина, ключицы,
   межрёберные мышцы
   ========================================================= */
const RIB={A:[6.4,9.8,11.8,13.0,13.8,14.3,14.5,14.3,13.7,12.6,10.8,8.8],drop:[3.4,4.8,5.8,6.6,7.2,7.6,7.8,7.8,7.4,6.4,4.4,2.4]};
function ribY(k){return 9.6-k*2.35}
function ribCurve(k,s){const A=RIB.A[k],dr=RIB.drop[k],y=ribY(k);const fl=k>=10;
  const pts=[V(s*1.7,y,-8.3),V(s*3.9,y+.35,-9.6),V(s*A*.9,y-dr*.22,-6.3),V(s*A,y-dr*.45,-1.2),V(s*A*.9,y-dr*.7,4.0)];
  if(!fl)pts.push(V(s*A*.62,y-dr*.92,7.6),V(s*Math.max(4.2,A*.42),y-dr,9.0));
  return new T.CatmullRomCurve3(pts)}
function sternumY(k){return 5.4-k*2.15}
function cartCurve(k,s){const c=ribCurve(k,s);const e=c.getPointAt(1);
  if(k<=6)return new T.CatmullRomCurve3([e,V(s*(Math.abs(e.x)*.55+1.0),(e.y+sternumY(k))/2-.2*k*.2,9.7),V(s*1.75,sternumY(k),10.1)]);
  const t=cartCurve(k-1,s).getPointAt(.55);return new T.CatmullRomCurve3([e,e.clone().lerp(t,.5).add(V(s*.4,-.4,.5)),t])}
function ribCage(opt){opt=opt||{};const g=new T.Group();const bone=MP('#EBE1C9',{roughness:.5,clearcoat:.25}),cart=MP('#D7E2E2',{roughness:.35,clearcoat:.5});
  const ribs=[];
  for(let k=0;k<12;k++){for(const s of [-1,1]){const rg=new T.Group();const c=ribCurve(k,s);
      rg.add(new T.Mesh(sweep(c,60,t=>[.62+.12*Math.sin(t*3),.26],10),bone));
      if(k<10)rg.add(new T.Mesh(sweep(cartCurve(k,s),24,t=>[.45,.3],8),cart));
      // поворот вокруг оси через головку ребра
      const piv=V(s*1.7,ribY(k),-8.3);const ax=V(s*.62,0,.78).normalize();rg.userData={piv,ax,k,s};
      g.add(rg);ribs.push(rg)}}
  // грудина
  const st=sdfMesh([ELL([0,4.0,9.7],[2.7,2.3,.75],.6),ELL([0,-1.9,10.35],[1.75,6.3,.62],.9),ELL([0,-9.3,10.45],[.62,1.35,.3],.35),SPH([0,6.6,9.6],.9,.4,true)],[-3,-13.5,8.2],[3,7.8,11.8],.12,(x,y,z,nx,ny,nz,c)=>{c.copy(lin('#E8DDC4'));c.multiplyScalar(.9+.15*fbm(x*2,y*2,z*2))});
  const stm=new T.Mesh(st,MP('#FFFFFF',{vertexColors:true,roughness:.5}));g.add(stm);
  // ключицы
  [-1,1].forEach(s=>g.add(new T.Mesh(sweep(new T.CatmullRomCurve3([V(s*2.0,6.6,9.4),V(s*6,7.3,8.6),V(s*10.5,8.0,4.6),V(s*14.5,9.4,1.0)]),40,t=>[.62,.5],10),bone)));
  // позвоночник
  const vb=[];for(let i=0;i<14;i++){const y=10.6-i*2.35;vb.push([new T.CylinderGeometry(1.55+i*.04,1.6+i*.04,1.75,22),MX(V(0,y,-10.2))]);
    vb.push([new T.BoxGeometry(.7,1.3,3.4),MX(V(0,y-.6,-13.0),new T.Euler(-.55,0,0))]);
    vb.push([new T.BoxGeometry(5.0,.7,.9),MX(V(0,y+.1,-11.6))])}
  g.add(new T.Mesh(mergeG(vb),bone));
  const dc=[];for(let i=0;i<13;i++)dc.push([new T.CylinderGeometry(1.5+i*.04,1.5+i*.04,.6,22),MX(V(0,10.6-i*2.35-1.17,-10.2))]);
  g.add(new T.Mesh(mergeG(dc),M('#C9D6DA',{roughness:.5})));
  // межрёберные мышцы (по желанию: только одна сторона)
  const ic=[];const sides=opt.ic===undefined?[1]:opt.ic;
  sides.forEach(s=>{for(let k=0;k<10;k++){const c1=ribCurve(k,s),c2=ribCurve(k+1,s);const N=40;const pos=[],col=[],ind=[];const cc=new T.Color();
    for(let i=0;i<=N;i++){const t=.1+.72*i/N;const a=c1.getPointAt(t),b=c2.getPointAt(Math.min(1,t*1.02));
      for(let j=0;j<=4;j++){const u=j/4;const p=a.clone().lerp(b,u);const nrmOut=V(p.x,0,p.z).normalize().multiplyScalar(-.15);p.add(nrmOut);pos.push(p.x,p.y,p.z);
        cc.copy(lin('#A9443C'));cc.multiplyScalar(.8+.3*(.5+.5*Math.sin((i*2.4+j*3.1)*1.3)));col.push(cc.r,cc.g,cc.b)}}
    for(let i=0;i<N;i++)for(let j=0;j<4;j++){const a=i*5+j,b=a+5;ind.push(a,b,a+1,b,b+1,a+1)}
    const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(pos,3));gg.setAttribute('color',new T.Float32BufferAttribute(col,3));gg.setIndex(ind);gg.computeVertexNormals();
    const mm=new T.Mesh(gg,new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide,transparent:true,opacity:opt.icOp||.88}));mm.userData={k,s,ic:true};ic.push(mm);
    ribs.find(r=>r.userData.k===k&&r.userData.s===s).add(mm)}});
  g.userData={ribs,sternum:stm};return g}
/* вдох: рёбра поднимаются вверх и в стороны */
function ribBreath(cage,amt){cage.userData.ribs.forEach(r=>{const {piv,ax,k}=r.userData;const ang=-amt*(.055+.012*Math.min(k,6));
    r.position.set(0,0,0);r.quaternion.setFromAxisAngle(ax,ang);const p=piv.clone().applyQuaternion(r.quaternion);r.position.copy(piv).sub(p)});
  cage.userData.sternum.position.set(0,amt*.55,amt*.65)}

/* =========================================================
   ДЫХАТЕЛЬНАЯ СИСТЕМА ЦЕЛИКОМ (органы, карина в 0)
   ========================================================= */
function respSystem(opt){opt=opt||{};const g=new T.Group();const parts={};
  parts.larynx=larynx();parts.larynx.position.y=11.0;
  parts.trachea=trachea();
  parts.tree=bronchialTree({gen:opt.gen||7});
  const lm=lungMat(opt.lungOp);parts.rl=new T.Mesh(lungGeo(-1,opt.h),lm);parts.ll=new T.Mesh(lungGeo(1,opt.h),lm.clone());
  parts.rl.scale.y=parts.ll.scale.y=parts.tree.scale.y=.86;
  parts.dia=diaphragm2([parts.rl,parts.ll],opt);
  for(const k in parts)g.add(parts[k]);g.userData.parts=parts;return g}

/* =========================================================
   АЛЬВЕОЛЫ: гроздь пузырьков на конце бронхиолы + сеть капилляров
   (единица модели — условная, ~1 = 0,1 мм)
   ========================================================= */
function alvCenters(){setSeed(5);const C=[];const tries=[[0,0,0]];
  const base=[[0,1.2,0],[1.25,.55,.2],[-1.2,.6,.15],[.6,1.0,1.1],[-.55,1.05,1.05],[.65,1.05,-1.05],[-.6,1.0,-1.0],[0,-.15,1.2],[1.15,-.35,-.7],[-1.15,-.3,-.6],[1.3,-.4,.85],[-1.25,-.45,.85],[0,-.5,-1.25],[0,2.1,.3],[.95,1.9,-.3],[-.95,1.85,-.2],[.2,1.95,-1.1]];
  base.forEach(b=>C.push([b[0]*1.1,b[1]*1.1+1.6,b[2]*1.1,.78+rnd()*.12]));return C}
function alveoliSDF(cut){const C=alvCenters();const P=[];C.forEach(c=>P.push(SPH([c[0],c[1],c[2]],c[3],.22)));P.push(CAP([0,-1.6,0],[0,.9,0],.5,.62,.35));
  const outer=(x,y,z)=>sdfEval(P,x,y,z);
  const inner=(x,y,z)=>{let d=1e9;for(const c of C){d=Math.min(d,Math.hypot(x-c[0],y-c[1],z-c[2])-(c[3]-.1))}const dt=(()=>{const t=clamp((y+1.6)/2.5,0,1);return Math.hypot(x,z)-(.4+.1*t)})();d=Math.min(d,Math.max(dt,y-1.0));return d};
  return (x,y,z)=>{let d=Math.max(outer(x,y,z),-inner(x,y,z));if(cut)d=Math.max(d,z-cut);return d}}
function alveoli(opt){opt=opt||{};const F=alveoliSDF(opt.cut);const geo=netMesh(F,[-2.8,-1.8,-2.6],[2.8,4.6,2.6],opt.h||.04,(x,y,z,nx,ny,nz,c)=>{
    c.copy(lin('#F0B7B2'));c.multiplyScalar(.92+.12*fbm(x*6,y*6,z*6));if(opt.cut&&Math.abs(z-opt.cut)<.03)c.copy(lin('#E99A96'))});
  const g=new T.Group();g.add(new T.Mesh(geo,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,clearcoat:.6,clearcoatRoughness:.25,side:T.DoubleSide,transparent:opt.op!=null,opacity:opt.op==null?1:opt.op})));
  // капилляры: густая сеточка; тёмно-красная кровь приходит слева, алая уходит справа
  const C=alvCenters();setSeed(9);const outerP=[];C.forEach(c=>outerP.push(SPH([c[0],c[1],c[2]],c[3],.22)));
  const cg=[];const cc=new T.Color(),dk=lin('#4A1C3C'),br=lin('#D52E38');
  const flush=pts=>{if(pts.length<3)return;const tg=new T.TubeGeometry(new T.CatmullRomCurve3(pts),pts.length*3,opt.capR||.03,5);const p=tg.attributes.position;const col=[];
    for(let i=0;i<p.count;i++){cc.copy(dk).lerp(br,clamp((p.getX(i)+2.2)/4.4,0,1));col.push(cc.r,cc.g,cc.b)}tg.setAttribute('color',new T.Float32BufferAttribute(col,3));cg.push([tg,null])};
  // сеть капилляров плотно облегает каждый пузырёк: точки на сфере, каждая связана с 3 соседями
  const cr=opt.capR||.024;
  C.forEach((c,ci)=>{const N=opt.net||120,r=c[3]+cr*.9,ctr=V(c[0],c[1],c[2]);const pts=[];
    for(let i=0;i<N;i++){const yy=1-2*(i+.5)/N,rad=Math.sqrt(1-yy*yy),th=i*2.39996+ci;const d=V(Math.cos(th)*rad,yy,Math.sin(th)*rad).add(V(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(.22)).normalize();
      const p=ctr.clone().addScaledVector(d,r);if(sdfEval(outerP,p.x,p.y,p.z)<-.05)continue;if(opt.cut&&p.z>opt.cut-.02)continue;pts.push({p,d})}
    const seen=new Set();
    pts.forEach((A,i)=>{const nb=pts.map((B,j)=>[A.p.distanceToSquared(B.p),j]).filter(q=>q[1]!==i).sort((u,v)=>u[0]-v[0]).slice(0,3);
      nb.forEach(([dd,j])=>{const key=i<j?i+'_'+j:j+'_'+i;if(seen.has(key)||dd>(r*.55)**2)return;seen.add(key);const B=pts[j];
        const arc=[];for(let k=0;k<=4;k++){const t=k/4;const d=A.d.clone().lerp(B.d,t).normalize();const w=1+.035*Math.sin(t*Math.PI)*(((i+j)%2)?1:-1);arc.push(ctr.clone().addScaledVector(d,r*w))}
        if(arc.some(p=>sdfEval(outerP,p.x,p.y,p.z)<-.06))return;
        const tg=new T.TubeGeometry(new T.CatmullRomCurve3(arc),6,cr,5);const p=tg.attributes.position;const col=[];
        for(let q=0;q<p.count;q++){cc.copy(dk).lerp(br,clamp((p.getX(q)+2.0)/4.0,0,1));col.push(cc.r,cc.g,cc.b)}tg.setAttribute('color',new T.Float32BufferAttribute(col,3));cg.push([tg,null])})})});
  const capM=new T.Mesh(mergeG(cg),M('#FFFFFF',{vertexColors:true,roughness:.4}));g.add(capM);g.userData.cap=capM;
  return g}
/* эритроцит: двояковогнутый диск */
function rbcGeo(r){r=r||.3;const pts=[];for(let i=0;i<=24;i++){const t=i/24;const x=r*t;const h=r*(.42*Math.sqrt(Math.max(0,1-t*t))*(.35+1.6*t*t)+.02);pts.push(new T.Vector2(x,h))}
  for(let i=24;i>=0;i--){const t=i/24;const x=r*t;const h=-r*(.42*Math.sqrt(Math.max(0,1-t*t))*(.35+1.6*t*t)+.02);pts.push(new T.Vector2(x,h))}
  pts.reverse();const g=new T.LatheGeometry(pts,32);g.computeVertexNormals();return g}

/* молекулы (цвета уроков 25–27: оранжевый = кислород, синий = углекислый газ) */
const MOLM={};function molMat(k){if(MOLM[k])return MOLM[k];const c={o:'#C2650E',c:'#1769AA',cl:'#7DB8EA'}[k];return MOLM[k]=M(c,{roughness:.32})}
function molecule(type,s){s=s||1;const g=new T.Group();
  if(type==='o2'){[-1,1].forEach(k=>{const o=new T.Mesh(new T.SphereGeometry(.135*s,18,12),molMat('o'));o.position.x=k*.12*s;g.add(o)})}
  else{g.add(new T.Mesh(new T.SphereGeometry(.15*s,18,12),molMat('c')));[-1,1].forEach(k=>{const o=new T.Mesh(new T.SphereGeometry(.13*s,18,12),molMat('cl'));o.position.x=k*.24*s;g.add(o)})}
  return g}


/* =========================================================
   СТЕКЛЯННЫЙ ТОРС (координаты тела: карина на y=9) и голова в разрезе
   ========================================================= */
const OY=9;
function headPrims(){return [
  ELL([0,39,-1.2],[7.4,9.2,9.6],0),ELL([0,32,1.8],[6.0,7.6,7.4],2),ELL([0,27.3,3.0],[4.6,3.0,4.6],2),SPH([0,26.7,6.2],1.7,1.5),
  ELL([-4,31.5,4.4],[2.4,2.6,2.6],1.5),ELL([4,31.5,4.4],[2.4,2.6,2.6],1.5),
  CAP([0,35.4,8.5],[0,31.9,10.5],.7,1.15,.8),SPH([-1.05,31.8,9.3],.8,.6),SPH([1.05,31.8,9.3],.8,.6),
  ELL([0,36.3,7.0],[4.8,1.2,1.6],1.2),SPH([-2.6,34.4,8.4],1.15,.8,true),SPH([2.6,34.4,8.4],1.15,.8,true),
  ELL([0,29.3,8.2],[2.2,.6,.9],.6),ELL([-7.1,33.2,-1],[.9,2.9,1.9],.5),ELL([7.1,33.2,-1],[.9,2.9,1.9],.5),
  CAP([0,28.5,-1.8],[0,15.5,-1.0],5.3,5.9,2.5)]}
function torsoPrims(){const P=headPrims();
  P.push(ELL([0,2,0],[15.0,17,10.5],3),CAP([-15.5,13.2,-1.2],[15.5,13.2,-1.2],5.6,5.6,4),
    CAP([0,17,-2.5],[-12,14,-1.5],4.5,4.5,4),CAP([0,17,-2.5],[12,14,-1.5],4.5,4.5,4),
    SPH([-19,10.8,-.8],5.8,3),SPH([19,10.8,-.8],5.8,3),CAP([-19.8,10,-.8],[-21.2,-2.5,-.8],5.6,4.9,2),CAP([19.8,10,-.8],[21.2,-2.5,-.8],5.6,4.9,2),
    ELL([-7.5,6.5,7.6],[7.0,4.6,3.2],3),ELL([7.5,6.5,7.6],[7.0,4.6,3.2],3),
    ELL([0,-17,.6],[13.4,14,10],4),ELL([0,-28,0],[14.5,7,10],4));
  P.push({isect:true,k:.8,f:(x,y,z)=>-(y+31)});return P}
function torsoGlass(opt){opt=opt||{};const P=torsoPrims();const geo=sdfMesh(P,[-28,-32,-13.5],[28,49.5,14],opt.h||.45);
  const m=new T.Mesh(geo,glassMat('#D8ECF6',opt.op==null?.07:opt.op,opt.rim==null?.42:opt.rim));m.renderOrder=10;return m}
function stand(){const g=new T.Group();const wood=M('#6E4A30',{roughness:.55}),steel=M('#9AA3A8',{roughness:.3,metalness:.6});
  const b=new T.Mesh(new T.CylinderGeometry(13,14,2.4,64),wood);b.position.y=-46;g.add(b);
  const r=new T.Mesh(new T.CylinderGeometry(1.3,1.3,14,24),steel);r.position.y=-38;g.add(r);
  const c=new T.Mesh(new T.CylinderGeometry(9,7,1.2,48),steel);c.position.y=-31.6;g.add(c);return g}
/* просвет дыхательных путей (координаты тела); st='breathe'|'swallow' */
function lumenPrims(st){return [
  ELL([0,34.0,4.4],[1.25,2.5,4.5],.8),CAP([0,32.0,9.7],[0,33.0,7.6],.55,.8,.5),
  ELL([0,33.0,-.6],[1.5,1.9,1.5],.8),CAP([0,32.6,-1.0],[0,23.8,-1.3],1.3,1.05,.7),
  ELL([0,29.4,4.0],[2.0,.5,3.8],.5),CAP([0,29.2,1.0],[0,28.4,-.6],.75,.75,.5),
  SPH([0,24.6,-.2],.9,.5),CAP([0,24.6,.4],[0,20.6,.7],.85,.8,.5),CAP([0,20.6,.7],[0,OY-3,.5],.95,.95,.4),
  CAP([0,23.8,-1.5],[0,OY-3,-2.6],.42,.42,.4)]}
function airwayGeo(h){const L0=lumenPrims();const P=[L0[0],L0[1],L0[2],L0[3],L0[6],L0[7],L0[8]];P.push({isect:true,k:.3,f:(x,y,z)=>-(y-(OY+8.6))});return sdfMesh(P,[-2.5,OY+7.8,-4],[2.5,37.5,11],h||.2,(x,y,z,nx,ny,nz,c)=>{c.copy(lin('#D97A7C'));if(z<-1.4&&y<23.6)c.copy(lin('#D9A08A'));c.multiplyScalar(.92+.12*fbm(x,y,z))})}
/* голова и шея в срединном разрезе: видна поверхность среза x=0 */
function headSection(st){st=st||'breathe';const sw=st==='swallow';
  const tis=headPrims();const L=lumenPrims(st);
  const NECK=CAP([0,24,-2.4],[0,12.2,-2.2],6.0,6.3,2.5);
  const Pout=tis.concat([NECK]);
  const P=Pout.slice();
  P.push(ELL([0,28.05,7.85],[2.0,.55,.85],.5));// нижняя губа
  L.forEach(p=>P.push(Object.assign({},p,{sub:true,k:p.k==null?.3:Math.min(p.k,.4)})));
  // носовые раковины на боковой стенке: нижняя самая длинная, верхняя короткая и сзади
  P.push(ELL([-1.15,35.55,2.6],[.55,.5,1.9],.35,false,[-.18,0,0]),
         ELL([-1.15,34.25,3.9],[.62,.66,3.2],.35,false,[-.12,0,0]),ELL([-1.0,33.7,4.6],[.35,.35,2.6],.3),
         ELL([-1.15,32.55,4.7],[.66,.72,4.0],.35,false,[-.06,0,0]),ELL([-1.0,32.0,4.9],[.35,.35,3.4],.3));
  // мягкое нёбо с язычком: висит (дыхание) или поднято и закрывает носоглотку (глотание)
  P.push(sw?CAP([0,30.4,1.2],[0,31.7,-2.3],.44,.42,.3):CAP([0,30.3,1.2],[0,28.7,-.25],.42,.32,.3));
  if(!sw)P.push(SPH([0,28.75,-.25],.38,.2));
  // голосовые складки
  P.push(ELL([-.85,22.6,.7],[.38,.22,.85],.15));
  P.push({isect:true,k:0,f:(x,y,z)=>x});
  P.push({isect:true,k:.4,f:(x,y,z)=>-(y-12)});
  const inE=(c,r,x,y,z)=>((y-c[0])/r[0])**2+((z-c[1])/r[1])**2<1;// в плоскости среза (y,z)
  const eV=(c,r,y,z)=>((y-c[0])/r[0])**2+((z-c[1])/r[1])**2;
  const seg=(y,z,ay,az,by,bz)=>{const vy=by-ay,vz=bz-az;let t=((y-ay)*vy+(z-az)*vz)/(vy*vy+vz*vz);t=t<0?0:t>1?1:t;return [Math.hypot(y-ay-vy*t,z-az-vz*t),t]};
  // дно черепа: передняя ямка над носом, турецкое седло, задняя ямка под мозжечком
  const floorY=z=>31.7+5.5*sstep(-4.2,1.6,z)-.55*Math.exp(-(((z+.3)/.6)**2));
  const tent=z=>35.4+.22*(-2.6-z);// намёт мозжечка
  const C=h=>lin(h);
  const cB=C('#EFE4CC'),cBd=C('#E2D2B0'),cBr=C('#EDCBC3'),cGy=C('#BE8981'),cWm=C('#F6EAE2'),cTh=C('#D9AEA8'),cCb=C('#DDA7A2'),cCbw=C('#F5E6DE'),
    cCord=C('#F1E4D6'),cCsf=C('#CFE2EA'),cDisc=C('#BFD5DC'),cMus=C('#CF7F72'),cSoft=C('#E2A08E'),cSkin=C('#E3AA93'),cFat=C('#F3DBAF'),cLip=C('#C85F67'),
    cTooth=C('#FBF8EE'),cTong=C('#C4585A'),cMuc=C('#D46F73'),cEso=C('#D99A86'),cThy=C('#A9473F'),cCart=C('#E9EEE6'),cSin=C('#D8E3E6');
  const col=(x,y,z,nx,ny,nz,c)=>{
    const cut=x>-.12&&nx>.6;
    if(!cut){c.copy(lin('#E9B9A1'));if(sdfEval(L,x,y,z)<.35)c.copy(cMuc);c.multiplyScalar(.93+.1*fbm(x*.8,y*.8,z*.8));return}
    const lum=sdfEval(L,x,y,z);
    const depth=-sdfEval(Pout,x,y,z);
    c.copy(cSoft);
    // мышцы шеи сзади
    if(z<-6.9&&y<31.5)c.copy(cMus).multiplyScalar(.92+.12*Math.abs(Math.sin(y*2.2+z*.7)));
    // череп и мозг
    const fy=floorY(z);const inSk=inE([39,-1.2],[9.2,9.6],y,z);const ein=eV([39.4,-1.5],[8.4,8.8],y,z);
    let brain=ein<1&&y>fy+.45;
    if(inSk&&y>fy-.9&&!brain){c.copy(cB);if(ein<1.08&&ein>.0)c.lerp(cBd,.35+.3*fbm(y*1.5,z*1.5,5));}
    if(brain){
      c.copy(cBr);
      // извилины: волнистые борозды медиальной поверхности
      const v=fbm(y*.2,z*.2,3)*7+.35*Math.sin(y*.9+z*.4);const fr=v-Math.floor(v);if(fr<.075)c.copy(cGy);else if(fr<.2)c.lerp(cGy,.22);else if(fr>.6)c.lerp(cWm,.18);
      if(ein>.9)c.lerp(cGy,.45);// серое вещество у края
      // мозолистое тело (белая дуга) и таламус
      const o=eV([39.7,-.9],[1.75,4.3],y,z),i=eV([39.35,-.8],[1.05,3.45],y,z);
      if(o<1&&i>1&&y>38.6)c.copy(cWm);
      if(eV([37.7,-1.1],[1.15,1.6],y,z)<1)c.copy(cTh);
      // мозжечок под намётом: листки и «древо жизни»
      if(y<tent(z)&&z<-3.6){c.copy(cCb);const dy=y-33.9,dz=z+6.6,a=Math.atan2(dy,dz),r=Math.hypot(dy,dz);
        if(Math.sin(r*8.5+1.6*Math.sin(a*5))>.62)c.copy(cGy);
        if(r<2.0&&Math.abs(Math.sin(a*4.5+r*.6))<.16+.12*(1-r/2))c.copy(cCbw)}
      if(Math.abs(y-tent(z))<.12&&z<-2.6)c.copy(cB);
      // ствол мозга с мостом
      const [dbs,tb]=seg(y,z,37.0,-1.6,31.0,-6.0);if(dbs<.78+.55*Math.exp(-(((tb-.33)/.15)**2))&&!(y<tent(z)&&z<-4.6&&dbs>.7))c.copy(cWm).lerp(cTh,.25)}
    // лобная пазуха
    if(eV([37.4,7.55],[1.05,.42],y,z)<1)c.copy(cSin);
    // позвоночник: тела позвонков с дисками, канал со спинным мозгом, остистые отростки
    if(y<30.7&&z<-2.95&&z>-5.05){const yy=((y-6)%2.35+2.35)%2.35;c.copy(yy<.5?cDisc:cB);if(yy>=.5&&(z>-3.12||z<-4.88||yy<.66||yy>2.19))c.copy(cBd)}
    if(y<30.7&&y>29.3&&z<=-2.95&&z>-3.6)c.copy(cB);// зуб второго позвонка
    if(y<32.6&&z<-5.25&&z>-6.75&&!brain){c.copy(cCsf);if(Math.abs(z+6.0)<.45)c.copy(cCord)}
    if(y<30.2&&z<-6.95&&z>-8.6){const yy=((y+(z+6.95)*.55-6.6)%2.35+2.35)%2.35;if(yy<1.05)c.copy(cB)}
    if(y<31.0&&y>30.2&&z<-6.95&&z>-7.9)c.copy(cB);// дуга атланта
    // нёбо: твёрдое (кость) и мягкое
    if(y>30.0&&y<30.7&&z>1.4&&z<8.4)c.copy(cB);
    // язык с веером мышечных волокон
    const tg=eV([27.4,3.3],[2.4,4.3],y,z)<1;
    if(tg&&lum>.05){c.copy(cTong);const a=Math.atan2(y-25.4,z-5.8);c.multiplyScalar(.88+.18*Math.abs(Math.sin(a*22)))}
    // нижняя челюсть (подбородок) и подъязычная кость
    if(eV([26.0,6.55],[1.25,1.0],y,z)<1){c.copy(eV([26.0,6.55],[1.0,.72],y,z)<1?cBd:cB)}
    if(eV([23.55,2.9],[.33,.62],y,z)<1)c.copy(cB);
    // губы и резцы
    const lip=eV([29.25,8.45],[.72,.95],y,z)<1||eV([28.05,8.15],[.66,.9],y,z)<1;
    if(lip)c.copy(cLip);
    if(seg(y,z,30.25,7.55,28.75,7.95)[0]<.3)c.copy(cTooth);
    if(seg(y,z,26.9,7.05,28.55,7.45)[0]<.28)c.copy(cTooth);
    // гортань: щитовидный и перстневидный хрящи
    if(y>20.6&&y<24.2&&z>1.45&&z<2.15)c.copy(cCart);
    if(y>19.55&&y<20.45&&z>1.4&&z<2.15)c.copy(cCart);
    if(y>19.55&&y<22.3&&z>-.95&&z<-.3)c.copy(cCart);
    // трахея: хрящевые кольца спереди
    if(y<19.3&&z>1.35&&z<2.05&&((y*1.85)%1)<.55)c.copy(cCart);
    // щитовидная железа на трахее
    if(eV([16.9,2.6],[1.9,.6],y,z)<1)c.copy(cThy).multiplyScalar(.9+.15*fbm(y*2,z*2,1));
    // слизистая вокруг просвета
    if(lum<.32&&lum>0){if(z<-1.3&&y<23.8)c.copy(cEso);else c.copy(cMuc)}
    // кожа и подкожный жир по краю
    if(!lip&&depth<.24)c.copy(cSkin);else if(!lip&&depth<.5&&!(inSk&&y>fy-.9))c.copy(cFat);
    c.multiplyScalar(.95+.08*fbm(y*1.3,z*1.3,2))};
  const geo=sdfMesh(P,[-8,11.5,-11.5],[.3,49,12],.085,col);
  const g=new T.Group();g.add(new T.Mesh(geo,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.5,clearcoat:.3,clearcoatRoughness:.4})));
  // надгортанник: открыт (дыхание) или опущен на вход в гортань (глотание)
  const eg=sdfMesh([ELL([0,0,0],[.9,1.6,.3],.1),ELL([0,-.4,.62],[.7,1.8,.45],.2,true)],[-1.2,-1.9,-.6],[1.2,1.9,.7],.05,(x,y,z,nx,ny,nz,c)=>{c.copy(lin('#E6BE72'))});
  eg.translate(0,1.55,0);const ep=new T.Mesh(eg,MP('#FFFFFF',{vertexColors:true,roughness:.4}));
  ep.position.set(0,24.3,.95);ep.rotation.x=sw?-1.78:-.32;
  g.add(ep);g.userData.epi=ep;return g}

/* =========================================================
   РЕСНИТЧАТЫЙ ЭПИТЕЛИЙ трахеи: клетки, реснички, слизь, пыль (условные единицы)
   ========================================================= */
function ciliaBlock(opt){opt=opt||{};setSeed(31);const g=new T.Group();const W=12,D=5,H=3;
  const cells=[];const cellM=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.55,clearcoat:.2});
  const cg=[],nucG=[],gob=[];const cc=new T.Color();const nx=14,nz=5;const cw=W/nx,cd=D/nz;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=-W/2+cw*(i+.5)+(j%2)*cw*.5-cw*.25,z=-D/2+cd*(j+.5);const isG=(i*3+j*5)%7===0&&j>0;
    const hgt=H*(1+.04*Math.sin(i*1.3+j));const geo=new T.CylinderGeometry(cw*.56,cw*.5,hgt,6,4);geo.rotateY(Math.PI/6);
    const p=geo.attributes.position;const col=[];for(let q=0;q<p.count;q++){const yy=p.getY(q)/hgt+.5;cc.copy(lin(isG?'#E9E1EE':'#E7B9C4'));cc.lerp(lin('#D98FA6'),(1-yy)*.35);cc.multiplyScalar(.95+.08*hn(i,j,q%7));col.push(cc.r,cc.g,cc.b)}geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
    cg.push([geo,MX(V(x,hgt/2,z),null,V(1,1,cd/cw*.95))]);
    nucG.push([new T.SphereGeometry(.26,14,10),MX(V(x,H*.32,z),null,V(1,1.7,1))]);
    cells.push({x,z,top:hgt,isG});if(isG)gob.push({x,z,top:hgt})}
  g.add(new T.Mesh(mergeG(cg),cellM));
  g.add(new T.Mesh(mergeG(nucG),M('#6B3E8E',{roughness:.5})));
  // бокаловидные клетки: пузырьки слизи внутри
  const mg=[];gob.forEach(c=>{for(let k=0;k<6;k++)mg.push([new T.SphereGeometry(.17,10,8),MX(V(c.x+(k%2-.5)*.22,c.top-.35-Math.floor(k/2)*.28,c.z+((k*7)%3-1)*.12))])});
  if(mg.length)g.add(new T.Mesh(mergeG(mg),new T.MeshPhysicalMaterial({color:lin('#F4F1E2'),roughness:.15,transparent:true,opacity:.9,clearcoat:.8})));
  // базальная мембрана и подслизистый слой
  const base=new T.Mesh(new T.BoxGeometry(W+.4,.5,D+.4),M('#D99E9E',{roughness:.7}));base.position.y=-.25;g.add(base);
  const sub=new T.Mesh(new T.BoxGeometry(W+.4,1.4,D+.4),M('#E9C3B4',{roughness:.8}));sub.position.y=-1.2;g.add(sub);
  // реснички: InstancedMesh
  const cil=[];cells.forEach(c=>{if(c.isG)return;for(let k=0;k<26;k++){const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*cw*.42;cil.push({x:c.x+Math.cos(a)*r,z:c.z+Math.sin(a)*r*cd/cw,y:c.top,ph:rnd()*.4})}});
  const cgeo=new T.CylinderGeometry(.022,.032,1,5,1);cgeo.translate(0,.5,0);
  const im=new T.InstancedMesh(cgeo,M('#F3D9DF',{roughness:.5}),cil.length);g.add(im);
  // слой слизи
  const muc=new T.Mesh(new T.BoxGeometry(W,.55,D),new T.MeshPhysicalMaterial({color:lin('#E6E8B8'),transparent:true,opacity:.42,roughness:.1,clearcoat:1,depthWrite:false}));muc.position.y=H+1.05;muc.renderOrder=5;g.add(muc);
  // пылинки и микробы в слизи
  const dust=[];const dm=[M('#8A7A66',{roughness:.9}),M('#6F6A60',{roughness:.9}),M('#9C8B70',{roughness:.9})],bm=M('#7FA34A',{roughness:.5});
  for(let i=0;i<(opt.dust||22);i++){let m;if(i%5===4){m=new T.Mesh(new T.CylinderGeometry(.09,.09,.45,8),bm);m.rotation.z=rnd()*3}else{m=new T.Mesh(new T.DodecahedronGeometry(.12+rnd()*.12,0),dm[i%3]);m.scale.set(1,.7+rnd()*.5,1)}
    m.position.set(-W/2+rnd()*W,H+1.0+rr(-.12,.15),rr(-D/2+.3,D/2-.3));m.rotation.set(rnd()*3,rnd()*3,rnd()*3);g.add(m);dust.push(m)}
  g.userData={cil,im,muc,dust,gob,W,D,H};ciliaPose(g,0,1);return g}
const _m4=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_s=V(1,1,1),_p=V(0,0,0);
function ciliaPose(g,t,on){const u=g.userData;u.cil.forEach((c,i)=>{const ph=t*7-c.x*.9+c.ph;const w=on?Math.sin(ph):0;
  // сильный быстрый удар вперёд (+x), медленный возврат
  const ang=on?(w>0?-.9*Math.pow(w,.6):.35*w):-.15;_e.set(0,0,ang);_q.setFromEuler(_e);_p.set(c.x,c.y,c.z);_s.set(1,.95+.05*Math.cos(ph),1);_m4.compose(_p,_q,_s);u.im.setMatrixAt(i,_m4)});u.im.instanceMatrix.needsUpdate=true}

/* =========================================================
   МОДЕЛЬ ЛЁГКИХ В БАНКЕ (колокол, Y-трубка, два шарика, резиновое дно)
   ========================================================= */
function bellJarModel(){const g=new T.Group();const R=6,Hh=13;
  const prof=[];for(let i=0;i<=24;i++){const t=i/24;const y=Hh*t;const r=t<.7?R:R*(1-Math.pow((t-.7)/.3,2)*.62);prof.push(new T.Vector2(r,y))}prof.push(new T.Vector2(1.6,Hh+.05));
  const glass=new T.Mesh(new T.LatheGeometry(prof,64),glassMat('#E2F2F8',.12,.55));glass.renderOrder=10;g.add(glass);
  const lip=new T.Mesh(new T.TorusGeometry(R,.16,10,64),glassMat('#E2F2F8',.25,.5));lip.rotation.x=Math.PI/2;g.add(lip);
  const stp=new T.Mesh(new T.CylinderGeometry(1.75,1.45,1.6,32),M('#B5463A',{roughness:.7}));stp.position.y=Hh+.4;g.add(stp);
  const tm=glassMat('#E2F2F8',.35,.5);
  const stem=new T.Mesh(new T.CylinderGeometry(.32,.32,5.2,16,1,true),tm);stem.position.y=Hh-.6;g.add(stem);
  [-1,1].forEach(s=>{const arm=new T.Mesh(sweep(new T.CatmullRomCurve3([V(0,Hh-3.1,0),V(s*.9,Hh-3.9,0),V(s*1.7,Hh-5.0,0)]),16,t=>[.3,.3],10),tm);g.add(arm)});
  const balM=new T.MeshPhysicalMaterial({color:lin('#E98B97'),roughness:.32,clearcoat:.7,transparent:true,opacity:.93});
  const balloons=[-1,1].map(s=>{const pts=[];for(let i=0;i<=30;i++){const t=i/30;const a=t*Math.PI;const r=Math.sin(a)*(1+.18*Math.cos(a));pts.push(new T.Vector2(Math.max(.001,r*1.6),-Math.cos(a)*2.0))}
    const b=new T.Mesh(new T.LatheGeometry(pts,40),balM);const grp=new T.Group();b.position.y=-2.0;grp.add(b);const nk=new T.Mesh(new T.CylinderGeometry(.36,.42,.5,16),balM);nk.position.y=.05;grp.add(nk);grp.position.set(s*1.8,Hh-5.2,0);grp.rotation.z=s*.18;g.add(grp);return grp});
  // резиновая плёнка снизу с ручкой
  const N=40;const mg=new T.CircleGeometry(R+.3,N,0,Math.PI*2);mg.rotateX(-Math.PI/2);const mem=new T.Mesh(mg,M('#C9503F',{roughness:.65,side:T.DoubleSide}));g.add(mem);
  const knob=new T.Group();const st2=new T.Mesh(new T.CylinderGeometry(.25,.25,1.6,12),M('#2E2A26',{roughness:.5}));st2.position.y=-.8;knob.add(st2);const kb=new T.Mesh(new T.SphereGeometry(.7,20,14),M('#2E2A26',{roughness:.4}));kb.position.y=-1.8;knob.add(kb);g.add(knob);
  const band=new T.Mesh(new T.TorusGeometry(R+.25,.18,8,64),M('#F0E6D0',{roughness:.8}));band.rotation.x=Math.PI/2;band.position.y=.35;g.add(band);
  g.userData={balloons,mem,knob,base:Float32Array.from(mg.attributes.position.array),R};jarBreath(g,0);return g}
function jarBreath(g,amt){const u=g.userData;const p=u.mem.geometry.attributes.position;
  for(let i=0;i<p.count;i++){const x=u.base[i*3],z=u.base[i*3+2];const r=Math.min(1,Math.hypot(x,z)/u.R);p.setY(i,(.35-2.4*amt-.25)*(1-r*r)+0*r)}p.needsUpdate=true;u.mem.geometry.computeVertexNormals();
  u.knob.position.y=(.1-2.4*amt);
  u.balloons.forEach(b=>{const k=.55+.45*amt;b.children[0].scale.set(k,.65+.35*amt,k);b.children[0].position.y=-2.0*(.65+.35*amt)})}

/* =========================================================
   ШКОЛЬНЫЙ КЛАСС (диорама) — для ответа про площадь альвеол
   ========================================================= */
function classroom(opt){opt=opt||{};setSeed(41);const g=new T.Group();const Wd=900,Dp=800,Hh=320;// см
  const cv=document.createElement('canvas');cv.width=1024;cv.height=1024;const x=cv.getContext('2d');
  for(let i=0;i<64;i++)for(let j=0;j<16;j++){const l=200+Math.floor(hn(i,j,1)*30);x.fillStyle=`rgb(${l},${Math.floor(l*.72)},${Math.floor(l*.46)})`;x.fillRect(j*64+((i%2)*32),i*16,64,16);x.strokeStyle='rgba(90,60,30,.35)';x.strokeRect(j*64+((i%2)*32),i*16,64,16)}
  const ft=new T.CanvasTexture(cv);ft.encoding=T.sRGBEncoding;ft.wrapS=ft.wrapT=T.RepeatWrapping;ft.repeat.set(6,6);
  const floor=new T.Mesh(new T.BoxGeometry(Wd,8,Dp),[M('#B98B5E'),M('#B98B5E'),new T.MeshStandardMaterial({map:ft,roughness:.6}),M('#B98B5E'),M('#B98B5E'),M('#B98B5E')]);floor.position.y=-4;g.add(floor);
  if(opt.pink){const pc=document.createElement('canvas');pc.width=pc.height=512;const px=pc.getContext('2d');px.fillStyle='#EFA3A6';px.fillRect(0,0,512,512);
      for(let i=0;i<220;i++){const cx=hn(i,2,3)*512,cy=hn(i,5,7)*512,r=16+hn(i,9,1)*20;const gr=px.createRadialGradient(cx-r*.3,cy-r*.3,2,cx,cy,r);gr.addColorStop(0,'rgba(255,230,230,.9)');gr.addColorStop(.7,'rgba(236,150,155,.6)');gr.addColorStop(1,'rgba(190,90,100,.0)');px.fillStyle=gr;px.beginPath();px.arc(cx,cy,r,0,7);px.fill();px.strokeStyle='rgba(180,40,55,.5)';px.lineWidth=2;px.beginPath();px.arc(cx,cy,r*.8,hn(i,1,1)*6,hn(i,1,1)*6+3);px.stroke()}
      const pt=new T.CanvasTexture(pc);pt.encoding=T.sRGBEncoding;pt.wrapS=pt.wrapT=T.RepeatWrapping;pt.repeat.set(8,7);
      const carpet=new T.Mesh(new T.PlaneGeometry(Wd-30,Dp-30),new T.MeshStandardMaterial({map:pt,roughness:.45,transparent:true,opacity:.9}));carpet.rotation.x=-Math.PI/2;carpet.position.y=.6;g.add(carpet);g.userData.carpet=carpet}
  const wallM=M('#EAE4D3',{roughness:.9}),paint=M('#9CC3B0',{roughness:.9});
  const back=new T.Mesh(new T.BoxGeometry(Wd,Hh,10),wallM);back.position.set(0,Hh/2,-Dp/2-5);g.add(back);
  const bpan=new T.Mesh(new T.BoxGeometry(Wd,110,11),paint);bpan.position.set(0,55,-Dp/2-5);g.add(bpan);
  const left=new T.Mesh(new T.BoxGeometry(10,Hh,Dp),wallM);left.position.set(-Wd/2-5,Hh/2,0);g.add(left);
  const lpan=new T.Mesh(new T.BoxGeometry(11,110,Dp),paint);lpan.position.set(-Wd/2-5,55,0);g.add(lpan);
  // доска
  const bd=new T.Mesh(new T.BoxGeometry(400,120,4),M('#2F5A45',{roughness:.85}));bd.position.set(40,175,-Dp/2+2);g.add(bd);
  const fr=new T.Mesh(new T.BoxGeometry(412,132,3),M('#8A6A48',{roughness:.6}));fr.position.set(40,175,-Dp/2+.5);g.add(fr);
  const tray=new T.Mesh(new T.BoxGeometry(400,4,8),M('#8A6A48'));tray.position.set(40,113,-Dp/2+6);g.add(tray);
  // окна на левой стене
  for(let k=0;k<3;k++){const z=-250+k*250;const win=new T.Mesh(new T.BoxGeometry(4,170,150),new T.MeshStandardMaterial({color:lin('#CFE6F5'),roughness:.05,emissive:lin('#9CC9EA'),emissiveIntensity:.35}));win.position.set(-Wd/2+1,190,z);g.add(win);
    const fm=M('#F4F4F0',{roughness:.5});[[0,85],[0,-85]].forEach(([a,b])=>{const f=new T.Mesh(new T.BoxGeometry(6,8,160),fm);f.position.set(-Wd/2+2,190+b,z);g.add(f)});
    [[-77],[77],[0]].forEach(([b])=>{const f=new T.Mesh(new T.BoxGeometry(6,178,7),fm);f.position.set(-Wd/2+2,190,z+b);g.add(f)});
    const sill=new T.Mesh(new T.BoxGeometry(24,5,166),fm);sill.position.set(-Wd/2+12,103,z);g.add(sill)}
  // парты (двухместные) и стулья
  const top=M('#D8B98A',{roughness:.55}),metal=M('#5E6B73',{roughness:.4,metalness:.5}),seat=M('#C79E6A',{roughness:.6});
  const desk=(px,pz)=>{const d=new T.Group();const t=new T.Mesh(new T.BoxGeometry(120,4,50),top);t.position.y=74;d.add(t);
    const sh=new T.Mesh(new T.BoxGeometry(116,2,40),metal);sh.position.y=58;d.add(sh);
    [[-55,-20],[55,-20],[-55,20],[55,20]].forEach(([a,b])=>{const l=new T.Mesh(new T.CylinderGeometry(1.6,1.6,72,8),metal);l.position.set(a,36,b);d.add(l)});
    [-30,30].forEach(a=>{const c=new T.Group();const s=new T.Mesh(new T.BoxGeometry(40,3,38),seat);s.position.y=44;c.add(s);const bk=new T.Mesh(new T.BoxGeometry(40,26,3),seat);bk.position.set(0,70,20);c.add(bk);
      [[-17,-16],[17,-16],[-17,16],[17,16]].forEach(([x1,z1])=>{const l=new T.Mesh(new T.CylinderGeometry(1.3,1.3,44,8),metal);l.position.set(x1,22,z1);c.add(l)});
      [[-17],[17]].forEach(([x1])=>{const l=new T.Mesh(new T.CylinderGeometry(1.2,1.2,30,8),metal);l.position.set(x1,58,20);c.add(l)});c.position.set(a,0,45);d.add(c)});
    d.position.set(px,0,pz);return d};
  for(let r=0;r<4;r++)for(let c=0;c<3;c++)g.add(desk(-250+c*230,-130+r*120));
  const td=new T.Group();const tt=new T.Mesh(new T.BoxGeometry(150,5,70),M('#9C6B43',{roughness:.5}));tt.position.y=76;td.add(tt);const tb=new T.Mesh(new T.BoxGeometry(140,70,60),M('#8E603C',{roughness:.6}));tb.position.y=38;td.add(tb);td.position.set(260,0,-290);g.add(td);
  g.userData.teacherDesk=td;return g}

window.ANAT={jellify,studioEnv,ciliaBlock,ciliaPose,bellJarModel,jarBreath,classroom,OY,headPrims,torsoPrims,torsoGlass,stand,lumenPrims,airwayGeo,headSection,T,lin,M,MP,V,rnd,rr,setSeed,clamp,sstep,hn,vnoise,fbm,worley,ELL,SPH,CAP,FN,sdfEval,sdfMesh,netMesh,sweep,mergeG,MX,tube,glassMat,
  lungPrims,lungSDF,lungGeo,lungMat,lungColor,trachea,mainBronchi,bronchialTree,larynx,diaphragm,diaphragmBreath,heart,ribCage,ribBreath,ribCurve,respSystem,alveoli,alvCenters,rbcGeo,molecule};
})();
