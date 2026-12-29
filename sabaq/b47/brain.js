/* AIDE урок 43: головной мозг. Модели — анатомический атлас BodyParts3D (DBCLS), упрощены и затенены для урока.
   Координаты: 1 единица = 10 см; x — к левой стороне тела, y — вверх, z — вперёд (лицо). */
(function(){
'use strict';
const {T,Stage,GL,RM,lin,glowTex}=LAB;
const MM=0.01;

/* ---------- распаковка сеток ---------- */
const cache={},waiting={};
async function inflate(b64){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
 const r=new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')));return new Uint8Array(await r.arrayBuffer())}
function build(raw,m){const n=m.nv,P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n);
 for(let k=0;k<3;k++){let v=0;const lo=m.p+k*n,hi=m.p+(3+k)*n,sc=(m.hi[k]-m.lo[k])/65535;for(let i=0;i<n;i++){v=(v+raw[lo+i]+(raw[hi+i]<<8))&65535;P[i*3+k]=(m.lo[k]+v*sc)*MM}
  for(let i=0;i<n;i++){const b=raw[m.n+k*n+i];N[i*3+k]=(b>127?b-256:b)/127}}
 for(let i=0;i<n;i++)C[i]=raw[m.a+i]/255;
 const I=n>65535?new Uint32Array(m.ni):new Uint16Array(m.ni);let v=0;for(let i=0;i<m.ni;i++){const z=raw[m.i+i]|(raw[m.i+m.ni+i]<<8)|(raw[m.i+2*m.ni+i]<<16);v+=z&1?-((z+1)>>1):z>>1;I[i]=v}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('ao',new T.BufferAttribute(C,1));g.setIndex(new T.BufferAttribute(I,1));return g}
function need(key){return waiting[key]||(waiting[key]=new Promise((res,rej)=>{const go=async()=>{const m=window.MESH&&MESH[key];if(!m)return false;try{const raw=await inflate(m._);const o={};for(const k in m)if(k!=='_')o[k]=build(raw,m[k]);m._='';cache[key]=o;res(o)}catch(e){rej(e)}return true};
 if(window.MESH&&MESH[key]){go();return}const s=document.createElement('script');s.src='mesh_'+key+'.js';s.onload=go;s.onerror=rej;document.head.appendChild(s)}))}

/* ---------- свет и материалы ---------- */
/* студия: мягкий ключ сверху, холодные полосы по бокам, тёплый низ */
function envScene(){const s=new T.Scene();const box=(w,h,d,x,y,z,c,k)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).convertSRGBToLinear().multiplyScalar(k)}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 const room=new T.Mesh(new T.SphereGeometry(20,32,16),new T.MeshBasicMaterial({color:new T.Color(0x15242E).convertSRGBToLinear(),side:T.BackSide}));s.add(room);
 box(9,6,.2,-5,11,7,0xFFF4E6,9);box(3,10,.2,13,3,3,0xBFE4FF,6);box(3,10,.2,-13,2,-5,0x9FD0FF,7);box(8,2,.2,2,-11,6,0xFFD9B8,1.6);box(4,2,.2,5,9,-11,0xFFFFFF,6);return s}
function env(st){const g=new T.PMREMGenerator(st.r);const t=g.fromScene(envScene(),0.035).texture;g.dispose();return t}
let _bg=null;
function bgTex(){if(_bg)return _bg;const c=document.createElement('canvas');c.width=1024;c.height=700;const x=c.getContext('2d');
 let g=x.createRadialGradient(512,290,30,512,330,760);g.addColorStop(0,'#1E3F57');g.addColorStop(.42,'#0F2436');g.addColorStop(1,'#060F18');x.fillStyle=g;x.fillRect(0,0,1024,700);
 _bg=new T.CanvasTexture(c);_bg.encoding=T.sRGBEncoding;return _bg}
/* ткань: затенение складок из атласа окрашивает их в тёмный тон, край чуть светится, как у живой ткани */
function tissue(color,o={}){const m=new T.MeshPhysicalMaterial({color:lin(color),roughness:o.rough===undefined?.42:o.rough,metalness:0,clearcoat:o.coat===undefined?.55:o.coat,clearcoatRoughness:.28,envMapIntensity:o.env===undefined?.9:o.env,side:o.side||T.FrontSide});
 m.__h=true;const U=m.userData.u={uFold:{value:lin(o.fold===undefined?0x5A1E22:o.fold)},uRim:{value:lin(o.rim===undefined?0xFFD9C8:o.rim)},uRimS:{value:o.rimS===undefined?.22:o.rimS},uGlow:{value:lin(o.glow===undefined?color:o.glow)},uGl:{value:0},uDm:{value:1},uAo:{value:o.ao===undefined?1:o.ao},uBump:{value:o.bump||0},uFol:{value:o.folia||0},uTen:{value:o.ten||0}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;varying float vAo;varying vec3 vLp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=ao;vLp=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vAo;varying vec3 vLp;uniform vec3 uFold,uRim,uGlow;uniform float uRimS,uGl,uAo,uBump,uFol,uDm,uTen;uniform mat3 normalMatrix;
/* складки мозжечка: поперечные борозды веером вокруг середины */
float folH(vec3 p){float ax=abs(p.x+.006),sx=ax*ax/(ax+.06);float t=atan(p.y-15.115-.03*ax,.47+sx*1.7-p.z)+.03*sin(p.x*6.+1.);float q=t*(1.+sx*2.3);float a=abs(sin(q*44.)),c=abs(sin(q*8.+.5));return pow(a,.55)*.75+pow(c,.3)*.25;}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
  .replace('#include <color_fragment>',`float aoK=mix(1.,smoothstep(.12,.98,vAo),uAo);
   float mott=n3(vLp*16.)*.6+n3(vLp*41.)*.4;
   if(uTen>0.){float tk=smoothstep(uTen+.28,uTen-.22,vLp.y+(mott-.5)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.68,.50),tk);}
   diffuseColor.rgb=mix(diffuseColor.rgb*mix(uFold,vec3(1.),.35),diffuseColor.rgb,aoK)*(.9+.2*mott);
   if(uFol>0.){float fh=folH(vLp);diffuseColor.rgb*=mix(vec3(1.),mix(uFold*1.5,vec3(1.04),smoothstep(.15,.75,fh)),uFol*.55);}`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   if(uFol>0.){float e=.004;float h0=folH(vLp);vec3 g2=vec3(folH(vLp+vec3(e,0,0))-h0,folH(vLp+vec3(0,e,0))-h0,folH(vLp+vec3(0,0,e))-h0)/e;g2=clamp(g2,-14.,14.);vec3 gv=normalMatrix*g2;normal=normalize(normal-(gv-normal*dot(gv,normal))*.035*uFol);}
   if(uBump>0.){float e=.012;vec3 q=vLp*34.;float a=n3(q);vec3 gr=vec3(n3(q+vec3(.4,0,0))-a,n3(q+vec3(0,.4,0))-a,n3(q+vec3(0,0,.4))-a);normal=normalize(normal-(viewMatrix*vec4(gr,0.)).xyz*uBump);}`)
  .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`outgoingLight*=mix(.42,1.,aoK);
   float fr=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),2.6);
   outgoingLight+=uRim*fr*uRimS*aoK+uGlow*uGl*(.25+.9*fr);
   outgoingLight*=uDm;
   gl_FragColor = vec4( outgoingLight, diffuseColor.a );`)};
 return m}
/* рентген: оболочка видна только контуром */
function xray(color,o={}){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:o.side||T.FrontSide,blending:o.add===false?T.NormalBlending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(color)},p:{value:o.p||2.2},k:{value:o.k===undefined?.8:o.k},b:{value:o.b===undefined?.03:o.b}},
 vertexShader:'varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
 fragmentShader:'uniform vec3 c;uniform float p,k,b;varying vec3 vN,vV;void main(){float f=1.-clamp(abs(dot(normalize(vN),normalize(vV))),0.,1.);float a=(b+pow(f,p))*k;gl_FragColor=vec4(c*a,a);}'});m.__h=true;return m}
const PRE=new T.MeshBasicMaterial({colorWrite:false,depthWrite:true,transparent:true});PRE.__h=true;
/* оболочка: сначала глубина, потом контур — видна только наружная поверхность */
function shell(geo,m,o=2){const G=new T.Group();const a=new T.Mesh(geo,PRE),b=new T.Mesh(geo,m);a.renderOrder=o-1;b.renderOrder=o;G.add(a,b);return G}
const COL={cortex:0xE8AFA3,callosum:0xF1E3C6,dien:0xC79BD6,mid:0x9BE3F2,pons:0x3DB7E6,med:0x1E7FCB,cereb:0xF2A03F,cord:0xF3E6BE,bone:0xEDE2CC,cart:0xB9D3DC,lung:0xE58E8C,heart:0xC4434A,diaph:0xB5524C};
const FOLD={cortex:0x7A2A2E,cereb:0x6E2E06,mid:0x0C4658,pons:0x07405E,med:0x05254E,dien:0x43205A,cord:0x6A5326,bone:0x4A3623,lung:0x5E1C22,heart:0x3A0A10,diaph:0x40100F,callosum:0x6B5330,cart:0x2F4A55};
const mat=(k,o={})=>tissue(COL[k],Object.assign({fold:FOLD[k]},k==='cereb'?{folia:1}:{},k==='bone'?{rough:.6,coat:.12,rim:0xCFE6F5,rimS:.16}:{},o));

/* ---------- сцена ---------- */
class BS extends Stage{constructor(el,o){super(el,Object.assign({post:false},o));this._holo=true;el.classList.add('holo');
  this.scene.children.filter(x=>x.isLight).forEach(l=>this.scene.remove(l));
  this.scene.background=bgTex();this.r.toneMapping=T.ACESFilmicToneMapping;this.r.toneMappingExposure=.98;this.scene.environment=env(this);
  const a=new T.DirectionalLight(0xFFF1E0,1.0);a.position.set(-3,6,6);const b=new T.DirectionalLight(0x9FD4FF,.9);b.position.set(6,2,-5);this.scene.add(a,b,new T.HemisphereLight(0xCFE8FF,0x1A1410,.22));
  LAB.dust(this.scene,120,14,0x8FD3FF,9)}
 resize(){super.resize();const f=this.o.fw;if(!f||!this.w)return;const t=this.target,v=this.cam.position.clone().sub(t),need=f/(2*Math.tan(this.cam.fov*Math.PI/360)*this.cam.aspect);if(v.length()<need){this.cam.position.copy(t).add(v.setLength(need));this.cam.lookAt(t);this.cam.updateProjectionMatrix();this.draw()}}
 click(e){if(this._nopick)return;super.click(e)}}
/* Stage.draw общего движка перекрашивает материалы под голограмму — здесь своя отрисовка */
BS.prototype.draw=function(){if(!this.scene)return;this.r.render(this.scene,this.cam);if(this.after)this.after();this.placeLabels()};
BS.prototype.post=undefined;

const mesh=(g,m,layer)=>{const o=new T.Mesh(g,m);if(layer)o.userData.layer=layer;return o};
const ease=e=>e*e*(3-2*e);
const V=(x,y,z)=>new T.Vector3(x*MM,y*MM,z*MM);      /* из миллиметров (x, вверх, вперёд) */
const crv=p=>new T.CatmullRomCurve3(p.map(a=>V(...a)));
/* бегущие импульсы: яркие точки с хвостом вдоль кривой */
class Pulse{constructor(parent,n=90){const g=new T.BufferGeometry();this.P=new Float32Array(n*3);this.S=new Float32Array(n);this.C=new Float32Array(n*3);g.setAttribute('position',new T.BufferAttribute(this.P,3));g.setAttribute('s',new T.BufferAttribute(this.S,1));g.setAttribute('cc',new T.BufferAttribute(this.C,3));
  this.m=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:glowTex()},k:{value:1}},vertexShader:'attribute float s;attribute vec3 cc;varying vec3 vC;uniform float k;void main(){vC=cc;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=s*k/-mv.z;gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform sampler2D t;varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.)*texture2D(t,gl_PointCoord).a;}'});
  this.o=new T.Points(g,this.m);this.o.frustumCulled=false;this.o.renderOrder=20;parent.add(this.o);this.n=n;this.q=[]}
 fire(curve,{c=0xFFF0B0,sp=.9,size=26,delay=0,done,tail=9}={}){this.q.push({curve,c:new T.Color(c),sp:sp/curve.getLength(),size,u:0,delay,done,tail})}
 step(dt,h){this.m.uniforms.k.value=h/14;let i=0;for(const q of this.q){if(q.delay>0){q.delay-=dt;continue}q.u+=q.sp*dt;const tl=.012+.02/Math.max(.5,q.curve.getLength());for(let j=0;j<q.tail&&i<this.n;j++){const u=q.u-j*tl;if(u<0||u>1)continue;const p=q.curve.getPointAt(u);this.P[i*3]=p.x;this.P[i*3+1]=p.y;this.P[i*3+2]=p.z;const f=1-j/q.tail;this.S[i]=q.size*(.3+.5*f);const w=j?.34*f:.95;this.C[i*3]=q.c.r*w;this.C[i*3+1]=q.c.g*w;this.C[i*3+2]=q.c.b*w;i++}
   if(q.u>=1&&!q.fin){q.fin=true;q.done&&q.done()}}
  this.q=this.q.filter(q=>q.u<1.25);for(let k=i;k<this.n;k++)this.S[k]=0;const a=this.o.geometry.attributes;a.position.needsUpdate=a.s.needsUpdate=a.cc.needsUpdate=true}}
/* нить нерва */
function nerve(parent,curve,color=0xFFE9A8,r=.012,op=.5){const m=new T.Mesh(new T.TubeGeometry(curve,60,r,7),new T.MeshBasicMaterial({color,transparent:true,opacity:op,depthWrite:false,depthTest:false}));m.renderOrder=15;m.material.__h=true;parent.add(m);return m}
function setGlow(m,v,d){m.userData.u.uGl.value=v;if(d!==undefined)m.userData.u.uDm.value=d}
window.BRAIN={need,build,mat,tissue,xray,shell,COL,FOLD,BS,mesh,ease,V,crv,Pulse,nerve,setGlow,MM,cache};
})();
