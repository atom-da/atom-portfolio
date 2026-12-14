import { glance, receipts, toolkit } from "@/content";

/**
 * The opening, drawn live in WebGL: about sixteen thousand points of light fly in from the dark and
 * settle into a turning 3D atom (an orange nucleus, three orbits, bright electrons racing round them;
 * it leans toward the pointer). Under the atom one short line fades through four facts, one at a time:
 * the years, the core stack, the clients and the 23-region build. Then every point leaves its orbit and
 * takes a place in the wordmark: the atom becomes "atom.ark", its dot in orange. Then the curtain lifts.
 * No pictures, nothing to download: one small script and a shader.
 * About 5.5 s, on every visit to the home page, skipped for reduced motion, and skippable (button, click,
 * Esc or Enter).
 *
 * Built to be reliable:
 * - The head script sets <html data-intro="wait"> before first paint, and always clears it after
 *   9 s, whatever else happens, so the page can never stay covered.
 * - The curtain and its timing are CSS; the canvas only paints inside it. Without WebGL the wordmark
 *   simply fades in as text (.no-gl), on the same timing.
 * - Raw WebGL, no library: it runs before React and the 3D bundle load, and the context is released
 *   the moment the curtain is gone.
 * The page's real text is in the HTML underneath the whole time, for search engines and speed scores.
 */
const head = `(function(){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var d=document.documentElement;d.setAttribute("data-intro","wait");setTimeout(function(){d.removeAttribute("data-intro");},9000);}catch(e){}})();`;

const VS = [
  "attribute vec3 aS;attribute vec3 aJ;attribute vec4 aP;attribute vec3 aT;",
  "uniform float uT,uIn,uMo,uAsp,uR,uDpr;uniform vec2 uM;",
  "varying float vHot;varying float vA;varying float vB;",
  "mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}",
  "void main(){",
  "float ring=aP.x,seed=aP.z,hot=aP.w;vec3 a;",
  // The atom: a small breathing nucleus, or a point travelling round one of three tilted orbits.
  "if(ring>2.5){a=aJ*0.11*uR*(1.0+0.08*sin(uT*3.0+seed*40.0));}",
  "else{float th=aP.y+uT*(0.5+seed*0.5)*(hot>0.5?2.4:1.0);a=vec3(cos(th),0.0,sin(th))*uR;a.yz=rot(0.36)*a.yz;a.xy=rot(ring*1.0472)*a.xy;a+=aJ*0.02*(hot>0.5?0.2:1.0);}",
  // It turns slowly and leans toward the pointer; the turn unwinds as the wordmark forms.
  "a.xz=rot(uT*0.4*(1.0-uMo)+uM.x*0.5)*a.xz;a.yz=rot(-0.28*(1.0-uMo)+uM.y*0.3)*a.yz;",
  "float e1=clamp(uIn*1.5-seed*0.5,0.0,1.0);e1=1.0-pow(1.0-e1,3.0);",
  "vec3 p=mix(aS,a,e1);",
  "float e2=clamp(uMo*1.6-seed*0.6,0.0,1.0);e2=e2*e2*(3.0-2.0*e2);",
  "p=mix(p,vec3(aT.xy,0.0),e2);p.z+=sin(e2*3.14159)*0.7*(seed-0.5);",
  "float s=3.2/(3.2-p.z);",
  "gl_Position=vec4(p.x*s/uAsp*0.8,p.y*s*0.8,0.0,1.0);",
  "float big=(hot>0.5?mix(3.6,1.0,e2):1.0)*(ring>2.5?mix(1.5,1.0,e2):1.0);",
  "gl_PointSize=mix(1.7,2.7,e2)*big*uDpr*s;",
  "vHot=max(max(hot,ring>2.5?1.0:0.0)*(1.0-e2),aT.z*e2);vA=e1;vB=e2;",
  "}",
].join("\n");

const FS = [
  "precision mediump float;varying float vHot;varying float vA;varying float vB;",
  "void main(){float d=length(gl_PointCoord-0.5);float al=smoothstep(0.5,0.08,d)*vA*mix(0.55,1.0,max(vHot,vB));",
  "vec3 col=mix(vec3(0.97,0.945,0.92),vec3(1.0,0.353,0.122),vHot);gl_FragColor=vec4(col*al,al);}",
].join("\n");

const run = `(function(){var d=document.documentElement,r=document.getElementById("intro");if(!r||!d.hasAttribute("data-intro"))return;
var done=0,t=0,raf=0,gl=null,c=r.querySelector("canvas");
function end(){if(done)return;done=1;d.removeAttribute("data-intro");cancelAnimationFrame(raf);if(gl){var x=gl.getExtension("WEBGL_lose_context");if(x)x.loseContext();}}
function play(){if(d.getAttribute("data-intro")!=="wait")return;d.setAttribute("data-intro","play");t=setTimeout(end,5700);}
function skip(){if(done||d.getAttribute("data-intro")==="skip")return;clearTimeout(t);d.setAttribute("data-intro","skip");setTimeout(end,950);}
play();
r.addEventListener("click",skip);
addEventListener("keydown",function k(e){if(e.key==="Escape"||e.key==="Enter"||e.key===" "){skip();removeEventListener("keydown",k);}});
try{gl=c.getContext("webgl",{antialias:false,alpha:true,premultipliedAlpha:true,powerPreference:"high-performance"});}catch(e){}
if(!gl){r.classList.add("no-gl");return;}
function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s;}
var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,${JSON.stringify(VS)}));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,${JSON.stringify(FS)}));gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){gl=null;r.classList.add("no-gl");return;}
gl.useProgram(pr);
var dpr=Math.min(devicePixelRatio||1,2),W=1,H=1,asp=1,R=0.85;
var N=innerWidth<700?8000:16000,TAU=6.2832;
var S=new Float32Array(N*3),J=new Float32Array(N*3),P=new Float32Array(N*4),T=new Float32Array(N*3);
function ball(o,i,k){var u=Math.random()*2-1,a=Math.random()*TAU,q=Math.sqrt(1-u*u),m=k*Math.cbrt(Math.random());o[i]=q*Math.cos(a)*m;o[i+1]=q*Math.sin(a)*m;o[i+2]=u*m;}
for(var i=0;i<N;i++){ball(J,i*3,1);ball(S,i*3,1);var m=2.6+Math.random()*3.2,l=Math.hypot(S[i*3],S[i*3+1],S[i*3+2])||1;S[i*3]*=m/l;S[i*3+1]*=m/l;S[i*3+2]=S[i*3+2]*m/l*0.6;
var ring=i<N*0.1?3:Math.floor(Math.random()*3);P[i*4]=ring;P[i*4+1]=Math.random()*TAU;P[i*4+2]=Math.random();P[i*4+3]=ring<3&&Math.random()<0.03?1:0;
T[i*3]=(Math.random()-0.5)*2;T[i*3+1]=(Math.random()-0.5)*0.4;T[i*3+2]=0;}
function buf(name,data,n,dyn){var b=gl.createBuffer(),loc=gl.getAttribLocation(pr,name);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,0,0);return b;}
buf("aS",S,3);buf("aJ",J,3);buf("aP",P,4);var tb=buf("aT",T,3,1);
var U={};["uT","uIn","uMo","uAsp","uR","uDpr","uM"].forEach(function(n){U[n]=gl.getUniformLocation(pr,n);});
function size(){W=c.clientWidth||innerWidth;H=c.clientHeight||innerHeight;c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);asp=W/H;R=Math.min(0.66,1.25*asp*0.78);gl.viewport(0,0,c.width,c.height);}
size();addEventListener("resize",function(){if(!done){size();sample();}});
// Where each point lands in the wordmark: the word is drawn once on a hidden 2D canvas in the page's
// own font, and the points are dealt out over its ink. Points that land on the dot are flagged orange.
function sample(){if(done||!gl)return;var mk=r.querySelector(".in-mark"),fam=getComputedStyle(mk).fontFamily||"sans-serif";
var cw=1500,ch=360,k=document.createElement("canvas");k.width=cw;k.height=ch;var x=k.getContext("2d",{willReadFrequently:true});if(!x)return;
x.font="600 240px "+fam;if("letterSpacing" in x)x.letterSpacing="-14px";x.textBaseline="alphabetic";x.fillStyle="#fff";
var w=x.measureText("atom.ark").width,x0=(cw-w)/2,d0=x0+x.measureText("atom").width-4,d1=x0+x.measureText("atom.").width+2;
x.fillText("atom.ark",x0,ch*0.68);
var px=x.getImageData(0,0,cw,ch).data,ink=[];for(var yy=0;yy<ch;yy+=2)for(var xx=0;xx<cw;xx+=2)if(px[(yy*cw+xx)*4+3]>128)ink.push(xx,yy);
if(ink.length<40)return;var tw=Math.min(2.5*asp*0.8,2.7),sc=tw/w,n=ink.length/2;
for(var i=0;i<N;i++){var j=Math.floor(Math.random()*n)*2,ix=ink[j]+Math.random()*2,iy=ink[j+1]+Math.random()*2;T[i*3]=(ix-cw/2)*sc;T[i*3+1]=-(iy-ch*0.55)*sc;T[i*3+2]=ix>d0&&ix<d1&&iy>ch*0.5?1:0;}
gl.bindBuffer(gl.ARRAY_BUFFER,tb);gl.bufferSubData(gl.ARRAY_BUFFER,0,T);}
sample();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(sample);
var mx=0,my=0,tx=0,ty=0;addEventListener("pointermove",function(e){if(e.pointerType==="mouse"){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;}},{passive:true});
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,0);
var t0=performance.now();
function cl(v){return v<0?0:v>1?1:v;}
function frame(now){if(done)return;var s=(now-t0)/1000;mx+=(tx-mx)*0.06;my+=(ty-my)*0.06;
gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(U.uT,s);var ui=cl(s/1.2),um=cl((s-3.0)/1.25);gl.uniform1f(U.uIn,ui);gl.uniform1f(U.uMo,um);gl.uniform1f(U.uAsp,asp);gl.uniform1f(U.uR,R);gl.uniform1f(U.uDpr,dpr*Math.max(1,Math.min(W,H)/700));gl.uniform2f(U.uM,mx,my);
gl.drawArrays(gl.POINTS,0,N);raf=requestAnimationFrame(frame);}
raf=requestAnimationFrame(frame);
})();`;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// The one line under the atom: four facts from content.ts (which follows the résumé), shown one at a time.
const says = [
  glance[0][1],
  toolkit[0][1].split(" · ").slice(0, 3).join(" · "),
  `${glance[3][1]} clients`,
  `${receipts.find((r) => r.id === "regions")?.display} regions, one codebase`,
];

const html = [
  `<div class="in-grid" aria-hidden="true"></div>`,
  `<div class="in-glow" aria-hidden="true"></div>`,
  `<canvas class="in-gl" aria-hidden="true"></canvas>`,
  `<div class="in-mark" aria-hidden="true">atom<span class="text-pop">.</span>ark</div>`,
  `<div class="in-say" aria-hidden="true">${says.map((t, i) => `<span style="--d:${700 + i * 620}ms">${esc(t)}</span>`).join("")}</div>`,
  `<div class="in-foot wrap" aria-hidden="true"><span class="in-role">Dhanamoorthi T · Senior Frontend Engineer</span><span class="in-count"></span></div>`,
  `<span class="intro-bar" aria-hidden="true"></span>`,
  `<button type="button" class="intro-skip">Skip intro</button>`,
].join("");

export function Intro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: head }} />
      <div id="intro" className="intro" dangerouslySetInnerHTML={{ __html: html }} />
      <script dangerouslySetInnerHTML={{ __html: run }} />
    </>
  );
}
