const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const match = html.match(/<script>\n([\s\S]*)\n<\/script>/);
if (!match) { console.log('FAIL: no inline <script> block found in index.html'); process.exit(1); }
const code = match[1];

global.window = {};
global.window.addEventListener = (ev, fn) => { global.__handlers = global.__handlers || {}; global.__handlers[ev] = fn; };
window.AudioSys = { play(){}, sfx(){}, update(){}, stop(){}, toggleMute(){} };
global.localStorage = { _s:{}, getItem(k){return this._s[k]||null;}, setItem(k,v){this._s[k]=v;} };
const noop = () => {};
const ctxStub = new Proxy({}, { get(t,p){ if(p==='measureText') return ()=>({width:10}); return t[p]!==undefined?t[p]:noop; }, set(t,p,v){ t[p]=v; return true; } });
global.document = { getElementById: () => ({ getContext: () => ctxStub, width:256, height:224 }) };
let rafCb=null; global.requestAnimationFrame = fn => { rafCb=fn; };

(0, eval)(code);

const G = window.G;
if (!G) { console.log('FAIL: game state not created by inline bundle'); process.exit(1); }
if (!window.WORLD || !window.Sprites || !window.startBattle) { console.log('FAIL: bundle modules missing'); process.exit(1); }

const kd=k=>{const h=global.__handlers['keydown'];h&&h({key:k,preventDefault(){}});};
const ku=k=>{const h=global.__handlers['keyup'];h&&h({key:k,preventDefault(){}});};
let now=0;
function frames(n){for(let i=0;i<n;i++){now+=16;const cb=rafCb;rafCb=null;cb(now);}}
function tap(k){kd(k);frames(2);ku(k);frames(1);}
function busy(){ return G.dialog || G.cutscene || G.battle || (G.mode !== 'over' && G.mode !== 'title'); }
function mashConfirm(maxFrames){
  let used=0;
  while(used<maxFrames){
    if(!busy()) return used;
    if(G.mode==='battle'&&G.battle) G.party.forEach(m=>{m.hp=m.maxhp;m.pp=m.maxpp;m.atk=999;m.def=99;});
    tap('z'); used+=3;
  }
  return -1;
}
const assert=(cond,msg)=>{ if(!cond){ console.log('FAIL: '+msg,'mode=',G.mode,'map=',G.mapName,'pos=',G.player.x+','+G.player.y); process.exit(1);} console.log('PASS: '+msg); };

frames(5);
assert(G.mode==='title','single-file game boots to title');
tap('Enter');
mashConfirm(500);
assert(G.mode==='over'&&G.mapName==='home','new game starts from the single file');
frames(60);
assert(true, 'game loop runs 60 frames without errors');
console.log('SINGLE-FILE SMOKE TEST PASSED');
