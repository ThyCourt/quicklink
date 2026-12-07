const $ = (s) => document.querySelector(s);
const form = $("#shorten-form"), input = $("#url-input"), button = $("#shorten-btn");
const result = $("#result"), errorEl = $("#error"), shortUrlEl = $("#short-url");
const copyBtn = $("#copy-btn"), copyStatus = $("#copy-status");
const STORAGE_KEY = "quicklink-history-v2";
const cache = new Map();

function normalized(value) {
  let u;
  try { u = new URL(value); } catch { throw new Error("Please enter a valid, complete URL beginning with https:// or http://."); }
  if (!["http:", "https:"].includes(u.protocol)) throw new Error("Only HTTP and HTTPS URLs are supported.");
  return u.href;
}
function historyItems() {
  try {
    const v = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(v) ? v.filter(x => x && typeof x.short === "string" && typeof x.long === "string").slice(0, 15) : [];
  } catch { return []; }
}
function saveHistory(items) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 15))); } catch {} }

async function shorten(url) {
  if (cache.has(url)) return cache.get(url);
  const response = await fetch("https://is.gd/create.php?format=json&url=" + encodeURIComponent(url));
  if (!response.ok) throw new Error("The shortening service returned an error. Please try again.");
  const data = await response.json();
  if (data.errorcode) {
    const messages = {1:"The URL is invalid.",2:"That short URL is already taken.",3:"The service is receiving too many requests. Wait a moment and retry.",4:"The service could not process this URL."};
    throw new Error(messages[data.errorcode] || data.errormessage || "The shortening service returned an error.");
  }
  if (!data.shorturl || !/^https:\/\/is\.gd\//i.test(data.shorturl)) throw new Error("The shortening service returned an unexpected response.");
  cache.set(url, data.shorturl);
  return data.shorturl;
}
function showError(message) { errorEl.textContent = message; errorEl.hidden = false; }

function renderHistory() {
  const items = historyItems(), list = $("#history-list"), clear = $("#clear-history");
  clear.hidden = items.length === 0;
  list.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("div"); empty.className = "empty-state";
    empty.textContent = "No links yet. Your shortened URLs will appear here."; list.append(empty); return;
  }
  for (const item of items) {
    const row = document.createElement("div"); row.className = "history-item";
    const copy = document.createElement("div"); copy.className = "history-copy";
    const a = document.createElement("a"); a.className = "history-short"; a.href = item.short; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = item.short;
    const original = document.createElement("span"); original.className = "history-long"; original.textContent = item.long; original.title = item.long;
    copy.append(a, original);
    const actions = document.createElement("div"); actions.className = "history-actions";
    const c = document.createElement("button"); c.className = "mini-btn"; c.type = "button"; c.textContent = "COPY";
    c.addEventListener("click", async () => { try { await navigator.clipboard.writeText(item.short); c.textContent = "COPIED"; setTimeout(() => c.textContent = "COPY", 1300); } catch { prompt("Copy link:", item.short); } });
    actions.append(c); row.append(copy, actions); list.append(row);
  }
}
form.addEventListener("submit", async e => {
  e.preventDefault(); errorEl.hidden = true; result.hidden = true; copyStatus.textContent = "";
  let url;
  try { url = normalized(input.value.trim()); } catch (err) { showError(err.message); return; }
  button.disabled = true; button.classList.add("loading");
  try {
    const short = await shorten(url);
    shortUrlEl.href = short; shortUrlEl.textContent = short;
    $("#open-link").href = short; result.hidden = false;
    const items = historyItems().filter(x => x.long !== url);
    items.unshift({long:url,short,createdAt:Date.now()}); saveHistory(items); renderHistory();
  } catch (err) {
    showError(err instanceof TypeError ? "Could not connect to is.gd. Check your connection or try again later." : (err.message || "Something went wrong."));
  } finally { button.disabled = false; button.classList.remove("loading"); }
});
$("#reset-btn").addEventListener("click", () => { errorEl.hidden = true; result.hidden = true; });
copyBtn.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(shortUrlEl.href); copyBtn.textContent = "COPIED ✓"; copyStatus.textContent = "Copied to clipboard."; }
  catch { prompt("Copy your short link:", shortUrlEl.href); }
  setTimeout(() => { copyBtn.textContent = "COPY LINK"; copyStatus.textContent = ""; }, 1600);
});
$("#clear-history").addEventListener("click", () => { localStorage.removeItem(STORAGE_KEY); renderHistory(); });
renderHistory();

/* Retro custom cursor */
(function(){
  const cursor=$("#customCursor"); if(!cursor || ("ontouchstart" in window) || navigator.maxTouchPoints>0) return;
  document.addEventListener("mousemove",e=>{cursor.style.left=e.clientX+"px";cursor.style.top=e.clientY+"px";cursor.style.opacity="1";});
  document.addEventListener("mouseleave",()=>cursor.style.opacity="0");
  document.addEventListener("mouseover",e=>{if(e.target.closest("button,a,input"))cursor.classList.add("hover");});
  document.addEventListener("mouseout",e=>{if(e.target.closest("button,a,input"))cursor.classList.remove("hover");});
  document.addEventListener("mousedown",()=>cursor.classList.add("click"));
  document.addEventListener("mouseup",()=>cursor.classList.remove("click"));
})();

/* ─── LOADING SCREEN LOGIC ─── */
(function () {
    var loadingScreen = $('#loadingScreen');
    var loadingFrame = $('#loadingFrame');
    if (!loadingScreen || !loadingFrame) return;

    var HTML = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
    '<style>' +
    ':root{color-scheme:light}' +
    'html,body{margin:0;height:100%;overflow:hidden;background:#F5F5F0}' +
    'canvas{position:fixed;inset:0;width:100%;height:100%}' +
    '</style></head><body>' +
    '<canvas id="c"></canvas>' +
    '<script>' +
    '(function(){' +
    'var S=320,COLS=70,RAMP=" .:-=+*#%@",AMP=3;' +
    'var T=[{bg:"#F5F5F0",fg:"#8B1A1A"}];' +
    'var th=0;' +
    'var cv=document.getElementById("c"),ctx=cv.getContext("2d");' +
    'function mk(){var c=document.createElement("canvas");c.width=c.height=S;var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,S,S);g.fillStyle="#000";g.strokeStyle="#000";g.lineCap="round";g.lineJoin="round";return c;}' +
    'function ell(g,x,y,rx,ry,a,b){g.beginPath();g.ellipse(x*S,y*S,rx*S,ry*S,0,a||0,b===undefined?Math.PI*2:b);g.fill();}' +
    'function box(g,x,y,w,h){g.beginPath();if(g.roundRect){g.roundRect(x*S,y*S,w*S,h*S,.008*S);}else{g.rect(x*S,y*S,w*S,h*S);}g.fill();}' +
    'function faceA(){' +
    'var c=mk(),g=c.getContext("2d");' +
    'ell(g,.40,.30,.032,.09);ell(g,.60,.30,.032,.09);' +
    'g.beginPath();g.moveTo(.27*S,.57*S);g.quadraticCurveTo(.50*S,.63*S,.73*S,.56*S);' +
    'g.quadraticCurveTo(.66*S,.88*S,.50*S,.87*S);g.quadraticCurveTo(.34*S,.88*S,.27*S,.57*S);g.fill();' +
    'g.fillStyle="#fff";' +
    'var tx=[.325,.395,.465,.535,.605],tm={1:1,3:1},th2={0:.05,2:.09,4:.06};' +
    'for(var i=0;i<5;i++){if(tm[i])continue;box(g,tx[i],.605,.06,th2[i]||.09);}' +
    'var bx=[.375,.445,.515,.585],bm={1:1},bh={0:.05,2:.09,3:.065};' +
    'for(var j=0;j<4;j++){if(bm[j])continue;box(g,bx[j],.715,.06,bh[j]||.09);}' +
    'return c;}' +
    'function faceB(){' +
    'var c=mk(),g=c.getContext("2d");' +
    'g.lineWidth=.032*S;' +
    'g.beginPath();g.moveTo(.32*S,.37*S);g.bezierCurveTo(.31*S,.25*S,.41*S,.22*S,.44*S,.31*S);g.bezierCurveTo(.46*S,.35*S,.45*S,.37*S,.47*S,.36*S);g.stroke();' +
    'ell(g,.40,.42,.026,.058);' +
    'g.lineWidth=.03*S;g.beginPath();g.moveTo(.50*S,.40*S);g.lineTo(.67*S,.26*S);g.stroke();' +
    'ell(g,.58,.42,.05,.034,0,Math.PI);' +
    'g.beginPath();g.moveTo(.30*S,.68*S);g.bezierCurveTo(.39*S,.82*S,.59*S,.81*S,.70*S,.61*S);g.bezierCurveTo(.59*S,.75*S,.41*S,.76*S,.30*S,.68*S);g.fill();' +
    'return c;}' +
    'var faces=[faceA(),faceB()];' +
    'var cols,rows,cw,lh,fs,gx,gy,P=[];' +
    'function toGrid(src){' +
    'var d=src.getContext("2d").getImageData(0,0,S,S).data,n=S*S,sum=0,i;' +
    'for(i=0;i<n;i++)sum+=d[i*4];' +
    'var inv=(sum/n)<110,out=new Float32Array(cols*rows),mxv=.0001,cH=S/rows,cW=S/cols;' +
    'for(var r=0;r<rows;r++){var y0=Math.floor(r*cH),y1=Math.max(y0+1,Math.floor((r+1)*cH));' +
    'for(var c=0;c<cols;c++){var x0=Math.floor(c*cW),x1=Math.max(x0+1,Math.floor((c+1)*cW)),s=0,k=0;' +
    'for(var y=y0;y<y1;y++)for(var x=x0;x<x1;x++){var v=d[(y*S+x)*4]/255;s+=inv?v:1-v;k++;}' +
    'var a=s/k;out[r*cols+c]=a;if(a>mxv)mxv=a;}}' +
    'for(i=0;i<out.length;i++)out[i]=Math.min(1,out[i]/mxv);' +
    'return out;}' +
    'function glyph(v){var i=Math.round(Math.pow(v,.7)*(RAMP.length-1));if(i<1)i=1;return RAMP.charAt(Math.min(i,RAMP.length-1));}' +
    'function rebuild(){' +
    'var L=[0,1].map(function(k){var g=toGrid(faces[k]),a=[];' +
    'for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){var v=g[r*cols+c];if(v>.1)a.push([c,r,v]);}return a;});' +
    'var A=L[0],B=L[1],NA=A.length,NB=B.length;P=[];' +
    'if(!NA||!NB)return;' +
    'var M=Math.max(NA,NB);' +
    'for(var k=0;k<M;k++){' +
    'var a=A[Math.floor(k*NA/M)],b=B[Math.floor(k*NB/M)],vx=b[0]-a[0],vy=b[1]-a[1],len=Math.sqrt(vx*vx+vy*vy)||1;' +
    'P.push({sx:a[0],sy:a[1],dx:b[0],dy:b[1],ga:glyph(a[2]),gb:glyph(b[2]),h:Math.random(),px:-vy/len,py:vx/len});}}' +
    'function layout(){' +
    'var dpr=window.devicePixelRatio||1,W=innerWidth,H=innerHeight;' +
    'cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);' +
    'ctx.font="100px Courier New,Consolas,Menlo,monospace";' +
    'var w100=ctx.measureText("M").width||60;' +
    'cols=COLS;rows=Math.round(COLS*w100/100);' +
    'fs=Math.floor(Math.min(W*.94/(cols*w100/100),H*.88/rows));' +
    'cw=fs*w100/100;lh=fs;gx=(W-cols*cw)/2;gy=(H-rows*lh)/2-2;' +
    'ctx.font="700 "+fs+"px Courier New,Consolas,Menlo,monospace";ctx.textAlign="center";ctx.textBaseline="middle";' +
    'rebuild();}' +
    'layout();addEventListener("resize",layout);' +
    'function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;}' +
    'var LOOP=9.2;' +
    'function frame(ms){' +
    'var t=ms/1000,u=t%LOOP,moving=false,dir=1,p=0,hold=0;' +
    'if(u<2.2){hold=0;}else if(u<4.6){moving=true;dir=1;p=(u-2.2)/2.4;}' +
    'else if(u<6.8){hold=1;}else{moving=true;dir=-1;p=(u-6.8)/2.4;}' +
    'ctx.fillStyle=T[th].bg;ctx.fillRect(0,0,innerWidth,innerHeight);' +
    'ctx.fillStyle=T[th].fg;' +
    'for(var i=0;i<P.length;i++){' +
    'var q=P[i],ts,x,y;' +
    'if(moving){' +
    'var e=ease(Math.min(1,Math.max(0,p*1.45-q.h*.45)));' +
    'ts=dir>0?e:1-e;' +
    'var sw=Math.sin(Math.PI*ts)*AMP*(q.h*2-1);' +
    'x=q.sx+(q.dx-q.sx)*ts+sw*q.px;y=q.sy+(q.dy-q.sy)*ts+sw*q.py;' +
    '}else{' +
    'ts=hold;' +
    'x=(ts?q.dx:q.sx)+Math.sin(t*1.7+q.h*20)*.12;y=(ts?q.dy:q.sy)+Math.cos(t*1.4+q.h*17)*.12;' +
    '}' +
    'ctx.fillText(ts<.5?q.ga:q.gb,gx+(x+.5)*cw,gy+(y+.5)*lh);' +
    '}' +
    'requestAnimationFrame(frame);}' +
    'requestAnimationFrame(frame);' +
    '})();' +
    '<\/script></body></html>';

    loadingFrame.srcdoc = HTML;

    setTimeout(function() {
        loadingScreen.classList.add('hidden');
    }, 9200);
})();
