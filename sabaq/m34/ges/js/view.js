/* Экран: готовые кадры станции, помехи, панорама. Кадр – одна картинка и один лёгкий шейдер. */
(function () {
  const V = window.VIEW = {}, I = V.I = {}, P = {}; // P – кадры: файл, текстура, размер
  const J = ['bars', 'arkhar', 'burkit', 'saiga'], six = [0, 1, 2, 3, 4, 5, 6];
  const OFF = ['o00', 'o01', 'o10', 'o11', ...['o00L', 'o01L', 'o00R', 'o10R', 'o00V', 'o01V', 'o10V', 'o11V'].flatMap(k => [k + 0, k + 1]), 'od0', 'od1'];
  const CAM = ['c1_000', 'c1_001', 'c1_010', 'c1_011', 'c1_100', 'c1_101', 'c1_110', 'c1_111', 'c2_0', 'c2_a', 'c2_b', 'c2_u', 'c3_0', 'c3_1', 'c3_2', 'c4_0', 'c4_1', 'c4_2', 'c5_0', 'c5_1', 'c6_0', 'c6_1', 'c6_2', 'c6_3'];
  const ALL = ['title0', 'title1', 'title2', 'fan', ...OFF, ...CAM, ...J.flatMap(k => six.map(i => `j_${k}${i}`))];
  const img = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(u)); i.src = u; });
  V.load = async f => {
    let n = 0; const all = ALL.length + 6, tick = () => f(++n / all), q = ALL.slice(); const one = async k => { for (let a = 0; ; a++) try { const r = await fetch(`ges/img/${k}.webp`); if (!r.ok) throw Error(k); P[k] = { b: await r.blob() }; return tick(); } catch (e) { if (a > 1) throw e; } };
    await Promise.all([...Array(6)].map(async () => { while (q.length) await one(q.shift()); }).concat(['m1', 'm2', 'm3', 'm4', 'm1s', 'cart'].map(k => img(`ges/img/${k}.webp`).then(i => { I[k] = i; tick(); }))));
    await need('title0'); await need('fan'); V.warm(['title1', 'o00', 'o10', 'o01', 'o11', 'o00L0', 'o00R0', 'o00V0']);
  };
  let gl, pr, U = {}, cur = null, A = null, B = null, wipe = 1, side = 0, clock = 0, busy = Promise.resolve();
  /* кадр распаковывается в фоне заранее, на видеокарту попадает один раз; редкие кадры вытесняются */
  const LIM = matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory || 8) <= 4 ? 26e6 : 60e6; let used = 0;
  function need(k) { const p = P[k]; if (!p) return Promise.resolve(); p.at = ++clock; if (p.t || p.w) return p.w || Promise.resolve(); return p.w = (busy = busy.then(async () => {
    const s = window.createImageBitmap ? await createImageBitmap(p.b) : await img(URL.createObjectURL(p.b)); p.w = 0; p.W = s.width; p.H = s.height;
    for (const o of Object.values(P).filter(o => o.t && o !== A && o !== B && o !== P.fan).sort((a, b) => a.at - b.at)) { if (used + p.W * p.H < LIM) break; gl.deleteTexture(o.t); o.t = null; used -= o.W * o.H; }
    p.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.t); for (const [a, q] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, q); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s); used += p.W * p.H; s.close && s.close(); bound[0] = null; await new Promise(r => setTimeout(r));
  }).catch(e => { p.w = 0; console.warn(e); })); }
  V.need = need; V.warm = l => l.forEach(k => { need(k); }); V.stat = () => ({ used, tex: Object.values(P).filter(p => p.t).length, wait: Object.values(P).filter(p => p.w).length });
  const FS = `precision highp float; varying vec2 v; uniform sampler2D t,t2,tf; uniform float T,ia,sa,pan,warp,lum,gr,st,scan,ca,shake,zoom,wipe,side,fan,row; uniform vec3 tint; uniform vec4 fr;
  float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  vec3 S(vec2 u){ if(wipe<1. && (side<0.?u.x<.24:u.x>.76)) return u.y<mix(.12,1.02,wipe)?texture2D(t2,u).rgb:texture2D(t,u).rgb; return texture2D(t,u).rgb; }
  void main(){ vec2 p=v*2.-1.; float w=min(1.,sa/ia), hh=min(1.,ia/sa);
    float c=p.x*p.x; vec2 q=vec2(p.x*(1.-warp*.10*(1.-c)), p.y*(1.-warp*.05*(1.-c)));
    q/=zoom; q.x+=shake*(h(vec2(floor(T*30.),1.))-.5); q.y+=shake*(h(vec2(floor(T*30.),2.))-.5);
    if(st>.05){ float l=floor(v.y*26.); q.x+=st*step(.93,h(vec2(l,floor(T*14.))))*.06*(h(vec2(l,3.))-.5); }
    vec2 u=vec2(.5+(q.x*.5)*w+(pan-.5)*(1.-w), .5+q.y*.5*hh);
    vec2 e=vec2(ca*p.x*.0022,0.); vec3 k; if(abs(ca*p.x)>.3) k=vec3(S(u+e).r,S(u).g,S(u-e).b); else k=S(u);
    if(fan>=0.){ vec2 f=(u-fr.xy)/fr.zw, d=f-.5; float m=smoothstep(.5,.44,length(d)); if(m>0.) k=mix(k,texture2D(tf,(vec2(fan,row)+clamp(f,.01,.99))/vec2(8.,4.)).rgb,m); }
    k*=lum; float g=dot(k,vec3(.3,.59,.11)); k=mix(k,vec3(g)*tint,scan*.55); k=mix(k,k*tint,scan*.4);
    float n=h(floor(gl_FragCoord.xy/1.5)+fract(T*7.13)*91.7); k+=(n-.5)*gr*(.55+.45*(1.-g)); k=mix(k,vec3(n*n*.85),st*.72);
    k*=1.-scan*.16*(.5+.5*sin(gl_FragCoord.y*1.9)); float b=fract(v.y+T*.13); k+=scan*.035*smoothstep(.0,.06,b)*smoothstep(.16,.06,b);
    vec2 z=p*vec2(.72,.80); float r=dot(z,z); k*=1.-.42*r*sqrt(r); if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) k*=0.; gl_FragColor=vec4(k,1.); }`;
  V.S = { pan: .5, tp: .5, warp: 1, lum: 1, gr: .10, st: 0, scan: 0, ca: 1, shake: 0, zoom: 1, tint: [.82, 1, .88] };
  const FL = ['pan', 'warp', 'lum', 'gr', 'st', 'scan', 'ca', 'shake', 'zoom'], bound = [];
  V.init = c => { gl = c.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) throw Error('webgl'); const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; }; pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main(){ v=a*.5+.5; v.y=1.-v.y; gl_Position=vec4(a,0.,1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    for (const n of ['T', 'ia', 'sa', 'tint', 't', 't2', 'tf', 'wipe', 'side', 'fan', 'row', 'fr', ...FL]) U[n] = gl.getUniformLocation(pr, n); gl.uniform1i(U.t, 0); gl.uniform1i(U.t2, 1); gl.uniform1i(U.tf, 2); gl.uniform4f(U.fr, 798 / 2080, 434 / 860, 208 / 2080, 208 / 860); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); V.cv = c; V.size(); };
  V.size = () => { const c = V.cv, r = c.getBoundingClientRect(), d = Math.min(Math.min(devicePixelRatio || 1, 1.5), 1600 / Math.max(r.width, r.height, 1)) * (V.q || 1); c.width = Math.max(2, r.width * d); c.height = Math.max(2, r.height * d); gl.viewport(0, 0, c.width, c.height); };
  /* пока новый кадр распаковывается, на экране остаётся прежний */
  let fan = -1, row = 0; const show = k => { const p = P[k]; if (p && p.t) { p.at = ++clock; A = p; cur = k; return true; } need(k); return false; };
  V.image = k => { wipe = 1; fan = -1; show(k); }; V.again = () => { }; V.cur = () => cur;
  V.office = s => {
    if (s.dark) { wipe = 1; fan = -1; show(s.eyes ? 'od1' : 'od0'); return; }
    const mL = s.L.d > 0 && s.L.d < 1, mR = !mL && s.R.d > 0 && s.R.d < 1, name = (l, r) => { const q = s.L.l && !l ? 'L' : s.R.l && !r ? 'R' : s.V.l ? 'V' : ''; return [`o${l}${r}${q}${q ? (s[q].b ? 1 : 0) : ''}`, q]; };
    const l = mL ? 0 : Math.round(s.L.d), r = mR ? 0 : Math.round(s.R.d), [k, q] = name(l, r); if (!show(k)) { if (!cur || cur[0] !== 'o' || cur[1] === 'd') show('o00'); } fan = s.fan; row = { '': 0, L: 1, R: 2, V: 3 }[q];
    if (mL || mR) { const [k2] = name(mL ? 1 : l, mR ? 1 : r), p = P[k2]; if (p.t) { B = p; p.at = ++clock; wipe = mL ? s.L.d : s.R.d; side = mL ? -1 : 1; } else { need(k2); wipe = 1; } } else wipe = 1;
  };
  V.cam = (n, st) => { wipe = 1; fan = -1; show(`c${n}_${st}`); };
  const bind = (u, t) => { if (bound[u] === t) return; bound[u] = t; gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
  V.draw = T => { if (!A) return; const s = V.S, c = V.cv; bind(0, A.t); if (wipe < 1) bind(1, B.t); if (P.fan.t) bind(2, P.fan.t); for (const n of FL) gl.uniform1f(U[n], s[n]); gl.uniform1f(U.wipe, wipe); gl.uniform1f(U.side, side); gl.uniform1f(U.fan, P.fan.t ? fan : -1); gl.uniform1f(U.row, row); gl.uniform1f(U.T, T % 100); gl.uniform1f(U.ia, A.W / A.H); gl.uniform1f(U.sa, c.width / c.height); gl.uniform3f(U.tint, ...s.tint); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  V.span = () => A ? Math.min(1, V.cv.width / V.cv.height / (A.W / A.H)) : 1;
})();
