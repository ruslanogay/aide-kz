/* AIDE — общий 3D-движок уроков: сцена, вращение, подписи с выносками, рендер только на экране */
(function(){
'use strict';
const T=window.THREE;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const O2=0x1769AA, CO2=0xC2650E;
function hasGL(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl')||c.getContext('experimental-webgl'))}catch(e){return false}}
const GL=!!T&&hasGL();

class Stage{
 constructor(el,o={}){
  this.el=el;this.o=o;this.labels=[];this.t=0;this.on=false;this.speed=o.speed||1;
  this.canvas=el.querySelector('canvas');this.lab=el.querySelector('.labels');
  this.r=new T.WebGLRenderer({canvas:this.canvas,antialias:true,alpha:true,preserveDrawingBuffer:!!o.keep});
  this.r.setPixelRatio(Math.min(devicePixelRatio||1,2));
  this.r.outputEncoding=T.sRGBEncoding;this.r.toneMapping=T.NoToneMapping;
  this.scene=new T.Scene();
  this.cam=new T.PerspectiveCamera(o.fov||35,1,0.05,200);
  this.cam.position.set(...(o.cam||[0,0,10]));this.target=new T.Vector3(...(o.target||[0,0,0]));this.cam.lookAt(this.target);
  this.root=new T.Group();this.scene.add(this.root);
  this.rotY=o.rotY||0;this.rotY0=this.rotY;this.rotX=o.rotX||0;this.vY=0;this.auto=o.auto===undefined?0.08:o.auto;
  const h=new T.HemisphereLight(0xffffff,0x7d8c84,0.55);this.scene.add(h);
  const d=new T.DirectionalLight(0xffffff,0.95);d.position.set(4,7,6);d.intensity=0.8;this.scene.add(d);
  const d2=new T.DirectionalLight(0xcfe3ff,0.45);d2.position.set(-6,2,-4);this.scene.add(d2);
  const d3=new T.DirectionalLight(0xffffff,0.25);d3.position.set(0,-5,3);this.scene.add(d3);
  if(this.lab){this.svg=document.createElementNS('http://www.w3.org/2000/svg','svg');this.svg.setAttribute('class','lines');this.lab.appendChild(this.svg)}
  this.ray=new T.Raycaster();this.pick=[];
  this.bindDrag();
  this.resize();new ResizeObserver(()=>this.resize()).observe(el);
  const io=new IntersectionObserver(es=>{for(const e of es){this.vis=e.isIntersecting;if(this.vis)this.start();}},{rootMargin:'120px'});io.observe(el);
  this.last=0;
 }
 resize(){const w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!h)return;this.w=w;this.h=h;this.r.setSize(w,h,false);this.cam.aspect=w/h;
  const f=this.o.fit;if(f){const narrow=w/h<1.05;this.narrow=narrow;if(f.tg2)this.target.set(...(narrow?f.tg2:f.tg));this.cam.position.set(...(narrow&&f.cam2?f.cam2:f.cam));if(narrow&&f.fov2)this.cam.fov=f.fov2;else if(f.fov)this.cam.fov=f.fov;this.cam.lookAt(this.target)}
  this.cam.updateProjectionMatrix();this.draw();}
 bindDrag(){let dn=false,px=0,py=0,moved=0;const c=this.canvas;
  c.addEventListener('pointerdown',e=>{dn=true;px=e.clientX;py=e.clientY;moved=0;this.vY=0;this.userTouched=true;});
  addEventListener('pointerup',e=>{if(!dn)return;dn=false;if(moved<6)this.click(e)});
  addEventListener('pointermove',e=>{if(!dn)return;const dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
   this.rotY+=dx*0.008;this.vY=dx*0.008;this.clampY();if(e.pointerType==='mouse'){this.rotX=Math.max(-0.6,Math.min(0.6,this.rotX+dy*0.005))}this.start();});
 }
 click(e){if(!this.pick.length)return;const b=this.canvas.getBoundingClientRect();const m=new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);
  this.ray.setFromCamera(m,this.cam);const hit=this.ray.intersectObjects(this.pick,true)[0];if(!hit)return;let o=hit.object;while(o&&!o.userData.layer)o=o.parent;if(o&&this.onPick)this.onPick(o.userData.layer)}
 label(text,obj,local,dx,dy,key,cls=''){const b=document.createElement(key?'button':'span');b.className='lb '+cls;b.innerHTML='<i></i>'+text;if(key){b.type='button';b.dataset.k=key;b.addEventListener('click',()=>this.onPick&&this.onPick(key))}
  this.lab.appendChild(b);const ln=document.createElementNS('http://www.w3.org/2000/svg','line');this.svg.appendChild(ln);
  const L={el:b,obj,p:new T.Vector3(...local),dx,dy,ln,key,show:true};this.labels.push(L);return L}
 placeLabels(){if(!this.lab)return;const v=new T.Vector3();const narrow=this.w<560;const placed=[];
  for(const L of this.labels){if(L.mtext){const t=narrow?L.mtext:L.full||(L.full=L.el.textContent);if(L.el.dataset.t!==t){L.el.innerHTML='<i></i>'+t;L.el.dataset.t=t}}if(!L.show||(L.dskOnly&&narrow)){L.el.style.display='none';L.ln.style.display='none';continue}
   v.copy(narrow&&L.mp?L.mpv||(L.mpv=new T.Vector3(...L.mp)):L.p);L.obj.localToWorld(v);v.project(this.cam);const x=(v.x+1)/2*this.w,y=(1-v.y)/2*this.h;
   let dx=narrow&&L.mdx!==undefined?L.mdx:L.dx,dy=narrow&&L.mdy!==undefined?L.mdy:L.dy;
   const ew=L.el.offsetWidth,eh=L.el.offsetHeight;let lx=x+dx,ly=y+dy;
   lx=Math.max(4,Math.min(this.w-ew-4,dx<0?lx-ew:lx));ly=Math.max(4,Math.min(this.h-eh-4,ly-eh/2));
   if(this._hud){const hr=this._hud.offsetLeft+this._hud.offsetWidth+6,hb=this._hud.offsetTop+this._hud.offsetHeight+6;if(lx<hr&&ly<hb)ly=hb}
   for(const B of placed){if(lx<B[2]+4&&lx+ew+4>B[0]&&ly<B[3]+3&&ly+eh+3>B[1]){ly=(y<B[1]+ (B[3]-B[1])/2&&B[1]-eh-4>4)?B[1]-eh-4:B[3]+4}}ly=Math.max(4,Math.min(this.h-eh-4,ly));placed.push([lx,ly,lx+ew,ly+eh]);
   L.el.style.display='';L.ln.style.display='';L.el.style.transform=`translate(${lx}px,${ly}px)`;
   const ax=dx<0?lx+ew:lx,ay=ly+eh/2;L.ln.setAttribute('x1',x);L.ln.setAttribute('y1',y);L.ln.setAttribute('x2',ax);L.ln.setAttribute('y2',ay);
   L.el.querySelector('i').style.display='none';
   if(!L.dot){L.dot=document.createElementNS('http://www.w3.org/2000/svg','circle');L.dot.setAttribute('r',4.5);this.svg.appendChild(L.dot)}
   L.dot.setAttribute('cx',x);L.dot.setAttribute('cy',y);L.dot.style.display=L.el.classList.contains('brk')?'none':'';L.el.classList.toggle('on',!!L.key&&L.key===this.sel)}
  for(const L of this.labels)if(L.dot&&L.el.style.display==='none')L.dot.style.display='none';}
 start(){if(this.on)return;this.on=true;this.last=performance.now();const loop=n=>{if(!this.vis&&!this.o.keep){this.on=false;return}
   let dt=Math.min(0.05,(n-this.last)/1000);this.last=n;if(RM){const a=this.auto;this.auto=0;for(let k=0;k<90;k++)this.step(0.05);this.auto=a}else this.step(dt*this.speed);this.draw();
   if(RM&&!this.dirty){this.on=false;return}this.dirty=false;requestAnimationFrame(loop)};requestAnimationFrame(loop)}
 clampY(){const r=this.o.rotRange;if(r){const y=Math.max(this.rotY0-r,Math.min(this.rotY0+r,this.rotY));if(y!==this.rotY){this.rotY=y;this.vY=0}}}
 step(dt){this.t+=dt;if(!this.userTouched)this.rotY=this.rotY0+Math.sin(this.t*this.auto*2.2)*Math.min(0.32,this.auto*3.2);else{this.rotY+=this.vY;this.vY*=0.92;this.clampY()}
  this.root.rotation.y=this.rotY;this.root.rotation.x=this.rotX;if(this.update)this.update(dt,this.t)}
 draw(){if(this.post)this.post();else this.r.render(this.scene,this.cam);this.placeLabels()}
 poke(){this.dirty=true;this.start()}
}

/* ---------- геометрия-помощники ---------- */
const lin=c=>new T.Color(c).convertSRGBToLinear();
const M=(c,o={})=>{if(o.emissive!==undefined)o.emissive=lin(o.emissive);return new T.MeshStandardMaterial(Object.assign({roughness:0.55,metalness:0.02},o,{color:lin(c)}))};
function tube(pts,r,seg=64,rs=12,closed=false){return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>p.isVector3?p:new T.Vector3(...p)),closed),seg,r,rs,closed)}
function taper(curve,r0,r1,seg=48,rs=10){const g=new T.TubeGeometry(curve,seg,1,rs,false);const pos=g.attributes.position,nor=g.attributes.normal;const P=curve.getSpacedPoints(seg);
 for(let i=0;i<=seg;i++){const r=r0+(r1-r0)*(i/seg);for(let j=0;j<=rs;j++){const k=i*(rs+1)+j;const c=P[i];pos.setXYZ(k,c.x+nor.getX(k)*r,c.y+nor.getY(k)*r,c.z+nor.getZ(k)*r)}}pos.needsUpdate=true;g.computeVertexNormals();return g}
function noiseTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function rnd(s){let a=s||1;return()=>{a=(a*16807)%2147483647;return(a-1)/2147483646}}
/* частицы-газы: пул сфер одного цвета */
class Gas{constructor(parent,color,n,size){this.n=n;const g=new T.SphereGeometry(size,10,8);this.m=new T.InstancedMesh(g,M(color,{emissive:color,emissiveIntensity:0.18,roughness:0.35}),n);this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(this.m);this.p=[];this.d=new T.Object3D();for(let i=0;i<n;i++)this.p.push({alive:false,pos:new T.Vector3(),s:1});this.hideAll()}
 hideAll(){for(let i=0;i<this.n;i++){this.d.position.set(0,-999,0);this.d.scale.setScalar(0.0001);this.d.updateMatrix();this.m.setMatrixAt(i,this.d.matrix)}this.m.instanceMatrix.needsUpdate=true}
 sync(){for(let i=0;i<this.n;i++){const q=this.p[i];if(q.alive){this.d.position.copy(q.pos);this.d.scale.setScalar(q.s)}else{this.d.position.set(0,-999,0);this.d.scale.setScalar(0.0001)}this.d.updateMatrix();this.m.setMatrixAt(i,this.d.matrix)}this.m.instanceMatrix.needsUpdate=true}
 spawn(){for(const q of this.p)if(!q.alive){q.alive=true;q.s=1;q.age=0;return q}return null}}

window.LAB={T,GL,RM,O2,CO2,Stage,M,lin,tube,taper,noiseTex,rnd,Gas,scenes:{}};
})();
/* Голографический стиль 3D (по референсам): тёмная сцена, полупрозрачные ткани с ярким контуром (френель),
   светящиеся частицы с ореолом, пыль в глубине, шкала масштаба. Все сцены урока проходят через этот слой. */
(function(){
const {T,Stage,Gas}=LAB;
let _glow=null;
function glowTex(){if(_glow)return _glow;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
 const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.18,'rgba(255,255,255,.85)');g.addColorStop(0.45,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');
 x.fillStyle=g;x.fillRect(0,0,64,64);_glow=new T.CanvasTexture(c);return _glow}
/* френель на стандартных материалах: m.userData.rim (цвет), rimP (резкость), rimS (сила), xray (0..1 — насколько центр прозрачен) */
function holoMat(m){if(!m||m.__h||!(m.isMeshStandardMaterial))return;m.__h=true;const u=m.userData;
 const rim=new T.Color(u.rim!==undefined?u.rim:0xBFE6FF).convertSRGBToLinear();const P=u.rimP||2.6,S=u.rimS===undefined?0.55:u.rimS,X=u.xray||0;
 if(X>0){m.transparent=true;m.depthWrite=u.depthWrite===undefined?false:u.depthWrite}
 m.onBeforeCompile=sh=>{sh.uniforms.uRim={value:rim};sh.uniforms.uRimP={value:P};sh.uniforms.uRimS={value:S};sh.uniforms.uX={value:X};
  sh.fragmentShader='uniform vec3 uRim;uniform float uRimP;uniform float uRimS;uniform float uX;\n'+sh.fragmentShader.replace('#include <output_fragment>',
  `#include <output_fragment>
  float hFr=pow(1.0-abs(dot(normalize(normal),normalize(vViewPosition))),uRimP);
  gl_FragColor.rgb+=uRim*hFr*uRimS;
  gl_FragColor.a=gl_FragColor.a*mix(1.0,mix(0.16,1.0,hFr),uX);`)};
 m.needsUpdate=true}
function holoAll(root){root.traverse(o=>{if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(holoMat)}})}
/* звёздная пыль в глубине сцены */
function dust(scene,n=260,R=14,col=0x8FD3FF,seed=7){const g=new T.BufferGeometry();const p=new Float32Array(n*3);let s=seed;const r=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
 for(let i=0;i<n;i++){p[i*3]=(r()-0.5)*R*2;p[i*3+1]=(r()-0.5)*R*1.3;p[i*3+2]=-R*0.2-r()*R}
 g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.PointsMaterial({map:glowTex(),color:col,size:0.12,transparent:true,opacity:0.55,depthWrite:false,blending:T.AdditiveBlending});
 const pts=new T.Points(g,m);pts.renderOrder=-1;scene.add(pts);return pts}
/* ореол вокруг частиц Gas */
const _sync=Gas.prototype.sync;
Gas.prototype.halo=function(color,k=5){const g=new T.BufferGeometry();this._hp=new Float32Array(this.n*3);for(let i=0;i<this.n;i++)this._hp[i*3+1]=-999;g.setAttribute('position',new T.BufferAttribute(this._hp,3));
 const m=new T.PointsMaterial({map:glowTex(),color,size:(this.m.geometry.parameters.radius||0.05)*k,transparent:true,opacity:0.9,depthWrite:false,blending:T.AdditiveBlending});
 this.hpts=new T.Points(g,m);this.hpts.frustumCulled=false;this.m.parent.add(this.hpts);this.m.material.emissiveIntensity=0.9;return this};
Gas.prototype.sync=function(){_sync.call(this);if(!this._hp)return;for(let i=0;i<this.n;i++){const q=this.p[i];const a=q.alive;this._hp[i*3]=a?q.pos.x:0;this._hp[i*3+1]=a?q.pos.y:-999;this._hp[i*3+2]=a?q.pos.z:0}this.hpts.geometry.attributes.position.needsUpdate=true};
/* светящиеся точки (InstancedMesh-независимые) */
function glowPoints(parent,n,color,size){const g=new T.BufferGeometry();const p=new Float32Array(n*3);g.setAttribute('position',new T.BufferAttribute(p,3));
 const m=new T.PointsMaterial({map:glowTex(),color,size,transparent:true,opacity:0.95,depthWrite:false,blending:T.AdditiveBlending});const o=new T.Points(g,m);o.frustumCulled=false;parent.add(o);o.P=p;return o}
/* подсветка сцены в стиле голограммы */
const _draw=Stage.prototype.draw;
Stage.prototype.draw=function(){if(!this._holo){this._holo=true;this.el.classList.add('holo');
  this.scene.children.filter(o=>o.isLight).forEach(l=>{if(l.isHemisphereLight){l.color.set(0xCFE8FF);l.groundColor.set(0x101820);l.intensity=0.5}else l.intensity*=0.85});
  const back=new T.DirectionalLight(0x7FC8FF,0.9);back.position.set(-3,4,-8);this.scene.add(back);
  if(this.o.dust!==false)dust(this.scene,this.o.dustN||220,14,0x8FD3FF,this.o.dustSeed||7);holoAll(this.root);
  if(this.o.scale)this.hud(this.o.scale,this.o.hudTitle)}
 else holoAll(this.root);
 _draw.call(this)};
Stage.prototype.hud=function(scale,title){if(this._hud)this._hud.remove();const d=document.createElement('div');d.className='hud';
 d.innerHTML=`<span class="sc"><b>${scale}</b><i></i></span>${title?`<span class="ht">${title}</span>`:''}`;this.el.appendChild(d);this._hud=d};
Object.assign(LAB,{glowTex,holoMat,holoAll,dust,glowPoints});
})();
/* лёгкое собственное свечение всех тканей сцены (как в голограмме) */
LAB.glowUp=function(root,k=0.22,skip){root.traverse(o=>{if(!o.material)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m.isMeshStandardMaterial||m.userData._g||(skip&&skip(m)))return;m.userData._g=1;if(m.emissive&&m.emissive.getHex()===0){m.emissive.copy(m.color);m.emissiveIntensity=k}})})};
/* помощники урока 34–35 */
(function(){
const {T,M,lin,rnd}=LAB;
/* скруглённый брусок: вершины подразбитого куба прижимаются к скруглённой форме */
function roundBox(w,h,d,r,s=4){const g=new T.BoxGeometry(w,h,d,s,s,s);const p=g.attributes.position;const v=new T.Vector3(),c=new T.Vector3();
 const hx=w/2-r,hy=h/2-r,hz=d/2-r;
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);c.set(Math.max(-hx,Math.min(hx,v.x)),Math.max(-hy,Math.min(hy,v.y)),Math.max(-hz,Math.min(hz,v.z)));v.sub(c);if(v.lengthSq()<1e-9)v.set(0,0,1);v.normalize().multiplyScalar(r).add(c);p.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals();return g}
/* комок неправильной формы */
function blob(r,seed,amp=0.22,det=3){const g=new T.SphereGeometry(r,16*det,12*det);const p=g.attributes.position;const R=rnd(seed);const k=[];for(let i=0;i<5;i++)k.push([R()*6.28,R()*6.28,R()*6.28,1+R()*2.2]);const v=new T.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize();let f=0;for(const q of k)f+=Math.sin(n.x*q[3]*2+q[0])*Math.sin(n.y*q[3]*2+q[1])*Math.sin(n.z*q[3]*2+q[2]);v.copy(n).multiplyScalar(r*(1+amp*f/2.5));p.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals();return g}
/* растяжение геометрии по осям */
function stretch(g,sx,sy,sz){g.scale(sx,sy,sz);g.computeVertexNormals();return g}
/* инстансы: массив матриц */
function inst(geo,mat,list,parent){const m=new T.InstancedMesh(geo,mat,list.length);const d=new T.Object3D();list.forEach((q,i)=>{d.position.set(q[0],q[1],q[2]);d.rotation.set(q[3]||0,q[4]||0,q[5]||0);const s=q[6]||1;d.scale.set(s*(q[7]||1),s*(q[8]||1),s*(q[9]||1));d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true;if(parent)parent.add(m);return m}
/* материал голограммы: цвет, прозрачность-рентген, контур */
function H(c,o={}){const {rim=0xBFE6FF,rimS=0.55,rimP=2.4,xray=0,emi=0.18,...rest}=o;const m=M(c,Object.assign({emissive:c,emissiveIntensity:emi,roughness:0.45},rest));m.userData={rim,rimS,rimP,xray};if(xray){m.transparent=true;m.depthWrite=false}return m}
/* светящиеся частицы с ореолом: пул */
class Flow{constructor(parent,color,n,size,halo=6){this.g=new LAB.Gas(parent,color,n,size);this.g.halo(color,halo);this.p=this.g.p;}
 spawn(){return this.g.spawn()}sync(){this.g.sync()}clear(){for(const q of this.p)q.alive=false;this.g.sync()}}
/* кривая по точкам */
const curve=(pts,closed=false)=>new T.CatmullRomCurve3(pts.map(p=>p.isVector3?p:new T.Vector3(...p)),closed);
/* выпуклый профиль вращения: [[r,y],...] */
function lathe(prof,seg=48){return new T.LatheGeometry(prof.map(([r,y])=>new T.Vector2(r,y)),seg)}
Object.assign(LAB,{roundBox,blob,stretch,inst,H,Flow,curve,lathe});
})();
