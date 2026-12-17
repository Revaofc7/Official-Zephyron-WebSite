// Orthographic chrome sculpture. Coordinates follow the three strokes of the
// Zephyron mark (239 x 205). The same studio lights illuminate the liquid.
(() => {
  const canvas = document.getElementById('metal');
  const gl = canvas.getContext('webgl', { alpha:false, antialias:false, depth:false, powerPreference:'low-power' });
  if (!gl) return;
  const program = gl.createProgram();
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return false;
    gl.attachShader(program, shader);
    return true;
  }
  if (!compile(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}') ||
      !compile(gl.FRAGMENT_SHADER, `
  precision highp float;
  uniform vec2 size, cursor;
  uniform float t;
  const vec3 silver = vec3(.91,.952,1.);
  const vec3 ice = vec3(.42,.91,1.);
  float sat(float a){return clamp(a,0.,1.);}
  float sq(float x){return x*x;}
  float bell(float v){return 1./(1.+v*v);}
  float smax(float a,float b,float k){
    return max(a,b)+.25*k*sq(max(0.,1.-abs(a-b)/k));
  }
  // Rounded rhombus and two swept, bevelled bars.
  float mark(vec2 p) {
    float h = dot(p,vec2(.65,.76));
    float l = dot(p,vec2(.76,-.65));
    float d = sqrt(h*h+.15) + .107*sqrt(l*l+122.)-16.7;
    vec2 b = p.y<0. ? -p:p;
    float bar = smax(abs(b.y-40.)-15.,smax(28.-dot(b,vec2(.655,.756)),dot(b,vec2(.694,.72))-85.,7.),8.);
    return min(d,bar);
  }
  vec3 studio(vec3 r,vec2 p){
    float a = r.x+.11*sin(t*.3)+.2*cursor.x;
    float b = r.y+.1*sin(a*4.+t*.42)+.062*sin(p.x*.024+t*.4)+cursor.y*.16;
    float h = b+.29*a+.09*sin(7.*a+2.*r.z);
    float sky = .04+.68*(1.-smoothstep(-.88,-.06,h));
    sky+= .47*bell((h+.4)*6.)+.35*bell((h+.18)*42.);
    sky*= .13+.87*smoothstep(.03,.065,abs(h+.62+.07*a));
    float bottom = .08+.71*smoothstep(.09,.8,h);
    bottom+=.54*bell((h-.58)*7.)-.25*bell((h-.34)*12.);
    bottom*= .12+.88*smoothstep(.018,.035,abs(h-.82+.12*a));
    vec3 col = silver*mix(sky,bottom,smoothstep(.0,.08,h));
    col *= .15+.85*smoothstep(-.16,-.095,-h+.44+.09*sin(a*4.))+.55*smoothstep(.8,1.,h);
    col += vec3(.8,.88,1.)*.64*bell((h-.11)*45.);
    col += ice*(.51*bell((h-.51)*21.)+.15*bell((h-.43)*8.))*(.5+.5*sin(p.x*.012));
    col *= .11+.89*smoothstep(.02,.08,abs(r.z+.36+.14*a));
    col += vec3(1.)*(1.55*bell((r.x-.72+.32*r.y)*26.)+.9*bell((r.x+.87-.2*r.y)*14.));
    col += ice*.84*bell((r.z+.52-.35*r.y)*24.);
    return col;
  }
  vec3 polished(vec3 n,vec2 p){
    vec3 r=reflect(vec3(0.,0.,-1.),n);
    vec3 c=studio(r,p);
    return mix(c,vec3(.98),.88*pow(1.-n.z,4.));
  }
  vec3 sculpture(vec2 p,vec3 bg,float aa) {
    p-=cursor*vec2(5.,4.)+vec2(sin(t*.45)*1.3,cos(t*.73)*2.8);
    p.x+=p.y*(.03*cursor.x+.022*sin(t*.55));
    float d=mark(p);
    if(d>aa) return bg;
    vec2 grad=vec2(mark(p+vec2(.16,0.))-d,mark(p+vec2(0.,.16))-d)/.16;
    float depth=max(0.,-d);
    float k=exp(-depth*.155)*.79+.21*sat(1.-depth*.065);
    vec2 dir=grad*k;
    dir+=.075*vec2(sin(.055*p.y+t*.6+.02*p.x)+.52*cos(.095*p.x+.041*p.y),sin(.066*p.x+.051*p.y+t*.47));
    dir+=vec2(.015*sin(p.x*.13+p.y*.23+t),.07*cos(.038*p.x+t*.7));
    vec3 n=normalize(vec3(dir,sqrt(max(.002,1.-k*k))));
    vec3 c=polished(n,p*2.);
    c*=.93+.26*sin(.073*p.x+.02*p.y+sin(t*.72)*1.8);
    c+=ice*.21*bell((depth-3.5)*1.1)*sat(.55+grad.y);
    c+=.38*bell((depth-.53)*6.);
    return mix(bg,c,1.-smoothstep(-aa,aa,d));
  }
  // A rippled surface with overlapping crests.
  float crest(float x){
    return 748.+42.*sin(.006*x+1.+t*.21)-90.*smoothstep(740.,1210.,x)
      -260.*smoothstep(1290.,1770.,x)+17.*sin(.013*x+t*.31)+12.*cos(.018*x+t*.23);
  }
  float ripples(vec2 p){
    float x=p.x,y=p.y*1.35+.24*p.x+48.*sin(.006*p.x+t*.3);
    float a=sin(.009*x+.013*y+t*.31)+.75*cos(.012*x-.018*y-t*.28);
    float b=sin(.024*y+.004*x+a+t*.24);
    return .66*a+.5*b+.2*sin(.041*y+.01*x+1.6*a+t*.34)+.031*sin(.095*y-.008*x+3.*b+t*.2);
  }
  vec3 sea(vec2 p,vec3 bg,float aa){
    float y=p.y-crest(p.x);
    if(y< -aa) return bg;
    float slope=(crest(p.x+.5)-crest(p.x-.5));
    float f=ripples(p);
    vec2 g=vec2(ripples(p+vec2(.55,0.)),ripples(p+vec2(0.,.55)))-f;
    vec3 n=normalize(vec3(g*21.+vec2(slope,-1.)*exp(-max(0.,y)*.024),.08+smoothstep(0.,120.,y)*.42));
    vec3 r=reflect(vec3(0.,0.,-1.),n);
    float h=r.y+.14*r.x+.08*sin(r.z*4.)+.19*f;
    float lum=.03+.41*bell((h+.42)*4.)+.52*bell((h+.52)*26.)+.34*bell((h-.25)*9.)+.36*bell((h-.32)*40.);
    lum*=.24+.76*smoothstep(.02,.07,abs(h+.3));
    vec3 col=silver*(lum+.43*bell((h+.68)*80.))+.36*ice*bell((h-.13)*28.);
    col*=.34+1.12*sq(sin(.006*p.x+.2*f+.6*r.z+t*.17));
    col+=.7*silver*bell(y*.62)+ice*.17*bell((h-.28)*11.);
    col*=.23+.77*smoothstep(0.,920.,p.x);
    return mix(bg,col,smoothstep(-aa,aa,y));
  }
  void drop(inout vec3 bg,vec2 p,vec2 loc,float radius,float aa) {
    vec2 q=p-loc;
    q-=vec2(6.*sin(t*.42+radius),12.*cos(t*.57+loc.x))*min(1.6,22./radius)+cursor*radius;
    if(max(abs(q.x),abs(q.y))>radius*1.6+aa) return;
    vec2 uv=q/radius;
    uv.y*=1.+.14*sin(loc.x);
    uv.x+=uv.y*.19*sin(loc.y)+.046*sin(uv.y*3.+t);
    float d=length(uv);
    vec3 n=normalize(vec3(uv,sqrt(max(0.,1.-d*d))));
    vec3 c=polished(n,loc);
    bg=mix(bg,c,1.-smoothstep(-aa,aa,(d-1.)*radius));
  }
  vec3 flare(vec2 v,float phase){
    float bright=pow(.5+.5*cos(t*1.5+phase),6.);
    v=mat2(.97,.24,-.24,.97)*v;
    return silver*(.17*bell(length(v)*.043)+bright*(.88*bell(length(v*vec2(.044,.75)))+.96*bell(length(v*vec2(.85,.057)))));
  }
  void main(){
    vec2 v=gl_FragCoord.xy/size;
    vec2 p=vec2(v.x,1.-v.y)*vec2(1600.,800.);
    float aa=.83*1600./size.x;
    vec2 z=p-vec2(1140.,362.);
    float glow=exp(-dot(z,z)*.000009);
    vec3 bg=vec3(.016,.021,.029)+vec3(.062,.095,.134)*glow;
    bg+=.05*ice*bell((length(z)-240.)*.008)*smoothstep(320.,680.,p.y);
    bg=sea(p,bg,aa);
    bg=sculpture(z/2.63,bg,aa/2.63);
    drop(bg,p,vec2(843.,259.),20.,aa);
    drop(bg,p,vec2(878.,214.),6.,aa);
    drop(bg,p,vec2(1230.,114.),11.,aa);
    drop(bg,p,vec2(1430.,326.),36.,aa);
    drop(bg,p,vec2(1516.,262.),9.,aa);
    drop(bg,p,vec2(953.,437.),7.,aa);
    drop(bg,p,vec2(763.,532.),12.,aa);
    drop(bg,p,vec2(1118.,572.),22.,aa);
    drop(bg,p,vec2(1164.,554.),5.,aa);
    drop(bg,p,vec2(1390.,381.),5.,aa);
    vec2 q=z-2.63*(cursor*vec2(5.,4.)+vec2(sin(t*.45)*1.3,cos(t*.73)*2.8));
    q.x+=q.y*(.03*cursor.x+.022*sin(t*.55));
    bg+=flare(q-vec2(-115.,-144.),.2)+flare(q-vec2(180.,144.),3.14)+flare(q-vec2(168.,-120.),4.2);
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    gl_FragColor=vec4(bg+(noise-.5)*.009,1.);
  }`)) return;
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'p');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const uniform=name=>gl.getUniformLocation(program,name);
  const size=uniform('size'), time=uniform('t'), cursor=uniform('cursor');
  let frame=0, previous=0, elapsed=0, visible=true, paused=true;
  let x=0, y=0, targetX=0, targetY=0, resolution=1;
  function fit() {
    const width=Math.min(2880,Math.round(canvas.clientWidth*Math.max(1.85,devicePixelRatio)*resolution));
    if (!width || canvas.width===width) return;
    canvas.width=width;
    canvas.height=Math.round(width/2);
    gl.viewport(0,0,width,canvas.height);
    gl.uniform2f(size,width,canvas.height);
  }
  function draw(){
    gl.uniform1f(time,elapsed);
    gl.uniform2f(cursor,x,y);
    gl.drawArrays(gl.TRIANGLES,0,3);
    canvas.classList.add('ready');
  }
  let slowFrames=0;
  function animate(now){
    frame=requestAnimationFrame(animate);
    const dt=now-previous;
    if (dt<1000/32) return;
    if (previous && dt>55 && ++slowFrames>15 && resolution>.56) {
      resolution*=.8;
      slowFrames=0;
      fit();
    } else if (dt<45) slowFrames=0;
    previous=now;
    elapsed+=Math.min(dt,65)*.001;
    x+=(targetX-x)*.065;
    y+=(targetY-y)*.065;
    draw();
  }
  function sync(){
    cancelAnimationFrame(frame);
    previous=0;
    if (visible && !paused && !document.hidden && !gl.isContextLost()) frame=requestAnimationFrame(animate);
  }
  fit();
  draw();
  document.addEventListener('zephyron-motion',event=>{paused=event.detail.paused; sync()});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('resize',()=>{fit();draw()});
  canvas.addEventListener('webglcontextlost',()=>{canvas.classList.remove('ready');sync()});
  document.querySelector('.hero').addEventListener('pointermove',event=>{
    if(event.pointerType==='touch')return;
    const rect=canvas.getBoundingClientRect();
    targetX=((event.clientX-rect.left)/rect.width-.5)*2;
    targetY=((event.clientY-rect.top)/rect.height-.5)*2;
  });
  document.querySelector('.hero').addEventListener('pointerleave',()=>{targetX=targetY=0});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  }
  sync();
})();
