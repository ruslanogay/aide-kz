/* AIDE урок 47: рефлексы. Тело, мозг и язык — атлас BodyParts3D; собака, пчела, гнездо, құрт, веко и кожа построены AIDE */
(function(){
'use strict';
const {T,RM,lin}=LAB;const {need,mat,tissue,xray,shell,COL,FOLD,BS,mesh,ease,V,Pulse,setGlow,MM}=BRAIN;const S=LAB.scenes;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));const sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const BLUE=0x2F8CFF,OR=0xFF7A1F,LIL=0xD9C6FF;
function ready(el){el.classList.add('ready');el.dispatchEvent(new Event('ready'))}
function fail(el){return e=>{console.error(e);el.classList.add('nogl1');el.dispatchEvent(new Event('fail'))}}
function onSeen(el,fn){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();fn()}},{threshold:.45});io.observe(el)}
function ao1(g,v=1){g.setAttribute('ao',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(v),1));return g}
const C3=p=>new T.CatmullRomCurve3(p.map(a=>new T.Vector3(a[0]*MM,a[1]*MM,a[2]*MM)));
const tube=(c,r,m,n=80)=>{const q=new T.Mesh(ao1(new T.TubeGeometry(c,n,r,12)),m);return q};
/* подпись с настройкой для телефона */
const lab=(st,t,o,p,dx,dy,mx,my,key,c,mt)=>{const l=st.label(t,o,V(...p).toArray(),dx,dy,key,c||'');l.mdx=mx;l.mdy=my;if(mt)l.mtext=mt;return l};

/* ---------- поза: таз, бедро и колено сгибаются в вершинном шейдере ---------- */
const GL_POSE=`uniform vec4 uP;uniform vec2 uW;uniform float uA;
vec3 rxp(vec3 p,vec2 c,float a){float dy=p.y-c.x,dz=p.z-c.y,s=sin(a),k=cos(a);return vec3(p.x,c.x+dz*s+dy*k,c.y+dz*k-dy*s);}
void poseV(inout vec3 p,inout vec3 n){bool L=p.x>-.006;float ax=abs(p.x),t0=1.56+clamp((13.-p.y)/5.,0.,1.)*.36;if(uW.x<0.&&ax>t0&&p.y>5.6){p.x+=uA*1e3;return;}
 float h=L?uP.x:uP.z,k=L?uP.y:uP.w;float a=uW.y<-1.5?1.-smoothstep(3.85,4.85,p.y):uW.y<0.?1.-smoothstep(3.52,4.32,p.y):uW.y;float b=uW.x<0.?1.-smoothstep(7.35,8.70,p.y+.35*(.79-p.z)):uW.x;
 vec2 H=vec2(8.11,.79),K=vec2(3.92,.66);p=rxp(p,K,-k*a);n=rxp(n,vec2(0.),-k*a);p=rxp(p,H,h*b);n=rxp(n,vec2(0.),h*b);}`;
const sst=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function poseP(v,P,wh=-1,wk=-1){const L=v.x>-.006,h=L?P.x:P.z,k=L?P.y:P.w,a=wk<-1.5?1-sst(3.85,4.85,v.y):wk<0?1-sst(3.52,4.32,v.y):wk,b=wh<0?1-sst(7.35,8.70,v.y+.35*(.79-v.z)):wh;
 const r=(p,cy,cz,an)=>{const dy=p.y-cy,dz=p.z-cz,s=Math.sin(an),c=Math.cos(an);p.y=cy+dz*s+dy*c;p.z=cz+dz*c-dy*s;return p};return r(r(v.clone(),3.92,.66,-k*a),8.11,.79,h*b)}
function posed(m,U,wh=-1,wk=-1){const W={value:new T.Vector2(wh,wk)};
 if(m.isShaderMaterial){m=m.clone();m.__h=true;m.uniforms.uP=U;m.uniforms.uW=W;m.uniforms.uA=U.A||{value:0};m.vertexShader=GL_POSE+'varying vec3 vN,vV;void main(){vec3 p=position,n=normal;poseV(p,n);vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*n);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';return m}
 const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o&&o(s);s.uniforms.uP=U;s.uniforms.uW=W;s.uniforms.uA=U.A||{value:0};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+GL_POSE).replace('#include <beginnormal_vertex>','vec3 pP=position,pN=normal;poseV(pP,pN);vec3 objectNormal=pN;').replace('#include <begin_vertex>','vec3 transformed=pP;')};m.customProgramCacheKey=()=>'pose'+(m.userData.k||'');return m}
const preM=U=>{const m=new T.ShaderMaterial({colorWrite:false,depthWrite:true,transparent:true,uniforms:{uP:U,uW:{value:new T.Vector2(-1,-1)},uA:U.A||{value:0}},vertexShader:GL_POSE+'void main(){vec3 p=position,n=normal;poseV(p,n);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}'});m.__h=true;return m};
/* кожа: лишние складки между бёдрами убраны; в сценах с ногой убраны и руки */
function noArms(g,arms){const p=g.attributes.position,ix=g.index.array,o=[],bad=i=>{const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i);return(arms&&y>5.6&&x>1.56+cl((13-y)/5,0,1)*.36)||(x<.62&&y>6.5&&y<8.25&&z>.55)};
 for(let i=0;i<ix.length;i+=3)if(!bad(ix[i])&&!bad(ix[i+1])&&!bad(ix[i+2]))o.push(ix[i],ix[i+1],ix[i+2]);const q=g.clone();q.setIndex(o);return q}
const nf=m=>{m.frustumCulled=false;return m};
/* фигура: мышцы и кости левой ноги, позвоночник, спинной мозг */
function figure(g,L,F,U,o={}){const R={};const bone=(a,b)=>posed(mat('bone'),U,a,b);const add=(k,geo,m)=>{const q=nf(mesh(geo,m));g.add(q);R[k]=q;return q};
 const red=(c,f,tn)=>tissue(c,{ten:tn,fold:f,rough:.36,coat:.6,bump:.16,rim:0xFFB9A0,rimS:.2,glow:0xFF8A4A});
 R.qm=posed(red(0xC8413A,0x4A0D0C,4.62),U,-1,-2);R.hm=posed(red(0x9A3A36,0x3A0B0B,4.15),U);add('quad',L.quad,R.qm);add('ham',L.ham,R.hm);const cm=posed(red(0x9A3A36,0x3A0B0B),U);add('shin',L.shin,cm);add('calf',L.calf,cm);
 add('femur',L.femur,bone(1,0));add('tib',L.tib,bone(1,1));add('pat',L.pat,bone(1,.9));add('foot',L.foot,bone(1,1));
 /* связка под коленной чашечкой */
 {const lc=new T.CatmullRomCurve3([[83,398,117],[83,385,116],[83,366,114],[84,345,112],[83,316,109]].map(a=>V(...a)));const lm=posed(tissue(0xEBDDBD,{fold:0x8A6C40,rough:.34,coat:.7,bump:.05,glow:0xFFD060}),U,-1,-2);R.lm=lm;g.add(nf(new T.Mesh(ao1(new T.TubeGeometry(lc,30,.088,14)),lm)))}
 const bx=xray(0xD9E6F2,{k:.62,p:1.5,b:.07});g.add(mesh(L.pel,mat('bone')));const ls=shell(L.lum,bx,6);g.add(ls);R.cordM=mat('cord',{glow:0xFFE2A0});g.add(mesh(L.cord,R.cordM));
 if(F){const sk=posed(xray(0x86BEE6,{k:o.sk||.62,p:2.5,b:.015}),U);const sg=noArms(F.skin,U.A&&U.A.value);if(U.A)U.A.value=0;const a=nf(new T.Mesh(sg,preM(U))),b=nf(new T.Mesh(sg,sk));a.renderOrder=9;b.renderOrder=10;g.add(a,b);
  const bx2=xray(0xBFD6E8,{k:.42,p:1.6,b:.05});g.add(shell(F.spine,bx2,5));if(o.ribs!==0)g.add(shell(F.ribs,xray(0xBFD6E8,{k:.26,p:1.6,b:.03}),4));
  const px=posed(xray(0xCFE0EE,{k:.5,p:1.6,b:.05}),U,1,0),py=posed(xray(0xCFE0EE,{k:.5,p:1.6,b:.05}),U,1,1);g.add(nf(new T.Mesh(F.femurR,px)),nf(new T.Mesh(F.tibR,py)),nf(new T.Mesh(F.footR,py)));
  R.cx=mat('cortex',{bump:.2});g.add(mesh(F.cxL,R.cx),mesh(F.cxR,R.cx),mesh(F.cer,mat('cereb')));R.stm=mat('cord');g.add(mesh(F.stem,R.stm));if(F.eye)g.add(mesh(F.eye,tissue(0xF4F1EA,{fold:0xB89A90,rough:.2,coat:1})))}
 return R}
/* нерв ноги: точки в позе покоя, пересчитываются под позу */
const NB=[[.6,1094,66],[6,1045,63],[20,1000,72],[46,950,98],[70,895,128]];
const TH=[[84,800,150],[102,720,152],[112,620,144],[104,530,136]];
function legCurve(P,pts,wh){return new T.CatmullRomCurve3(pts.map(([x,y,z,h,k])=>{const v=V(x,y,z);return y<860?poseP(v,P,h===undefined?1:h,k===undefined?0:k):v}))}
class NervePath{constructor(g,pts,color,r=.028,op=.75){this.g=g;this.pts=pts;this.m=new T.MeshBasicMaterial({color:new T.Color(color).convertSRGBToLinear(),transparent:true,opacity:1,toneMapped:false,depthWrite:false,depthTest:false});this.m.__h=true;this.o=new T.Mesh(new T.BufferGeometry(),this.m);this.o.renderOrder=15;this.o.frustumCulled=false;g.add(this.o);this.r=r}
 set(P){this.c=legCurve(P,this.pts);this.o.geometry.dispose();this.o.geometry=new T.TubeGeometry(this.c,70,this.r,7);return this.c}}


/* вторая камера в окошке-лупе */
function lensCam(st,el,cam2){const lens=el.querySelector('.lens');st.after=()=>{if(!lens||lens.hidden||lens.classList.contains('off'))return;const w=lens.clientWidth,h=lens.clientHeight,x=lens.offsetLeft+lens.clientLeft,y=st.h-(lens.offsetTop+lens.clientTop)-h,r=st.r;if(cam2.aspect!==w/h){cam2.aspect=w/h;cam2.updateProjectionMatrix()}r.setScissorTest(true);r.setScissor(x,y,w,h);r.setViewport(x,y,w,h);r.render(st.scene,cam2);r.setScissorTest(false);r.setViewport(0,0,st.w,st.h)};return lens}
/* яркая нить: путь сигнала */
function path(g,pts,color,r,op){const q=C3(pts),m=new T.MeshBasicMaterial({color:new T.Color(color).convertSRGBToLinear(),toneMapped:false,transparent:true,opacity:op,depthTest:false,depthWrite:false});m.__h=true;const o=new T.Mesh(new T.TubeGeometry(q,90,r,8),m);o.renderOrder=15;o.frustumCulled=false;g.add(o);return{q,m,o,op}}
/* капли */
const dropGeo=(()=>{const p=[];for(let i=0;i<=22;i++){const t=Math.PI*i/22,h=-Math.cos(t);p.push(new T.Vector2(Math.max(0,Math.sin(t)*(h<0?1:Math.pow(1-h,.45))),h<0?h:h*1.75))}return ao1(new T.LatheGeometry(p,20))})();
const dropMat=()=>{const m=new T.MeshPhysicalMaterial({color:lin(0xCFF3FF),roughness:.05,clearcoat:1,emissive:lin(0x4FC4E8),emissiveIntensity:.55,envMapIntensity:1.4,transparent:true,opacity:.96});m.__h=true;return m};
class Later{constructor(){this.q=[]}add(s,f){if(RM)f();else this.q.push({s,f})}step(dt){for(const a of this.q.slice()){a.s-=dt;if(a.s<=0){this.q.splice(this.q.indexOf(a),1);a.f()}}}}
class Drops{constructor(g,n,r,top){this.m=dropMat();this.a=[];for(let i=0;i<n;i++){const o=new T.Mesh(dropGeo,this.m);o.visible=false;o.scale.setScalar(r);if(top){this.m.depthTest=false;o.renderOrder=18}g.add(o);this.a.push({o,on:false})}this.r=r}
 drip(p,y1,done){const d=this.a.find(x=>!x.on);if(!d)return;d.on=true;d.t=0;d.p=p;d.y1=y1;d.done=done;d.o.visible=true;d.o.position.copy(p)}
 step(dt){for(const d of this.a){if(!d.on)continue;d.t+=dt;const s=Math.min(1,d.t/.35);d.o.scale.setScalar(this.r*s);const f=Math.max(0,d.t-.35);d.o.position.y=d.p.y-1.9*f*f;if(d.o.position.y<=d.y1){d.on=false;d.o.visible=false;d.done&&d.done()}}}}
const kMat=()=>tissue(0xF3E6C2,{fold:0xA07A48,rough:.72,coat:.1,bump:.3,rim:0xFFF6E0,rimS:.14});
const NSF=[[112,-58,150,1,1],[96,-20,96,1,1],[80,90,50,1,1],[78,240,44,1,1],[74,372,26,1,.5],[86,520,10],[88,700,30],[60,820,20],[38,900,14],[20,960,30],[8,1010,50],[1,1094,66]],NMF=[[-1,1090,78],[10,1030,42],[30,960,14],[56,880,-10],[82,790,2],[90,660,16],[90,590,34]];

/* железы человека, их протоки и места, откуда капает слюна */
const GLN=['parL','parR','subL','subR','lingL','lingR'];
const DUCT=[[[56,1486,110],[53,1486,122],[44,1482,134],[36,1478,139]],[[22,1453,142],[14,1454,154],[6,1455,164]]];
const DP=[V(35,1477,140),V(5,1456,166),V(-37,1477,140),V(-7,1456,166)];
function ducts(g){const m=tissue(0xF6C867,{fold:0x8A5A16,rough:.3,coat:.8});DUCT.forEach(d=>[1,-1].forEach(s=>{const o=new T.Mesh(ao1(new T.TubeGeometry(C3(d.map(a=>[a[0]*s-(s<0?1.2:0),a[1],a[2]])),40,.011,10)),m);g.add(o)}));return m}
/* құрт входит через губы и ложится на язык; в конце тает */
function kurtIn(o,k,sc){const u=cl(k,0,1);o.position.copy(u<.5?V(0,1458+4*u,235-100*u):V(2*(u-.5)*2,1460+14*(u-.5)*2,185-37*(u-.5)*2));o._s=o._s===undefined?sc:o._s;o.scale.setScalar(Math.max(.001,sc*sm(0,.12,k)*(o._f===undefined?1:o._f)));o.visible=k>.02}
/* крупный план: глаз с веками */
function eyeClose(){const g=new T.Group();const sk=tissue(0xD9A07C,{fold:0x8A4630,rough:.5,coat:.28,bump:.05,rim:0xFFE0CC,side:T.DoubleSide});
 setGlow(sk,.16);const ball=new T.Mesh(ao1(new T.SphereGeometry(1.25,64,48)),tissue(0xF6F2EC,{fold:0xB08A80,rough:.12,coat:1,rimS:.1}));g.add(ball);const car=new T.Mesh(ao1(new T.SphereGeometry(.17,24,18)),tissue(0xE08A80,{fold:0x7A2A2A,rough:.2,coat:1}));car.position.set(-1.02,-.14,.66);g.add(car);
 const irisT=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');const gr=x.createRadialGradient(256,256,60,256,256,250);gr.addColorStop(0,'#2A1206');gr.addColorStop(.35,'#7A431A');gr.addColorStop(.75,'#5A2C10');gr.addColorStop(1,'#1C0B04');x.fillStyle=gr;x.fillRect(0,0,512,512);for(let i=0;i<260;i++){const a=i*2.399,r0=95+30*Math.sin(i*7),r1=215+30*Math.sin(i*3);x.strokeStyle=i%3?'rgba(214,150,80,.28)':'rgba(30,12,4,.35)';x.lineWidth=1+i%3;x.beginPath();x.moveTo(256+r0*Math.cos(a),256+r0*Math.sin(a));x.lineTo(256+r1*Math.cos(a+.05),256+r1*Math.sin(a+.05));x.stroke()}x.fillStyle='#050302';x.beginPath();x.arc(256,256,92,0,7);x.fill();const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t})();
 const im=new T.MeshPhysicalMaterial({map:irisT,roughness:.1,clearcoat:1,clearcoatRoughness:.02});im.__h=true;const ig=new T.SphereGeometry(1.262,48,24,0,6.2832,0,.50);{const p=ig.attributes.position,u=ig.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/1.21,.5+p.getZ(i)/1.21)}const ir=new T.Mesh(ig,im);ir.rotation.x=Math.PI/2;g.add(ir);
 const NX=72,NY=26,W=2.5;const mk=()=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array((NX+1)*(NY+1)*3),3));ao1(q);const ix=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i;ix.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1)}q.setIndex(ix);const o=new T.Mesh(q,sk);o.frustumCulled=false;g.add(o);return q};
 const U=mk(),D=mk();const face=(x,y)=>.74-.07*x*x+(y>0?.50*Math.exp(-((y-1.55)**2)/.35)*(1-.06*x*x):.16*Math.exp(-((y+1.7)**2)/.8));
 const hgt=(x,y)=>{const r2=x*x+y*y,s=r2<1.75?Math.sqrt(1.80-r2):0,f=face(x,y),k=.16,h=cl(.5+.5*(s-f)/k,0,1);return f*(1-h)+s*h+k*h*(1-h)};
 const yL=x=>{const t=cl(1-(x/1.18)**2,0,1);return -.16-.40*Math.pow(t,.8)},yU=(x,o)=>{const t=cl(1-(x/1.18)**2,0,1),a=-.16+.86*Math.pow(t,.62);return a*o+(yL(x)-.02*t)*(1-o)};
 const lash=[];const lg=ao1(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(0,-.02,.18),new T.Vector3(0,.10,.36),new T.Vector3(0,.26,.46)]),12,.0095,6)),lm=new T.MeshStandardMaterial({color:0x120A07,roughness:.5});lm.__h=true;for(let i=0;i<58;i++){const o=new T.Mesh(lg,lm);g.add(o);lash.push({o,x:-1.06+2.12*i/57,up:true,s:(.62+.40*i/57)*(1+.16*Math.sin(i*5.1))})}for(let i=0;i<36;i++){const o=new T.Mesh(lg,lm);g.add(o);lash.push({o,x:-.95+1.95*i/35,up:false,s:.46+.12*Math.sin(i*3.3)})}
 const hg=ao1(new T.CylinderGeometry(.003,.011,.40,5));const br=new T.InstancedMesh(hg,lm,420);{const d=new T.Object3D();for(let i=0;i<420;i++){const u=((i*.618)%1),x=-1.5+3.0*u,y=1.62+.16*Math.sin(u*2.6)+((i*.377)%1-.5)*.34*(1-.5*u);d.position.set(x,y,hgt(x,y)+.06);d.rotation.set(.55,0,-1.15-.25*u+((i*.21)%1-.5)*.4);d.updateMatrix();br.setMatrixAt(i,d.matrix)}}g.add(br);
 let last=-1;const set=o=>{if(Math.abs(o-last)<.002)return;last=o;const pu=U.attributes.position,pd=D.attributes.position;for(let j=0;j<=NY;j++){const v=Math.pow(j/NY,1.6);for(let i=0;i<=NX;i++){const x=-W+2*W*i/NX;let y=yU(x,o)+(2.5-yU(x,o))*v;const cr=y-(yU(x,1)+.26);let z=hgt(x,y)-.10*o*Math.exp(-cr*cr/.006)*cl(1.3-Math.abs(x),0,1);if(j===0)z-=.10*sst(1.2,1.0,Math.abs(x));pu.setXYZ(j*(NX+1)+i,x,y,z);y=yL(x)+(-2.3-yL(x))*v;z=hgt(x,y);if(j===0)z-=.09*sst(1.2,1.0,Math.abs(x));pd.setXYZ(j*(NX+1)+(NX-i),x,y,z)}}
  car.visible=o>.4;pu.needsUpdate=pd.needsUpdate=true;U.computeVertexNormals();D.computeVertexNormals();for(const l of lash){const y=l.up?yU(l.x,o):yL(l.x);l.o.position.set(l.x,y+(l.up?.02:-.01),hgt(l.x,y)-.01);const c=l.up?(1-o)*1.05:0;l.o.rotation.set(l.up?.15+c:.9,l.x*.42,l.x*-.30);l.o.scale.set(1,l.up?l.s:-l.s*.55,l.s)}};set(1);
 const dust=new T.Group();const dm=tissue(0xC7A46A,{fold:0x5A3A1C,rough:.9,coat:0});[[0,0,0,.085],[.14,.10,.05,.05],[-.13,.06,.1,.045],[.05,-.14,0,.04]].forEach(a=>{const o=new T.Mesh(ao1(new T.IcosahedronGeometry(a[3],1)),dm);o.position.set(a[0],a[1],a[2]);dust.add(o)});g.add(dust);return{g,set,dust}}

/* крупный план: кусочек кожи с волосками */
function skinClose(){const g=new T.Group();const sk=tissue(0xDBA27E,{fold:0x8A4630,rough:.55,coat:.2,bump:.05,rim:0xFFE0CC});const W=2.2,Z=1.35,NX=88,NZ=54,H=[];
 for(let j=0;j<4;j++)for(let i=0;i<6;i++)H.push([-1.82+.72*i+(j%2?.30:0)+.05*Math.sin(i*9+j),-1.0+.70*j+.05*Math.cos(i*5+j*3)]);
 const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array((NX+1)*(NZ+1)*3),3));ao1(q);const ix=[];for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i;ix.push(a,a+NX+1,a+1,a+1,a+NX+1,a+NX+2)}q.setIndex(ix);const top=new T.Mesh(q,sk);top.frustumCulled=false;g.add(top);
 const h=(x,z,b)=>{let y=.025*Math.sin(x*3.1+z*2)+.02*Math.sin(z*4.7-x);for(const c of H){const d=(x-c[0])**2+(z-c[1])**2;if(d<.16)y+=b*.17*Math.exp(-d/.018)+(.02)*Math.exp(-d/.004)}return y};
 const wall=(y0,y1,m,first)=>{const p=new T.BufferGeometry();const A=new Float32Array((NX+1)*2*3);p.setAttribute('position',new T.BufferAttribute(A,3));ao1(p);const k=[];for(let i=0;i<NX;i++)k.push(i,i+NX+1,i+1,i+1,i+NX+1,i+NX+2);p.setIndex(k);const o=new T.Mesh(p,m);o.frustumCulled=false;g.add(o);return{p,y0,y1,first}};
 const wy=(x,v)=>v+.05*Math.sin(x*4+v*9)+.03*Math.sin(x*9.3);const F=[wall(0,-.20,tissue(0xF0C3A0,{fold:0x8A4630,rough:.5}),true),wall(-.20,-1.05,tissue(0xE58F84,{fold:0x7A2A2A,rough:.45,bump:.2})),wall(-1.05,-1.75,tissue(0xF2CF6E,{fold:0x8A5A16,rough:.4,coat:.5,bump:.3}))];
 const sm=tissue(0xC98F70,{fold:0x8A4630,rough:.6});[-1,1].forEach(s=>{const o=new T.Mesh(ao1(new T.BoxGeometry(.02,1.75,2*Z)),sm);o.position.set(s*W,-.88,0);g.add(o)});
 const hm=new T.MeshStandardMaterial({color:0x2A1810,roughness:.45});hm.__h=true;const hg=ao1(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,-.04,0),new T.Vector3(.01,.30,0),new T.Vector3(.05,.62,0),new T.Vector3(.12,.92,0)]),16,.016,7));const hair=H.map(c=>{const o=new T.Mesh(hg,hm);g.add(o);return{o,c}});
 /* корни волос и мышцы на срезе */
 const fol=tissue(0xF4D9C2,{fold:0x7A4A3A,rough:.5}),mu=tissue(0xC8413A,{fold:0x4A0D0C,rough:.35,coat:.6,glow:0xFF8A4A});const roots=[];[-1.30,.18,1.55].forEach(x=>{const G=new T.Group();G.position.set(x,0,Z+.02);const a=new T.Mesh(ao1(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,.02,0),new T.Vector3(-.10,-.35,0),new T.Vector3(-.22,-.80,0)]),20,.055,10)),fol),b=new T.Mesh(ao1(new T.SphereGeometry(.10,20,16)),fol);b.position.set(-.23,-.84,0);const hh=new T.Mesh(ao1(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,.04,.05),new T.Vector3(-.10,-.35,.05),new T.Vector3(-.22,-.78,.05)]),20,.018,8)),hm);const m=new T.Mesh(ao1(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-.17,-.62,.03),new T.Vector3(.12,-.40,.05),new T.Vector3(.44,-.17,.03)]),24,.052,12)),mu);const s=new T.Mesh(hg,hm);s.position.set(0,.02,0);G.add(a,b,hh,m,s);g.add(G);roots.push({G,m,s})});
 const fl=new T.BufferGeometry(),fp=new Float32Array(60*3);for(let i=0;i<60;i++){fp[i*3]=-2.4+4.8*((i*.618)%1);fp[i*3+1]=.6+2.4*((i*.377)%1);fp[i*3+2]=-1.4+3*((i*.271)%1)}fl.setAttribute('position',new T.BufferAttribute(fp,3));const fm=new T.PointsMaterial({map:LAB.glowTex(),color:0xE8F8FF,size:.17,transparent:true,depthWrite:false,opacity:0,toneMapped:false});fm.__h=true;const snow=new T.Points(fl,fm);snow.frustumCulled=false;g.add(snow);
 let last=-1;const set=(b,t,c=0)=>{fm.opacity=.95*c;for(let i=0;i<60;i++){fp[i*3+1]-=.016;fp[i*3]+=.010;if(fp[i*3+1]<.1){fp[i*3+1]=3;}if(fp[i*3]>2.4)fp[i*3]=-2.4}fl.attributes.position.needsUpdate=true;if(Math.abs(b-last)<.002)return;last=b;const p=q.attributes.position;for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=-W+2*W*i/NX,z=-Z+2*Z*j/NZ;p.setXYZ(j*(NX+1)+i,x,h(x,z,b),z)}p.needsUpdate=true;q.computeVertexNormals();
  for(const f of F){const a=f.p.attributes.position;for(let i=0;i<=NX;i++){const x=-W+2*W*i/NX;a.setXYZ(i,x,f.first?h(x,Z,b):wy(x,f.y0),Z);a.setXYZ(i+NX+1,x,wy(x,f.y1),Z)}a.needsUpdate=true;f.p.computeVertexNormals()}
  for(const k of hair){k.o.position.set(k.c[0],h(k.c[0],k.c[1],b),k.c[1]);k.o.rotation.z=-1.12+1.05*b}for(const r of roots){r.m.scale.set(1-.14*b,1-.05*b,1+.5*b);r.s.rotation.z=-1.12+1.05*b;r.G.position.y=.05*b}setGlow(mu,.8*b)};set(0);return{g,set}}

/* ================= 1. Готовые ответы тела ================= */
S.born=function(el,cb){
 const st=new BS(el,{fov:26,rotY:-.95,auto:.03,fw:9.6,rotRange:.5,fit:{cam:[2.6,-.25,41],tg:[2.6,-.25,0],cam2:[2.1,-1.2,46],tg2:[2.1,-1.2,0]}});const api={st};let mode='eye';const lt=new Later();
 Promise.all([need('leg'),need('fig'),need('prop'),need('head'),need('kurt')]).then(([L,F,Q,H,K])=>{
  const g=new T.Group();api.g=g;g.position.set(-.6,-8.3,-.6);st.root.add(g);const U={value:new T.Vector4(0,0,0,0),A:{value:0}},R=figure(g,L,F,U,{sk:1.3});
  {const G2=new T.Group();G2.scale.x=-1;G2.position.x=-.012;const red=(c,f,tn)=>tissue(c,{ten:tn,fold:f,rough:.36,coat:.6,bump:.16,rim:0xFFB9A0,rimS:.2}),m3=red(0x9A3A36,0x3A0B0B),bo=mat('bone');[['quad',red(0xC8413A,0x4A0D0C,4.62)],['ham',red(0x9A3A36,0x3A0B0B,4.15)],['shin',m3],['calf',m3],['femur',bo],['tib',bo],['pat',bo],['foot',bo]].forEach(([q,m])=>G2.add(mesh(L[q],m)));g.add(G2)}
  const sand=tissue(0xB98F5E,{fold:0x5A3A1C,rough:.95,coat:0,bump:.5,env:.4});const gd=new T.Mesh(ao1(new T.CylinderGeometry(3.3,3.4,.3,96,1)),sand);gd.position.set(0,-1.02,.6);g.add(gd);
  const bush=new T.Group();bush.add(mesh(Q.bush,tissue(0x9FB25A,{fold:0x3E4A14,rough:.5,coat:.3})),mesh(Q.leaf,tissue(0x6FA04A,{fold:0x284A14,rough:.55,coat:.2,side:T.DoubleSide})));bush.position.set(1.12,-.86,1.35);bush.scale.setScalar(1.15);g.add(bush);
  /* центры: светятся точками */
  const cen={};const mkC=(k,p,r)=>{const m=new T.MeshBasicMaterial({color:new T.Color(0x9CD0FF).convertSRGBToLinear(),toneMapped:false,transparent:true,opacity:.95,depthTest:false});m.__h=true;const o=new T.Mesh(new T.SphereGeometry(r,24,16),m);o.position.copy(V(...p));o.renderOrder=16;g.add(o);const s=new T.Sprite(new T.SpriteMaterial({map:LAB.glowTex(),color:0x4FA8FF,toneMapped:false,blending:T.AdditiveBlending,transparent:true,depthTest:false,depthWrite:false}));s.scale.setScalar(r*9);o.add(s);s.renderOrder=16;cen[k]={o,s,r}};
  mkC('eye',[6,1512,80],.11);mkC('mouth',[4,1484,58],.11);mkC('foot',[0,1094,66],.13);mkC('cold',[0,1541,100],.11);
  const P={eye:[[[31,1518,164],[34,1512,130],[24,1508,100],[6,1512,80]],[[6,1512,80],[40,1496,84],[58,1505,104],[44,1524,150]]],
   mouth:[[[4,1468,156],[10,1470,125],[10,1476,88],[4,1484,58]],[[4,1484,58],[30,1494,70],[53,1486,92]]],
   cold:[[[176,1300,60],[150,1345,42],[90,1380,20],[0,1386,40],[0,1460,62],[0,1541,100]],[[0,1541,100],[-8,1460,58],[-10,1380,34],[-90,1376,16],[-150,1340,40],[-176,1300,60]]]};
  const B={};for(const k in P)B[k]=P[k].map(p=>path(g,p,BLUE,.045,.95));
  const n1=new NervePath(g,NSF,BLUE,.045,1),n2=new NervePath(g,NMF,BLUE,.045,1);let c1,c2;const setP=(h,k)=>{U.value.set(h,k,0,0);c1=n1.set(U.value);c2=n2.set(U.value)};
  const pu=new Pulse(g,90);
  /* лупа */
  const A=new T.Group();A.position.set(60,0,0);st.scene.add(A);const E=eyeClose(),C=skinClose();A.add(E.g,C.g);
  const MG=new T.Group();A.add(MG);MG.position.set(0,-14.62,-1.2);ducts(MG);const sk=xray(0x86BEE6,{k:1.35,p:2.1,b:.03});MG.add(shell(H.skin,sk,10));MG.add(shell(H.jaw,xray(0xEDE2CC,{k:.85,p:1.5,b:.07}),6));const tm=tissue(0xF3ECDC,{fold:0x9A8460,rough:.25,coat:.8});tm.transparent=true;tm.opacity=.30;tm.depthWrite=false;[H.teL,H.teU].forEach(q=>{const o=mesh(q,tm);o.renderOrder=7;MG.add(o)});MG.add(mesh(H.tongue,tissue(0xD2555A,{fold:0x5A1418,rough:.3,coat:.9,bump:.22})));const glM=tissue(0xF2B24A,{fold:0x7A4208,rough:.34,coat:.8,bump:.25,glow:0xFFD98A});GLN.forEach(k=>MG.add(mesh(H[k],glM)));const sK=xray(0xD6E4F0,{k:.35,p:1.8,b:.02});MG.add(shell(H.skull,sK,4));
  const ku=mesh(K.k0,kMat());MG.add(ku);ku.scale.setScalar(.62);const dr=new Drops(MG,14,.034,true);
  const cam2=new T.PerspectiveCamera(26,1,.1,120);const VW={eye:[[60.9,.35,8.6],[60,.12,.4]],mouth:[[64.6,1.05,4.6],[60.05,.0,.10]],cold:[[61.0,3.3,7.2],[60,-.32,.2]]};
  const lens=lensCam(st,el,cam2);const ftO=new T.Object3D();g.add(ftO);
  const LB={eye:lab(st,'Ми діңі',g,[6,1512,80],92,-46,46,-34),mouth:lab(st,'Сопақша ми',g,[4,1484,58],92,6,46,-6),foot:lab(st,'Жұлын',g,[0,1094,66],92,-70,46,-60),cold:lab(st,'Аралық ми',g,[0,1541,100],92,-56,40,-40)};
  let t=0,run=false,ph=0,tm0=0,op=1,opT=1,bl=0,h=0,kn=0,hT=0,kT=0,co=0,coT=0,dz=1,kz=0,kzT=0,gw=0,gwT=0,blink=0,hb=0,cold=0;
  const show=()=>{for(const k in B)B[k].forEach(q=>q.o.visible=k===mode);n1.o.visible=n2.o.visible=mode==='foot';for(const k in cen){cen[k].o.visible=k===mode;LB[k].show=k===mode}E.g.visible=mode==='eye';C.g.visible=mode==='cold';MG.visible=mode==='mouth';if(mode!=='foot'){cam2.position.set(...VW[mode][0]);cam2.lookAt(...VW[mode][1])}cam2.fov=mode==='mouth'?22:26;cam2.updateProjectionMatrix()};
  api.set=k=>{if(run)return;mode=k;op=opT=1;coT=0;kz=kzT=0;gwT=0;hT=kT=0;dz=1;show();st.poke()};
  const end=()=>{cb&&cb('done',mode);tm0=1.7;ph=9};
  api.fire=()=>{if(run)return;run=true;ph=1;tm0=mode==='cold'?.5:.55;dz=1;if(mode==='mouth')kzT=1;if(mode==='foot'){hT=-.10;kT=-.02}cold=mode==='cold'?1:0;cb&&cb('start',mode);st.poke()};
  const back=()=>{if(mode==='eye')opT=0,blink=2;if(mode==='mouth'){gwT=1;for(let i=0;i<10;i++)lt.add(i*.15,()=>dr.drip(DP[i%4].clone(),DP[i%4].y-.13))}if(mode==='foot'){hT=.95;kT=1.25}if(mode==='cold')coT=1};
  const ease1=(a,b,k,dt)=>a+(b-a)*Math.min(1,dt*k);setP(0,0);show();
  st.update=dt=>{if(RM&&run)st.dirty=true;t+=dt;const c=cen[mode];c.s.material.opacity=.55+.3*Math.sin(t*4);
   if(ph===1){tm0-=dt;if(mode==='eye')dz=Math.max(0,tm0/.55);if(tm0<=0){ph=2;const a=mode==='foot'?c1:B[mode][0].q,b=mode==='foot'?null:B[mode][1].q,sp=mode==='foot'?14:mode==='cold'?5.5:2.2;pu.fire(a,{c:0xBFE2FF,sp,size:40,tail:13,done:()=>{cb&&cb('mid',mode);pu.fire(b||c2,{c:0xBFE2FF,sp,size:40,tail:13,delay:.18,done:()=>{back();lt.add(.7,end)}})}})}}
   if(ph===9){tm0-=dt;if(tm0<=0&&!RM){ph=0;run=false;hT=kT=0;kzT=0;gwT=0;dz=1;if(mode!=='cold')coT=0;cb&&cb('rest')}else if(tm0<=0)run=false}
   if(blink>0){op=ease1(op,opT,22,dt);if(op<.04&&opT===0&&blink===2){hb+=dt;if(hb>.35){opT=1;blink=1;hb=0}}else if(op>.97&&opT===1&&blink===1){opT=0;blink=.5}else if(op<.04&&blink===.5){hb+=dt;if(hb>.15){blink=.25;opT=1;hb=0}}else if(op>.97&&blink===.25)blink=0}else op=ease1(op,opT,12,dt);E.set(cl(op,0,1));E.dust.position.set(.25+dz*1.2,.28+dz*1.1,1.45+dz*2.2);if(opT===0&&op<.5)E.gone=1;if(ph===0||ph===1)E.gone=0;E.dust.visible=mode==='eye'&&ph>0&&!E.gone;
   co=ease1(co,coT,2.6,dt);g._c=(g._c||0)+((cold&&run?1:0)-(g._c||0))*Math.min(1,dt*4);C.set(co,t,g._c);const sh=mode==='cold'&&coT===1&&!RM?Math.sin(t*46)*.07*co:0;g.position.x=-.6+sh;
   kz=ease1(kz,kzT,5,dt);kurtIn(ku,kz,.62);gw=ease1(gw,gwT,5,dt);setGlow(glM,gw*.9);dr.step(dt);
   const h0=h,k0=kn;const sp=hT>.5?10:5;h=ease1(h,hT,sp,dt);kn=ease1(kn,kT,sp,dt);if(Math.abs(h-h0)+Math.abs(kn-k0)>1e-4)setP(h,kn);
   if(mode==='foot'){ftO.position.copy(poseP(V(96,60,90),U.value,1,1)).lerp(V(96,150,120),.35);g.updateMatrixWorld();const w=ftO.getWorldPosition(new T.Vector3()),s=g.localToWorld(V(110,-40,150));const tg=w.clone().lerp(s,.55);cam2.position.copy(tg).add(new T.Vector3(1.6,1.6,10.5));cam2.lookAt(tg)}
   lt.step(dt);pu.step(dt,st.h)};
  ready(el);st.start();if(api._m)api.set(api._m)}).catch(fail(el));
 api.set=k=>{api._m=k};api.fire=()=>{};return api};

/* общие пути головы (мм атласа) */
const HP={TONG:[[4,1468,156],[8,1471,138],[12,1470,114],[10,1476,88],[4,1484,58]],G1:[[4,1484,58],[16,1494,66],[36,1495,80],[53,1486,97]],G2:[[4,1484,58],[8,1466,72],[16,1450,98],[22,1447,128]],EYE:[[30,1518,163],[29,1519,140],[14,1531,118],[3,1540,105],[20,1542,82],[31,1548,45],[26,1549,12]],COR:[[26,1549,12],[42,1574,0],[52,1602,24],[54,1608,66],[52,1592,98],[44,1568,104],[30,1532,88],[12,1504,64],[4,1484,58]]};

/* ================= 2. Голова в разборе: два пути к слюне ================= */
S.head=function(el,cb){
 const st=new BS(el,{fov:28,rotY:-1.38,auto:0,fw:4.0,rotRange:.7,fit:{cam:[.55,.02,7.6],tg:[.55,-.02,0],cam2:[0,-.42,9.6],tg2:[0,-.42,0]}});const api={st,open:false,sel:null};let e=0,et=0,n=0;const lt=new Later();
 const OFF={eye:[.35,.02,.62],occ:[.10,.42,-.62],cx:[-.05,.80,.10],med:[0,-.02,-.10],gl:[.45,-.28,.12],tong:[.10,-.42,.46],sk:[0,0,0]},N=['eye','occ','cx','med','gl','tong'];
 Promise.all([need('head'),need('kurt')]).then(([H,K])=>{
  const g=new T.Group();api.g=g;const kS=1.0;st.root.add(g);const G={};N.concat('sk','cer').forEach(q=>{G[q]=new T.Group();G[q].userData.layer=q==='sk'||q==='cer'?null:q;g.add(G[q])});OFF.cer=[0,-.40,-.62];
  const gl={};const add=(q,k,m)=>{const o=mesh(H[k],m);G[q].add(o);(gl[q]=gl[q]||[]);if(!gl[q].includes(m))gl[q].push(m);return o};
  const cxM=mat('cortex',{bump:.2}),cxR=mat('cortex',{bump:.2});add('cx','cx',cxM);add('cx','cxR',cxR);const oM=tissue(0xF0A070,{fold:0x7A2E10,rough:.4,bump:.2,glow:0xFF8A3A});add('occ','occ',oM);
  G.cer.add(mesh(H.cer,mat('cereb')));const mdM=tissue(0x6FB0E8,{fold:0x0C2F5A,rough:.34,coat:.8,glow:0xAFD8FF}),poM=tissue(0xE9D9B4,{fold:0x7A6436,rough:.4,coat:.5});add('med','med',mdM);['pons','mid','hyp'].forEach(k=>G.med.add(mesh(H[k],poM)));
  const glM=tissue(0xF2B24A,{fold:0x7A4208,rough:.34,coat:.8,bump:.25,glow:0xFFD98A});GLN.forEach(k=>add('gl',k,glM));ducts(G.gl);
  const toM=tissue(0xD2555A,{fold:0x5A1418,rough:.3,coat:.9,bump:.22,glow:0xFFB0A0});add('tong','tongue',toM);const teM=tissue(0xF3ECDC,{fold:0x9A8460,rough:.25,coat:.8});teM.transparent=true;const tl=mesh(H.teL,teM),tu=mesh(H.teU,teM);tl.renderOrder=tu.renderOrder=7;G.tong.add(tl);G.sk.add(tu);const jw=shell(H.jaw,xray(0xEDE2CC,{k:.75,p:1.5,b:.07}),6);G.tong.add(jw);
  const eyM=tissue(0xF4F1EA,{fold:0xB89A90,rough:.15,coat:1,glow:0xFFC080});add('eye','eye',eyM);const irM=tissue(0x6A3A16,{fold:0x1A0A04,rough:.2,coat:1});G.eye.add(mesh(H.iris,irM));const pupil=new T.Mesh(ao1(new T.SphereGeometry(.026,20,14)),tissue(0x0A0605,{rough:.1,coat:1}));pupil.position.copy(V(29.5,1518,164.5));G.eye.add(pupil);G.eye.add(mesh(H.opt,tissue(0xF0DCA8,{fold:0x7A5A20,rough:.4,coat:.6})));G.sk.add(mesh(H.eyeR,eyM),mesh(H.irisR,irM));
  api.G=G;const skX=xray(0x86BEE6,{k:1.15,p:2.4,b:.015}),suX=xray(0xD6E4F0,{k:.55,p:1.7,b:.03});const skG=shell(H.skin,skX,10),suG=shell(H.skull,suX,4);G.sk.add(skG,suG);
  const P={t:path(g,HP.TONG,BLUE,.017,.9),g1:path(g,HP.G1,BLUE,.017,.9),g2:path(g,HP.G2,BLUE,.017,.9),e:path(g,HP.EYE,OR,.017,.9),c:path(g,HP.COR,OR,.017,0)};
  const pu=new Pulse(g,120),dr=new Drops(g,16,.026,true);const ku=mesh(K.k0,kMat());g.add(ku);/* развязка: там, где путь вниз проходит над путём от глаза, виден просвет */{const q=P.c.q,pt=[];for(let i=0;i<=20;i++)pt.push(q.getPointAt(.685+.075*i/20));const om=new T.MeshBasicMaterial({color:new T.Color(0x2A1210).convertSRGBToLinear(),toneMapped:false,transparent:true,opacity:0,depthTest:false,depthWrite:false});om.__h=true;const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pt),24,.034,8),om);o.renderOrder=15.4;P.c.o.renderOrder=15.6;g.add(o);P.gap=om}let kz=0,kzT=0;
  /* окошко: друг ест құрт */
  const FG=new T.Group();FG.position.set(60,-14.95,-.6);const FR=new T.Group();FR.position.set(60,0,0);FR.rotation.y=1.25;FG.position.set(0,-14.85,-.5);FR.add(FG);st.scene.add(FR);
  FG.add(shell(H.skin,xray(0x86BEE6,{k:1.8,p:1.7,b:.05}),10),shell(H.skull,xray(0xD6E4F0,{k:.5,p:1.7,b:.03}),4));const fe=tissue(0xF4F1EA,{fold:0xB89A90,rough:.15,coat:1});FG.add(mesh(H.eye,fe),mesh(H.eyeR,fe),mesh(H.iris,irM),mesh(H.irisR,irM),mesh(H.teU,tissue(0xF3ECDC,{fold:0x9A8460,rough:.25})),mesh(H.teL,tissue(0xF3ECDC,{fold:0x9A8460,rough:.25})),mesh(H.tongue,tissue(0xD2555A,{fold:0x5A1418,rough:.3,coat:.9})));[-31,31].forEach(x=>{const q=new T.Mesh(ao1(new T.SphereGeometry(.062,24,16)),tissue(0x3A1E0C,{rough:.1,coat:1}));q.scale.z=.5;q.position.copy(V(x,1518,163.4));FG.add(q)});const fk=mesh(K.k1,kMat());fk.scale.setScalar(.85);FG.add(fk);
  const cam2=new T.PerspectiveCamera(26,1,.1,120);cam2.position.set(60.75,.0,5.6);cam2.lookAt(60.75,-.08,0);const lens=lensCam(st,el,cam2);
  st.pick=N.map(q=>G[q]);const L=(key,t,p,dx,dy,mx,my,c,mt)=>lab(st,t,G[key],p,dx,dy,mx,my,key,c,mt);
  L('eye','Көз',[33,1522,163],-40,-64,-14,-60);L('occ','Көру қыртысы',[34,1552,2],46,-30,4,-74,'','Көру қыртысы');const lX=L('cx','Үлкен ми сыңарларының қыртысы',[52,1616,62],70,-40,-24,-58,'','Қыртыс');L('med','Сопақша ми',[10,1476,56],56,-26,30,30,'','Сопақша ми');L('gl','Сілекей бездері',[24,1447,131],-10,112,-10,110,'','Бездер');L('tong','Тіл',[12,1462,150],-60,96,-26,110);
  const lN=lab(st,'Жаңа байланыс',g,[53,1607,50],60,-70,20,-60,undefined,'k-mot');lN.show=false;
  const GLW={},DM={},HOT={};N.forEach(q=>{GLW[q]=HOT[q]=0;DM[q]=1});let run=false,wait=0,after=null,endT=0,t=0,cOp=0,fkz=1,fkT=1;
  const w=()=>Math.min(1,n/3);
  const drip=k=>{for(let i=0;i<k;i++)lt.add(i*.14,()=>dr.drip(DP[i%4].clone(),DP[i%4].y-.13))};
  const glands=(c,k)=>{HOT.med=1;cb&&cb('step','med');P.g1.m.color.copy(P.g2.m.color.set(c===0xFFC48A?OR:BLUE).convertSRGBToLinear());pu.fire(P.g1.q,{c,sp:1.0,size:34,tail:9});pu.fire(P.g2.q,{c,sp:1.2,size:34,tail:9,done:()=>{HOT.gl=1;drip(k);endT=1.9;cb&&cb('step','gl')}})};
  api.fire=m=>{if(run)return;run=true;N.forEach(q=>HOT[q]=0);const was=w();cb&&cb('start',m);let d=e>.05?.9:.15;api.explode(false);api.sel=st.sel=null;
   if(m==='mouth'){kzT=1;wait=d+.5;after=()=>{HOT.tong=1;cb&&cb('step','tong');pu.fire(P.t.q,{c:0xBFE2FF,sp:1.5,size:36,tail:10,done:()=>{glands(0xBFE2FF,10)}});pu.fire(P.e.q,{c:0xFFC48A,sp:2.4,size:26,tail:9,done:()=>{HOT.occ=1}});api._r=()=>{n=Math.min(9,n+1);cb&&cb('end',{m,n,s:3})}}}
   else{fkT=1.02;fkz=2.2;wait=d+.6;after=()=>{HOT.eye=1;cb&&cb('step','eye');pu.fire(P.e.q,{c:0xFFC48A,sp:1.6,size:36,tail:11,done:()=>{HOT.occ=1;cb&&cb('step','occ');const s=n===0?0:n<3?1:2;api._r=()=>cb&&cb('end',{m,n,s});if(!n){endT=1.2;return}HOT.cx=1;pu.fire(P.c.q,{c:0xFFC48A,sp:1.7,size:36,tail:12,delay:.25,done:()=>glands(0xFFC48A,[0,2,5][s])})}})}}st.poke()};
  api.reset=()=>{if(run)return;n=0;st.poke()};api.n=()=>n;if(api._n)n=api._n;
  g.position.set(0,-15.05,-.72);
  st.update=dt=>{if(RM&&run)st.dirty=true;t+=dt;e+=(et-e)*Math.min(1,dt*2.4);const E=ease(cl(e,0,1));
   if(wait>0){wait-=dt;if(wait<=0){const f=after;after=null;f&&f()}}
   if(endT>0){endT-=dt;if(endT<=0){run=false;kzT=0;N.forEach(q=>HOT[q]=0);api._r&&api._r()}}
   for(const q in OFF){const o=OFF[q];G[q].position.set(o[0]*E,o[1]*E,o[2]*E)}skX.uniforms.k.value=1.15*(1-.80*E);if(lens)lens.classList.toggle('off',E>.12);suX.uniforms.k.value=.55*(1-.75*E);
   teM.opacity=.34+.6*E;teM.depthWrite=E>.5;cOp+=(w()-cOp)*Math.min(1,dt*2.5);const lo=1-cl(E*2.2,0,1);P.t.m.opacity=P.g1.m.opacity=P.g2.m.opacity=P.e.m.opacity=.9*lo;P.c.m.opacity=(.15+.8*cOp)*lo*(cOp>.02?1:0);P.c.o.visible=P.c.m.opacity>.01;P.gap.opacity=P.c.m.opacity*.9;lN.show=cOp>.3&&E<.2;lX.show=!lN.show;
   if(!run){P.g1.m.color.lerp(new T.Color(BLUE).convertSRGBToLinear(),Math.min(1,dt*4));P.g2.m.color.copy(P.g1.m.color)}
   kz+=(kzT-kz)*Math.min(1,dt*4);if(kzT>0)ku._f=1;else ku._f=Math.max(0,(ku._f===undefined?1:ku._f)-dt*2);if(kzT===0&&ku._f===0)kz=0;kurtIn(ku,kzT>0?kz:(ku._f>0?Math.max(kz,.98):0),.60);fkz+=(fkT-fkz)*Math.min(1,dt*2);fk.position.copy(V(0,1461-14*(fkz-1),192+46*(fkz-1)+(RM?0:4*Math.sin(t*3))));
   for(const q of N){const on=api.sel===q;GLW[q]+=((run?HOT[q]*.7:on?.5:0)-GLW[q])*Math.min(1,dt*6);DM[q]+=((!run&&api.sel&&!on?.5:1)-DM[q])*Math.min(1,dt*6);gl[q].forEach(m=>setGlow(m,GLW[q]*(q==='cx'?.45:1),DM[q]))}
   const z=1-.14*E;g.scale.setScalar(z);g.position.set(0,-15.05*z-.12*E,-.72*z);lt.step(dt);pu.step(dt,st.h);dr.step(dt)};
  api.pick=q=>{api.sel=st.sel=q;st.poke()};st.onPick=q=>{if(run)return;api.pick(q);cb&&cb('pick',q)};
  ready(el);st.start();if(api._s)api.pick(api._s);onSeen(el,()=>{if(!api._t)api.explode(true)})}).catch(fail(el));
 api.explode=v=>{api.open=v;et=v?1:0;st.poke();api.onopen&&api.onopen(v)};api.pick=q=>{api._s=q};api.fire=()=>{};api.reset=()=>{};return api};

/* ================= 3. Опыт Павлова ================= */
S.dog=function(el,cb){
 const st=new BS(el,{fov:28,rotY:-1.12,auto:0,fw:5.9,rotRange:.55,fit:{cam:[-.42,.1,10.6],tg:[-.42,-.28,0],cam2:[-.75,0,13],tg2:[-.75,-.2,0]}});const api={st};
 Promise.all([need('dog'),need('kurt')]).then(([D,K])=>{
  const g=new T.Group();api.g=g;g.position.set(0,.15,-.55);st.root.add(g);const add=(k,m)=>{const o=mesh(D[k],m);g.add(o);return o};
  g.add(shell(D.skin,xray(0x86BEE6,{k:1.75,p:1.75,b:.045}),10));const bx=xray(0xD6E4F0,{k:.55,p:1.7,b:.03});g.add(shell(D.skull,bx,5),shell(D.jaw,xray(0xEDE2CC,{k:.7,p:1.6,b:.05}),6),shell(D.vert,xray(0xD6E4F0,{k:.6,p:1.6,b:.05}),4),shell(D.trach,xray(0x9FD0E8,{k:.5,p:1.6,b:.04}),3));
  const cxM=mat('cortex',{bump:.2});add('cx',cxM);add('ob',mat('callosum'));add('cb',mat('cereb',{folia:0,bump:.2}));const smM=tissue(0xE9D9B4,{fold:0x7A6436,rough:.4,coat:.5,glow:0x9CD0FF});add('stem',smM);add('tongue',tissue(0xD2555A,{fold:0x5A1418,rough:.3,coat:.9,bump:.2}));add('teeth',tissue(0xF3ECDC,{fold:0x9A8460,rough:.25,coat:.8}));add('nose',tissue(0x2A2422,{fold:0x0A0808,rough:.3,coat:.7,bump:.4}));
  const glM=tissue(0xF2B24A,{fold:0x7A4208,rough:.34,coat:.8,bump:.25,glow:0xFFD98A});add('par',glM);add('mand',glM);const eM=tissue(0x5A3214,{fold:0x140804,rough:.1,coat:1});add('eye',eM);const e2=add('eye',eM.clone());e2.material=eM;e2.scale.x=-1;const pM=tissue(0x070504,{rough:.08,coat:1});[1,-1].forEach(s=>{const o=new T.Mesh(ao1(new T.SphereGeometry(.052,20,16)),pM);o.position.copy(V(35*s,23,37));g.add(o)});
  /* стол, миска, лампа */
  const wd=tissue(0x9A6238,{fold:0x3E200C,rough:.6,coat:.25,bump:.25,env:.5});const tb=new T.Mesh(ao1(new T.BoxGeometry(2.0,.16,2.5)),wd);tb.position.set(0,-1.78,2.46);g.add(tb);
  const met=new T.MeshPhysicalMaterial({color:0xC9D3DC,metalness:.85,roughness:.25,clearcoat:.5});met.__h=true;const br=new T.MeshPhysicalMaterial({color:0xC08A3A,metalness:.85,roughness:.28,clearcoat:.5});br.__h=true;
  const bp=[[0,0],[.44,0],[.50,.05],[.58,.24],[.64,.33],[.60,.34],[.52,.22],[.42,.09],[0,.07]].map(a=>new T.Vector2(...a));const bw=new T.Mesh(ao1(new T.LatheGeometry(bp,64)),met);bw.position.set(0,-1.69,1.98);g.add(bw);
  const food=new T.Group();const meat=tissue(0xB0483A,{fold:0x4A120C,rough:.5,coat:.5,bump:.4});[[0,.26,0,1.15,'k0'],[.24,.22,.08,.9,'k1'],[-.23,.22,.10,.95,'k2'],[.05,.22,-.25,.9,'k1'],[-.08,.40,.05,.85,'k2'],[.14,.23,.28,.8,'k0']].forEach((a,i)=>{const o=mesh(K[a[4]],meat);o.position.set(a[0],a[1],a[2]);o.scale.setScalar(a[3]);o.rotation.set(i,i*2,i*.7);food.add(o)});food.position.copy(bw.position);g.add(food);
  const ls=new T.Group();ls.position.set(0,-1.70,3.02);const c=(r1,r2,h,y,m)=>{const o=new T.Mesh(ao1(new T.CylinderGeometry(r1,r2,h,48)),m);o.position.y=y;ls.add(o);return o};c(.34,.40,.10,.05,br);c(.045,.055,1.75,.95,br);c(.16,.12,.16,1.86,br);const bM=tissue(0xFFF3CF,{fold:0xC08A20,rough:.15,coat:1,glow:0xFFE08A});const bb=new T.Mesh(ao1(new T.SphereGeometry(.25,40,28)),bM);bb.position.y=2.15;ls.add(bb);const hd=new T.Mesh(ao1(new T.LatheGeometry([[.10,.46],[.16,.44],[.30,.34],[.50,.10],[.53,.08],[.50,.06],[.28,.30],[.14,.40]].map(a=>new T.Vector2(...a)),56)),tissue(0x1E7F78,{fold:0x06302E,rough:.35,coat:.8,side:T.DoubleSide}));hd.position.y=2.12;ls.add(hd);g.add(ls);
  const gs=new T.Sprite(new T.SpriteMaterial({map:LAB.glowTex(),color:0xFFD46A,toneMapped:false,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));gs.scale.setScalar(3.2);gs.position.set(0,.42,3.02);g.add(gs);const pl=new T.PointLight(0xFFD890,0,6,1.6);pl.position.copy(gs.position);g.add(pl);
  const rings=[0,1,2].map(i=>{const m=new T.MeshBasicMaterial({color:new T.Color(0xFFFFFF),transparent:true,opacity:0,depthTest:false,toneMapped:false});m.__h=true;const o=new T.Mesh(new T.TorusGeometry(1,.022,8,64),m);o.position.set(0,1.75,2.35);o.renderOrder=17;g.add(o);return o});
  /* мензурка у щеки */
  const vg=new T.Group();vg.position.set(.50,-1.20,.20);const gM=xray(0xCFEFFF,{k:1.2,p:1.3,b:.10,side:T.DoubleSide});const tube0=new T.Mesh(new T.CylinderGeometry(.165,.165,.82,40,1,true),gM);tube0.position.y=.41;const bot=new T.Mesh(new T.SphereGeometry(.165,32,12,0,6.2832,Math.PI/2,Math.PI/2),gM);const rim=new T.Mesh(ao1(new T.TorusGeometry(.170,.014,10,48)),new T.MeshPhysicalMaterial({color:0xE8F8FF,roughness:.1}));rim.material.__h=true;rim.rotation.x=Math.PI/2;rim.position.y=.82;vg.add(tube0,bot,rim);for(let i=1;i<=5;i++){const q=new T.Mesh(new T.TorusGeometry(.167,.005,6,32,1.2),new T.MeshBasicMaterial({color:0xFFFFFF}));q.material.__h=true;q.rotation.set(Math.PI/2,0,-.1);q.position.y=i*.13;vg.add(q)}tube0.renderOrder=bot.renderOrder=12;
  const wM=dropMat();wM.opacity=.8;const wat=new T.Mesh(ao1(new T.CylinderGeometry(.150,.150,1,36)),wM),wb=new T.Mesh(ao1(new T.SphereGeometry(.150,28,12,0,6.2832,Math.PI/2,Math.PI/2)),wM);vg.add(wat,wb);wat.renderOrder=wb.renderOrder=11;g.add(vg);
  const du=new T.Mesh(ao1(new T.TubeGeometry(C3([[46,-4,-50],[52,-10,-30],[50,-18,-8],[46,-26,8],[48,-34,16],[50,-42,20]]),50,.026,10)),new T.MeshPhysicalMaterial({color:0xE8F8FF,roughness:.1,clearcoat:1,transparent:true,opacity:.75}));du.material.__h=true;du.renderOrder=12;g.add(du);const cup=new T.Mesh(ao1(new T.CylinderGeometry(.10,.045,.11,32,1,true)),new T.MeshPhysicalMaterial({color:0xE8F8FF,roughness:.1,clearcoat:1,transparent:true,opacity:.8,side:T.DoubleSide}));cup.material.__h=true;cup.position.set(.47,-.29,.10);cup.rotation.z=1.2;cup.renderOrder=12;g.add(cup);const ring=new T.Mesh(ao1(new T.TorusGeometry(.172,.016,10,40)),met);ring.rotation.x=Math.PI/2;ring.position.set(.50,-.42,.20);g.add(ring);const rod=new T.Mesh(ao1(new T.CylinderGeometry(.018,.018,1.42,14)),met);rod.position.set(.69,-1.12,.20);g.add(rod);const bs0=new T.Mesh(ao1(new T.CylinderGeometry(.24,.27,.06,40)),met);bs0.position.set(.62,-1.83,.20);g.add(bs0);
  Object.assign(api,{ls,vg,du,tb,bw,food,gs,rings});
  const P={t:path(g,[[4,-24,100],[8,-20,62],[12,-20,10],[6,-16,-50],[2,-16,-92]],BLUE,.024,.9),g1:path(g,[[2,-16,-92],[22,-2,-90],[44,4,-70]],BLUE,.024,.9),g2:path(g,[[2,-16,-92],[18,-34,-76],[37,-42,-48]],BLUE,.024,.9),e:path(g,[[32,23,38],[26,20,18],[10,14,2],[6,12,-12],[12,24,-40],[15,35,-60]],OR,.024,.9),c:path(g,[[15,35,-60],[22,48,-46],[22,50,-24],[18,38,-8],[14,16,-26],[8,0,-60],[2,-16,-92]],OR,.024,0),s:path(g,[[44,44,-52],[26,20,-64],[8,0,-84],[2,-14,-92]],0xF2F6FF,.018,0)};
  const pu=new Pulse(g,130),dr=new Drops(g,18,.040);
  lab(st,'Шам',ls,[0,232,0],-30,-60,-6,-52);lab(st,'Ыдыс',bw,[-52,30,8],-46,62,-10,66);const lC=lab(st,'Қыртыс',g,[18,46,-30],40,-110,-34,-84);lab(st,'Сілекей бөлу орталығы',g,[6,-18,-95],70,-92,12,-92,undefined,'','Сілекей орталығы');lab(st,'Сілекей безі',g,[42,-42,-48],70,40,26,40,undefined,'','Без');lab(st,'Сілекей осында тамады',vg,[16,30,0],70,70,16,84,undefined,'','Сілекей');const lS=lab(st,'Қатты дыбыс',g,[0,175,235],-20,-30,-8,-58);lS.show=false;
  let w=0,wm=0,wo=0,run=false,t=0,li=0,liT=0,fd=0,fdT=0,sn=0,lvl=0,lvT=0,cxg=0,cxT=0,mg=0,mT=0,gg=0,gT=0,seq=[],cnt=0,fl=0,flT=0;
  const at=(s,f)=>seq.push({s,f});const blue=new T.Color(BLUE).convertSRGBToLinear(),org=new T.Color(OR).convertSRGBToLinear();
  const out=(d,c)=>{mT=1;const col=c?org:blue;P.g1.m.color.copy(col);P.g2.m.color.copy(col);const pc=c?0xFFC48A:0xBFE2FF;pu.fire(P.g2.q,{c:pc,sp:1.5,size:36,tail:9});pu.fire(P.g1.q,{c:pc,sp:1.5,size:36,tail:9,done:()=>{gT=1;for(let i=0;i<d;i++)at(.12+i*.16,()=>dr.drip(new T.Vector3(.50,-.46,.20),-1.20+lvl*.065+.02,()=>{lvT++;cnt++;cb&&cb('drop',cnt)}))}})};
  api.state=()=>({w,wm});api.load=o=>{w=o.w;wm=o.wm;st.poke()};
  api.fire=m=>{if(run)return;run=true;cnt=0;lvT=0;seq=[];flT=m==='food'||m==='both'?1:0;const light=m!=='food',food1=m==='food'||m==='both',noise=m==='noise';let d;const w0=w;
   if(m==='food')d=12;else if(m==='both')d=12;else d=Math.round(10*w);if(noise)d=Math.round(d*.2);
   cb&&cb('start',m);at(.35,()=>{if(light){liT=1;pu.fire(P.e.q,{c:0xFFC48A,sp:1.7,size:36,tail:11,done:()=>{cxT=1;if(w0>.04)pu.fire(P.c.q,{c:0xFFC48A,sp:1.7,size:20+18*w0,tail:11,done:()=>{if(m!=='both'&&d)out(d,1)}})}})}});
   if(food1)at(light?1.25:.35,()=>{fdT=1;at(.5,()=>pu.fire(P.t.q,{c:0xBFE2FF,sp:2.2,size:36,tail:11,done:()=>out(d,0)}))});
   if(noise)at(.5,()=>{sn=1.6;lS.show=true;pu.fire(P.s.q,{c:0xFFFFFF,sp:1.2,size:34,tail:8})});
   at((food1?3.2:2.4)+d*.16+(light&&food1?.9:0),()=>{if(m==='both'){w+=(1-w)*(wm>.5&&w<wm-.1?.75:.45);if(w>.93)w=1;wm=Math.max(wm,w)}if(m==='light'&&w>0){w=w*.62;if(w<.08)w=0}liT=fdT=cxT=mT=gT=0;flT=0;lS.show=false;run=false;cb&&cb('end',{m,d:m==='both'?12:d,w,w0,wm})});st.poke()};
  api.reset=()=>{if(run)return;w=wm=0;lvT=0;st.poke()};
  st.update=dt=>{if(RM&&run)st.dirty=true;t+=dt;for(const q of seq.slice()){q.s-=dt;if(q.s<=0){seq.splice(seq.indexOf(q),1);q.f()}}
   const k=(a,b,s)=>a+(b-a)*Math.min(1,dt*s);li=k(li,liT,9);fd=k(fd,fdT,5);lvl=k(lvl,lvT,run?10:4);cxg=k(cxg,cxT,5);mg=k(mg,mT,5);gg=k(gg,gT,5);wo=k(wo,w,3);setGlow(bM,li*1.5,.55+.45*li);gs.material.opacity=.8*li;pl.intensity=2.2*li;setGlow(cxM,.35*cxg);setGlow(smM,.7*mg);setGlow(glM,.7*gg);
   P.c.m.opacity=wo>.02?.2+.75*wo:0;P.c.o.visible=wo>.02;if(!run){P.g1.m.color.lerp(blue,Math.min(1,dt*3));P.g2.m.color.copy(P.g1.m.color)}
   food.position.copy(bw.position);fl=k(fl,flT,4);food.visible=fl>.03||fd>.03;food.children.forEach((o,i)=>{if(i!==4)o.scale.setScalar((o._s=o._s||o.scale.x)*Math.max(.01,fl))});const h=Math.max(.001,lvl*.065);wat.scale.y=h;wat.position.y=h/2;wat.visible=lvl>.05;wb.visible=lvl>.05;const mz=ease(fd),bt=food.children[4];if(fdT>0){bt._f=1;bt.position.set(-.08+.10*mz,.40+1.10*mz,.05-1.06*mz)}else{bt._f=Math.max(0,(bt._f===undefined?1:bt._f)-dt*1.6);if(bt._f===0||fd<.02){fd=0;bt._g=(bt._g||0)+dt;bt.position.set(-.08,.40,.05)}}bt.scale.setScalar(.85*Math.max(.01,fl)*(fdT>0?1:bt._f>0&&fd>.02?bt._f:Math.min(1,(bt._g||9)*2)));if(fdT>0)bt._g=0;
   if(sn>0){sn-=dt;if(sn<=0)lS.show=false}rings.forEach((o,i)=>{const u=((t*1.1+i/3)%1);o.scale.setScalar(.15+.75*u);o.material.opacity=sn>0?(1-u)*.95:0;o.quaternion.copy(st.cam.quaternion).premultiply(g.getWorldQuaternion(new T.Quaternion()).invert())});
   pu.step(dt,st.h);dr.step(dt)};
  if(api._l)api.load(api._l);ready(el);st.start()}).catch(fail(el));
 api.fire=()=>{};api.reset=()=>{};api.load=o=>{api._l=o};return api};

/* ================= 4. Инстинкт: пчела-каменщица ================= */
S.bee=function(el,cb){
 const st=new BS(el,{fov:28,rotY:-1.15,auto:.03,fw:4.6,rotRange:.5,fit:{cam:[0,1.0,11.0],tg:[0,.28,0],cam2:[0,1.1,12.6],tg2:[0,.28,0]}});const api={st};let stage='build';
 need('bee').then(M=>{
  const g=new T.Group();api.g=g;g.position.set(0,-1.15,0);st.root.add(g);const clay=tissue(0xB98A5C,{fold:0x4A2E16,rough:.92,coat:0,bump:.45,env:.55});const CC={honey:[mesh(M.cell,clay),mesh(M.cellH,clay)],build:[mesh(M.low,clay),mesh(M.lowH,clay)]};for(const k in CC)CC[k].forEach(o=>{o.visible=false;g.add(o)});const sM=tissue(0x8C8F8A,{fold:0x2E302C,rough:.9,coat:0,bump:.5,env:.5});const stone=mesh(M.stone,sM);g.add(stone);
  const lid=mesh(M.lid,clay);g.add(lid);lid.visible=false;const egg=mesh(M.egg,tissue(0xFBF4E2,{fold:0xB0987A,rough:.3,coat:.8,glow:0xFFF0C0}));g.add(egg);egg.visible=false;
  const hm=tissue(0xE99A18,{fold:0x8A3E00,rough:.14,coat:1,bump:.10,rim:0xFFE08A,rimS:.35,glow:0xFF9A10,side:T.DoubleSide});setGlow(hm,.22);const ho=new T.Group();const hc=new T.Mesh(ao1(new T.CylinderGeometry(.405,.395,1,48,1,false,Math.PI,Math.PI)),hm);hc.position.y=.5;const hf=new T.Mesh(ao1(new T.PlaneGeometry(.80,1,24,24)),hm);hf.rotation.y=Math.PI/2;hf.position.y=.5;ho.add(hc,hf);ho.position.set(.02,.0,0);g.add(ho);
  const plug=new T.Mesh(ao1(new T.SphereGeometry(.16,32,20)),tissue(0xD9A46A,{fold:0x5A3418,rough:.95,coat:0,bump:.6}));plug.position.set(-.02,.13,.52);plug.visible=false;g.add(plug);
  const dm=new T.MeshPhysicalMaterial({color:lin(0xE8930C),roughness:.1,clearcoat:1,emissive:lin(0x9A4A00),emissiveIntensity:.8});dm.__h=true;const drs=[];for(let i=0;i<5;i++){const o=new T.Mesh(dropGeo,dm);o.scale.setScalar(.062);o.visible=false;g.add(o);drs.push({o,t:i*.28})}
  /* игла: прокол */
  const needle=new T.Group();const nm=new T.MeshPhysicalMaterial({color:0xDDE6EE,metalness:.9,roughness:.2});nm.__h=true;const nb=new T.Mesh(ao1(new T.CylinderGeometry(.045,.006,2.4,20)),nm);nb.position.y=1.2;const nh=new T.Mesh(ao1(new T.CylinderGeometry(.10,.10,.8,28)),tissue(0x1E7F78,{fold:0x06302E,rough:.4,coat:.6}));nh.position.y=2.75;needle.add(nb,nh);needle.rotation.x=Math.PI/2;g.add(needle);/* дорожка мёда по камню */const rc=new T.Raycaster(),tp=[new T.Vector3(.0,.13,.40),new T.Vector3(.02,.10,.60),new T.Vector3(.04,.05,.72)];stone.updateMatrixWorld(true);for(let i=0;i<9;i++){const z=.80+i*.10,x=.05+.05*Math.sin(i*1.3)+i*.03;rc.set(stone.localToWorld(new T.Vector3(x,1,z)),new T.Vector3(0,-1,0));const h=rc.intersectObject(stone)[0];if(h)tp.push(stone.worldToLocal(h.point).add(new T.Vector3(0,.015,0)))}const tg=ao1(new T.TubeGeometry(new T.CatmullRomCurve3(tp),90,.062,12)),trail=new T.Mesh(tg,hm);g.add(trail);trail.visible=false;const tN=tg.index.count;const pud=new T.Mesh(ao1(new T.SphereGeometry(.20,32,16)),hm);pud.position.copy(tp[tp.length-1]);pud.visible=false;g.add(pud);let tl0=0;needle.visible=false;
  /* пчела */
  const B=new T.Group();g.add(B);const dk=tissue(0x2B2A30,{fold:0x08080A,rough:.3,coat:.9,rim:0xCFE4FF,rimS:.55}),ab=tissue(0x27262E,{fold:0x08080A,rough:.2,coat:1,rim:0xCFE4FF,rimS:.55});['head','thor','legs','ant'].forEach(k=>B.add(mesh(M[k],dk)));B.add(mesh(M.abd,ab));B.add(mesh(M.eyes,tissue(0x120C10,{rough:.12,coat:1,rim:0x8FC8FF,rimS:.5})));B.add(mesh(M.fuzz,tissue(0x3A3840,{fold:0x141318,rough:.75,coat:.1,rim:0xCFE4FF,rimS:.5,side:T.DoubleSide})),mesh(M.scopa,tissue(0x6A3A22,{fold:0x2A140A,rough:.8,coat:0,side:T.DoubleSide})),mesh(M.band,tissue(0x35333C,{fold:0x141318,rough:.8,coat:0,rim:0xCFE4FF,rimS:.4,side:T.DoubleSide})));
  const wm=new T.MeshPhysicalMaterial({color:lin(0x6A5A9A),transparent:true,opacity:.52,roughness:.12,clearcoat:1,side:T.DoubleSide,depthWrite:false}),wv=tissue(0x2A2238,{fold:0x0C0812,rough:.4});wm.__h=true;const WG=[];[1,-1].forEach(s=>[['wF',[20,38,28],28],['wH',[19,36,16],44]].forEach(([k,o,a])=>{const S0=new T.Group();S0.scale.x=s;const h=new T.Group();h.position.set(o[0]*MM,o[1]*MM,o[2]*MM);const a0=a*Math.PI/180;const i=new T.Group();i.rotation.y=-a0*-1;i.add(mesh(M[k],wm),mesh(M[k+'v'],wv));i.children[0].renderOrder=8;h.add(i);S0.add(h);B.add(S0);WG.push({h,a0})}));
  const mud=new T.Mesh(ao1(new T.SphereGeometry(.085,20,14)),clay);mud.position.set(0,-.12,.86);B.add(mud);const hd=new T.Mesh(dropGeo,dm);hd.scale.setScalar(.06);hd.position.set(0,-.16,.86);B.add(hd);
  const hL=new T.Object3D();g.add(hL);const hO=new T.Object3D();hO.position.set(0,.0,.0);g.add(hO);
  lab(st,'Тас қалаушы ара',B,[14,24,18],-70,-86,-30,-80,undefined,'','Ара');const lC=lab(st,'Балшық тостаған',g,[8,44,60],-60,10,-10,40,undefined,'','Тостаған');const lH=lab(st,'Бал мен тозаң',hL,[6,0,-10],130,-30,30,-60,undefined,'','Бал'),lD=lab(st,'Тесік',hO,[6,13,56],60,96,10,96,undefined,'k-bad'),lE=lab(st,'Жұмыртқа',egg,[0,0,0],130,-60,40,-90);lH.show=lD.show=lE.show=false;
  /* полёт: в гнездо и обратно */
  const mkF=d=>new T.CatmullRomCurve3([new T.Vector3(-1.6,2.75-d*.6,-1.75),new T.Vector3(-1.0,2.82-d*.7,-1.5),new T.Vector3(-.42,2.62-d*.9,-1.05),new T.Vector3(-.34,2.22-d,-.62)]);const FL={honey:mkF(0),build:mkF(1.17)};let fly=FL.build;let u=1,uT=1,t=0,hl=0,hT=0,hole=false,leak=false,run=false,seq=[],carry=null,work=0,nz=0,nT=0,ls=0,lsT=0,yaw=0,tail=0,tailT=0;
  const at=(s,f)=>seq.push({s,f});const trip=(c,f)=>{uT=0;at(1.15,()=>{carry=c;uT=1});at(2.3,()=>{work=1});at(3.3,()=>{work=0;carry=null;f&&f()})};
  const cup2=h=>{for(const k in CC){CC[k][0].visible=k===stage&&!h;CC[k][1].visible=k===stage&&h}};const clear=()=>{fly=FL[stage];cup2(false);tl0=0;plug.visible=false;hole=leak=false;tailT=0;uT=1;egg.visible=false;lid.visible=false;lsT=ls=0;needle.visible=false;hT=stage==='build'?0:.62};
  api.set=s=>{if(run)return;stage=s;clear();hl=hT;cb&&cb('set',s);st.poke()};
  api.fire=()=>{if(run)return;run=true;clear();hl=hT;cb&&cb('start',stage);uT=0;needle.visible=true;nz=1;nT=0;
   at(1.0,()=>{hole=true;cup2(true);nT=1;if(stage==='honey'){leak=true;hT=.34}cb&&cb('step','hole')});at(1.7,()=>{needle.visible=false});
   if(stage==='build'){at(1.9,()=>{cb&&cb('step','see');trip('mud',()=>{plug.visible=true;plug.scale.set(.2,.1,.2);hole=false;cb&&cb('end',{stage,fixed:true});run=false})})}
   else{at(1.9,()=>{cb&&cb('step','carry');trip('honey',()=>{hT=.42;at(.5,()=>{hT=.28});trip('honey',()=>{hT=.34;at(.5,()=>{hT=.20;cb&&cb('step','egg');tailT=1;work=1});at(1.7,()=>{egg.visible=true;egg.position.set(-.10,.20+hl*1.5*.9,0)});at(2.6,()=>{work=0;tailT=0;cb&&cb('step','seal');trip('mud',()=>{lid.visible=true;lid.position.set(0,1.9,0);uT=0;at(.8,()=>{cb&&cb('step','later');hT=0});at(3.4,()=>{leak=false;cb&&cb('end',{stage,fixed:false});run=false})})})})})})}st.poke()};
  clear();api._g={B,g};
  st.update=dt=>{if(RM&&run)st.dirty=true;t+=dt;for(const q of seq.slice()){q.s-=dt;if(q.s<=0){seq.splice(seq.indexOf(q),1);q.f()}}
   const k=(a,b,s)=>a+(b-a)*Math.min(1,dt*s);u=cl(u+Math.sign(uT-u)*Math.min(Math.abs(uT-u),dt*.95),0,1);const uu=ease(u),p=fly.getPointAt(uu);B.position.copy(p);const air=1-sm(.93,1,u);B.position.y+=.04*air*Math.sin(t*7);const tl=.10+.62*sm(.75,1,u)+.10*work*Math.sin(t*9);B.rotation.set(tl,uT<u&&u<.9?Math.PI:0,0);yaw=k(yaw,uT<u-.001?Math.PI:0,5);tail=k(tail,tailT,5);B.rotation.y=yaw*air+Math.PI*tail;B.rotation.x=tl+.10*tail;
   WG.forEach((w,i)=>{const f=air>.02&&!RM?Math.sin(t*70+i%2*.4)*.75:0;w.h.rotation.z=f*air+.10;w.h.rotation.y=.55*(1-air)});
   mud.visible=carry==='mud';hd.visible=carry==='honey';hl=k(hl,hT,leak?.75:3);ho.visible=hl>.01;ho.scale.y=Math.max(.001,hl*1.5);plug.visible&&plug.scale.lerp(new T.Vector3(1,.7,1),Math.min(1,dt*4));
   nz=k(nz,nT,nT?4:3.2);needle.position.set(0,.13,.40+2.2*nz);
   tl0=k(tl0,leak||(!leak&&tl0>.5&&stage==='honey'&&hole)?1:0,.8);trail.visible=tl0>.02&&hole&&stage==='honey';tg.setDrawRange(0,Math.floor(tN*Math.min(1,tl0*1.05)/36)*36);pud.visible=trail.visible&&tl0>.7;pud.scale.set(1+tl0,.16,.9+tl0*.8).multiplyScalar(sm(.7,1,tl0)+.01);drs.forEach(d=>d.o.visible=false);hL.position.y=Math.max(.06,hl*1.5*.7);if(egg.visible)egg.position.y=Math.max(.14,hl*1.5+.06);lH.show=hl>.12;lD.show=hole;lE.show=egg.visible};
  ready(el);st.start();if(api._m)api.set(api._m)}).catch(fail(el));
 api.set=s=>{api._m=s};api.fire=()=>{};return api};
})();
