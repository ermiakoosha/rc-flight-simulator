// The lens: glow, light shafts, haze, focus and colour. world.js draws the scene, this develops the picture.
window.LOOK = (gl, cam, touch) => {
  if (!gl.capabilities.isWebGL2) return null; // old browsers get the plain picture
  const T = THREE, half = !!gl.extensions.get('EXT_color_buffer_float') && !touch, type = half ? T.HalfFloatType : T.UnsignedByteType, opt = { type, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false };
  const main = new T.WebGLMultisampleRenderTarget(4, 4, { ...opt, depthBuffer: true, encoding: T.sRGBEncoding, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType) }); main.samples = 4;
  const N = touch ? 4 : 6, down = [], up = []; for (let i = 0; i < N; i++) { down.push(new T.WebGLRenderTarget(4, 4, opt)); up.push(new T.WebGLRenderTarget(4, 4, opt)); }
  const dof = new T.WebGLRenderTarget(4, 4, opt), rays = new T.WebGLRenderTarget(4, 4, opt);
  const sc = new T.Scene(), oc = new T.Camera(), tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const quad = new T.Mesh(tri, null); quad.frustumCulled = false; sc.add(quad);
  const pass = (uniforms, frag) => new T.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;\n' + frag });
  const run = (m, to) => { quad.material = m; gl.setRenderTarget(to); gl.render(sc, oc); };
  const v = x => ({ value: x }), px = () => new T.Vector2(), DEPTH = 'uniform sampler2D z;uniform vec2 nf;float dist(vec2 p){float d=texture2D(z,p).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}\n', nf = v(new T.Vector2(cam.near, cam.far));

  const bright = pass({ t: v(main.texture), px: v(px()), cut: v(.8) }, `uniform sampler2D t;uniform vec2 px;uniform float cut;
vec3 s(vec2 o){vec3 c=min(texture2D(t,u+o*px).rgb,vec3(4.));float l=max(c.r,max(c.g,c.b));float k=clamp(l-cut+.15,0.,.3);k=max(k*k/.6,l-cut)/max(l,.001);return c*k/(1.+l*.25);}
void main(){gl_FragColor=vec4((s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.25,1.);}`);
  const shrink = pass({ t: v(null), px: v(px()) }, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+vec2(px.x,-px.y)).rgb+texture2D(t,u+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(c/8.,1.);}');
  const grow = pass({ t: v(null), base: v(null), px: v(px()), w: v(1) }, 'uniform sampler2D t,base;uniform vec2 px;uniform float w;vec3 s(float x,float y){return texture2D(t,u+px*vec2(x,y)).rgb;}void main(){vec3 c=s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.)+2.*(s(-1.,1.)+s(1.,1.)+s(1.,-1.)+s(-1.,-1.));gl_FragColor=vec4(texture2D(base,u).rgb+c/12.*w,1.);}');
  // light shafts: only open sky feeds them, so roofs, planes and letters cut the beams
  const shaft = pass({ t: v(main.texture), z: v(main.depthTexture), sun: v(px()), asp: v(1) }, `uniform sampler2D t,z;uniform vec2 sun;uniform float asp;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 d=(sun-u)/44.;vec2 p=u+d*h(gl_FragCoord.xy);float w=1.;vec3 c=vec3(0.);for(int i=0;i<40;i++){vec2 q=clamp(p,.002,.998);float sky=step(.99999,texture2D(z,q).r);vec2 r=(q-sun)*vec2(asp,1.);vec3 s=max(min(texture2D(t,q).rgb,vec3(1.7))-.72,0.);c+=s*sky*w*exp(-dot(r,r)*9.);w*=.962;p+=d;}gl_FragColor=vec4(c/22.,1.);}`);
  // focus: a round lens blur that never drags the sharp plane into the background
  const blur = pass({ t: v(main.texture), z: v(main.depthTexture), nf, px: v(px()), focus: v(5), amt: v(0) }, DEPTH + `uniform sampler2D t;uniform vec2 px;uniform float focus,amt;
float coc(float d){return clamp((abs(d-focus)-focus*.22)/max(d,.01),0.,1.)*amt;}
void main(){float d0=dist(u),r0=coc(d0);vec3 c=texture2D(t,u).rgb;float n=1.;for(int i=1;i<34;i++){float f=float(i),a=f*2.39996,r=sqrt(f/34.);vec2 p=u+vec2(cos(a),sin(a))*r*max(r0,.0)*px;float d=dist(p),k=coc(d);float w=d>d0-.4?1.:smoothstep(0.,r*r0+.001,k);w*=step(.0005,k+step(r0,.0005));vec3 s=min(texture2D(t,p).rgb,vec3(3.));w*=1.+max(0.,dot(s,vec3(.33))-.7)*2.5;c+=s*w;n+=w;}gl_FragColor=vec4(c/n,r0);}`);
  // soft shade in corners and under things, from the depth picture alone (High only)
  const aoT = new T.WebGLRenderTarget(4, 4, { ...opt, type: T.UnsignedByteType }), shade = pass({ z: v(main.depthTexture), nf, inv: v(cam.projectionMatrixInverse), pr: v(cam.projectionMatrix), px: v(px()) }, DEPTH + `uniform mat4 inv,pr;uniform vec2 px;
vec3 at(vec2 p){vec4 q=inv*vec4(p*2.-1.,texture2D(z,p).r*2.-1.,1.);return q.xyz/q.w;}
void main(){float raw=texture2D(z,u).r;if(raw>.99999){gl_FragColor=vec4(1.);return;}vec3 p=at(u),a=at(u+vec2(px.x,0.))-p,a2=p-at(u-vec2(px.x,0.)),b=at(u+vec2(0.,px.y))-p,b2=p-at(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(a2.z)?a:a2,abs(b.z)<abs(b2.z)?b:b2));
float D=-p.z,R=.22+D*.035,o=0.;vec2 sc=vec2(pr[0][0],pr[1][1])*.5*R/D;vec2 g4=mod(floor(gl_FragCoord.xy),4.);float t=6.2832*fract((g4.x*5.+g4.y*7.+g4.x*g4.y*3.)/16.+(g4.x+g4.y*4.)/16.);
for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,g=t+float(i)*2.39996;vec3 d=at(u+vec2(cos(g),sin(g))*sc*f)-p;float l=length(d);o+=max(0.,dot(d/max(l,.0001),n)-.1-D*.0006)*smoothstep(R*2.,R*.4,l);}
gl_FragColor=vec4(vec3(mix(clamp(1.-o/12.*1.9,0.,1.),1.,smoothstep(160.,420.,D))),1.);}`);
  const C = { ao: v(aoT.texture), aoK: v(0), aoP: v(px()), t: v(main.texture), z: v(main.depthTexture), b: v(up[0].texture), r: v(rays.texture), f: v(dof.texture), nf, useDof: v(0), bloom: v(.5), ray: v(0), rayC: v(new T.Color()), hazeC: v(new T.Color()), sunC: v(new T.Color()), haze: v(0), sunD: v(new T.Vector3()), inv: v(cam.projectionMatrixInverse), wm: v(cam.matrixWorld), night: v(0), time: v(0), asp: v(1), vig: v(1), focus: v(5), amt: v(0) };
  const final = pass(C, DEPTH + `uniform sampler2D t,b,r,f,ao;uniform float aoK;uniform vec2 aoP;uniform float useDof,bloom,ray,haze,night,time,asp,vig,focus,amt;uniform vec3 rayC,hazeC,sunC,sunD;uniform mat4 inv,wm;
float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
void main(){vec3 c=texture2D(t,u).rgb;float raw=texture2D(z,u).r,D=dist(u);
if(aoK>0.&&raw<.99999){float k=texture2D(ao,u+aoP*vec2(-1.,-1.)).r+texture2D(ao,u+aoP*vec2(1.,-1.)).r+texture2D(ao,u+aoP*vec2(-1.,1.)).r+texture2D(ao,u+aoP*vec2(1.,1.)).r;c*=mix(1.,k*.25,aoK);}
if(useDof>.5){float k=clamp((abs(D-focus)-focus*.22)/max(D,.01),0.,1.)*amt;c=mix(c,texture2D(f,u).rgb,smoothstep(.02,.22,k));}
vec4 vp=inv*vec4(u*2.-1.,1.,1.);vec3 dir=normalize(mat3(wm)*(vp.xyz/vp.w));float s=max(dot(dir,sunD),0.);
if(raw<.99999){float a=haze*(1.-exp(-D*.0026))*exp(-max(dir.y,0.)*3.);c=mix(c,mix(hazeC,sunC,pow(s,6.)*.45*(1.-night)),a);}
c+=texture2D(b,u).rgb*bloom;c+=texture2D(r,u).rgb*rayC*ray;
float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.09);
c+=mix(vec3(-.012,.0,.022),vec3(.022,.008,-.02),smoothstep(.08,.7,l))*(1.-night*.6);
c=c/(1.+max(c-.82,0.)*.62);float top=max(c.r,max(c.g,c.b));vec3 warm=sunC/max(sunC.r,max(sunC.g,sunC.b));c*=mix(vec3(1.),mix(vec3(1.),warm,.24),smoothstep(.8,1.1,top)*pow(s,12.)*(1.-night));c=mix(c,c*c*(3.-2.*c),.2);
vec2 q=(u-.5)*vec2(mix(1.,asp,.35),1.);c*=1.-vig*smoothstep(.12,.72,dot(q,q)*1.35)*.17;
c+=(h(u+fract(time))-.5)*.014;gl_FragColor=vec4(c,1.);}`);

  let W = 0, H = 0, detail = 2, n = N; const sp = new T.Vector3();
  return { main,
    size(w, h, ratio, d = 2) { detail = d; n = d === 2 ? N : N - 1; /* 2: everything. 1: glow and light shafts at half the size. 0: no light shafts */ W = Math.max(8, Math.round(w * ratio)); H = Math.max(8, Math.round(h * ratio)); main.setSize(W, H); let a = d === 2 ? W : W >> 1, b = d === 2 ? H : H >> 1; for (let i = 0; i < N; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); down[i].setSize(a, b); up[i].setSize(a, b); } dof.setSize(W >> 1, H >> 1); aoT.setSize(W >> 1, H >> 1); C.aoP.value.set(2 / W, 2 / H); shade.uniforms.px.value.set(2 / W, 2 / H); rays.setSize(W >> (d === 2 ? 2 : 3), H >> (d === 2 ? 2 : 3)); C.asp.value = shaft.uniforms.asp.value = W / H; },
    // o: { sunDir, sunColor, fog, night, time, focus, blur (0..1), light (extras on/off) }
    draw(scene, o) {
      gl.setRenderTarget(main); gl.clear(); gl.render(scene, cam); const auto = gl.autoClear; gl.autoClear = false;
      bright.uniforms.px.value.set((detail === 2 ? 1 : 1.6) / W, (detail === 2 ? 1 : 1.6) / H); bright.uniforms.cut.value = 1.0 - .28 * o.night; run(bright, down[0]);
      for (let i = 1; i < n; i++) { shrink.uniforms.t.value = down[i - 1].texture; shrink.uniforms.px.value.set(1 / down[i - 1].width, 1 / down[i - 1].height); run(shrink, down[i]); }
      let src = down[n - 1]; for (let i = n - 2; i >= 0; i--) { grow.uniforms.t.value = src.texture; grow.uniforms.base.value = down[i].texture; grow.uniforms.px.value.set(1 / src.width, 1 / src.height); grow.uniforms.w.value = .92; run(grow, up[i]); src = up[i]; }
      sp.copy(o.sunDir).multiplyScalar(1000).add(cam.position).project(cam); const ahead = sp.z < 1, off = Math.max(Math.abs(sp.x), Math.abs(sp.y)), ray = ahead && detail ? Math.max(0, 1 - Math.max(0, off - .85) / .7) * (1 - o.night) : 0;
      if (ray > .01) { shaft.uniforms.sun.value.set(sp.x * .5 + .5, sp.y * .5 + .5); run(shaft, rays); }
      const f = o.light && o.blur > .01; if (f) { blur.uniforms.focus.value = C.focus.value = o.focus; blur.uniforms.amt.value = C.amt.value = o.blur; const r = H * .011; blur.uniforms.px.value.set(r / W, r / H); run(blur, dof); }
      if (o.ao) run(shade, aoT); C.aoK.value = o.ao ? 1 : 0;
      C.useDof.value = f ? 1 : 0; C.ray.value = ray * .5; C.rayC.value.copy(o.sunColor); C.sunC.value.copy(o.sunColor); C.hazeC.value.copy(o.fog); C.sunD.value.copy(o.sunDir); C.night.value = o.night; C.time.value = o.time; C.haze.value = .34 - .06 * o.night; C.bloom.value = .2 + .36 * o.night;
      run(final, null); gl.autoClear = auto;
    }
  };
};
