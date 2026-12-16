global.window = {};
global.window.addEventListener = (ev, fn) => { global.__handlers = global.__handlers || {}; global.__handlers[ev] = fn; };
require('../js/maps.js');
window.AudioSys = { play(){}, sfx(){}, update(){}, stop(){}, toggleMute(){} };
global.localStorage = { _s:{}, getItem(k){return this._s[k]||null;}, setItem(k,v){this._s[k]=v;} };
const noop = () => {};
const ctxStub = new Proxy({}, { get(t,p){ if(p==='measureText') return ()=>({width:10}); return t[p]!==undefined?t[p]:noop; }, set(t,p,v){ t[p]=v; return true; } });
global.document = { getElementById: () => ({ getContext: () => ctxStub, width:256, height:224 }) };
let rafCb=null; global.requestAnimationFrame = fn => { rafCb=fn; };
require('../js/sprites.js');
require('../js/battle.js');
require('../js/game.js');
const G = window.G;
let sawCredits=0;
const W = window.WORLD;
const kd=k=>{const h=global.__handlers['keydown'];h&&h({key:k,preventDefault(){}});};
const ku=k=>{const h=global.__handlers['keyup'];h&&h({key:k,preventDefault(){}});};
let now=0;
function frames(n){for(let i=0;i<n;i++){now+=16;const cb=rafCb;rafCb=null;cb(now); if(G.mode==='credits') sawCredits++;}}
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
function solid(mn,x,y){
  const m=W.MAPS[mn];
  if(y<0||y>=m.rows.length||x<0||x>=m.rows[y].length) return true;
  const ch=m.rows[y][x];
  if(ch==='R') return !G.flags.boss1;
  if(ch==='G') return !G.flags.jimmyBetrayed;
  if(W.SOLID.has(ch)) return true;
  return (W.MAPS[mn].npcs||[]).some(n=>!n.gone && n.x===x && n.y===y);
}
function bfs(mn, from, to){
  const key=(x,y)=>x+','+y;
  const prev={}, q=[from], seen=new Set([key(from.x,from.y)]);
  const DIRS={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
  while(q.length){
    const c=q.shift();
    if(c.x===to.x&&c.y===to.y){
      const path=[];
      let k=key(c.x,c.y), cur=c;
      while(!(cur.x===from.x&&cur.y===from.y)){
        const p=prev[key(cur.x,cur.y)];
        path.unshift({dir:p.dir, x:cur.x, y:cur.y});
        cur=p.pos;
      }
      return path;
    }
    for(const d in DIRS){
      const nx=c.x+DIRS[d].x, ny=c.y+DIRS[d].y;
      if(seen.has(key(nx,ny))||solid(mn,nx,ny)) continue;
      seen.add(key(nx,ny));
      prev[key(nx,ny)]={dir:d, pos:c};
      q.push({x:nx,y:ny});
    }
  }
  return null;
}
function stepDir(dir){
  const KEY={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'};
  const sx=G.player.x, sy=G.player.y;
  kd(KEY[dir]);
  let f=0;
  while(G.player.moving||(G.player.x===sx&&G.player.y===sy)){
    frames(1);
    if(++f>60) break;
    if(busy()){ku(KEY[dir]);return;}
  }
  ku(KEY[dir]); frames(2);
}
function walkPath(mn, to){
  let guard = 500;
  while (guard-- > 0) {
    if (G.mapName !== mn) return true;
    if (G.player.x === to.x && G.player.y === to.y) { frames(3); return true; }
    if (busy()) { mashConfirm(8000); continue; }
    const path = bfs(mn, {x:G.player.x, y:G.player.y}, to);
    if (!path) { console.log('NO PATH to', JSON.stringify(to), 'from', G.player.x + ',' + G.player.y, 'in', mn); return false; }
    stepDir(path[0].dir);
  }
  return false;
}
const assert=(cond,msg)=>{ if(!cond){ console.log('FAIL: '+msg,'mode=',G.mode,'map=',G.mapName,'pos=',G.player.x+','+G.player.y); process.exit(1);} console.log('PASS: '+msg); };

frames(5);
assert(G.mode==='title','title screen shows');
tap('Enter');
mashConfirm(500);
assert(G.mode==='over'&&!G.cutscene&&G.mapName==='home','intro done, control in home');
walkPath('home',{x:5,y:7});
mashConfirm(500);
walkPath('town1',{x:7,y:14});
mashConfirm(500);
assert(G.mapName==='town1'&&G.flags.introDone===true&&G.party.length===3,'exited home; Mateo and Jimmy joined (party of 3)');
walkPath('town1',{x:10,y:3});
mashConfirm(30000);
assert(G.flags.boss1===true,'boss1 (Bruiser Bruce) defeated, Train Pass earned');
walkPath('town1',{x:21,y:18});
mashConfirm(6000);
assert(G.mapName==='canyon','train arrived in Dustpan Canyon');
walkPath('canyon',{x:24,y:12});
assert(G.mapName==='mine','entered mine');
walkPath('mine',{x:5,y:2});
mashConfirm(40000);
assert(G.flags.boss2===true,'boss2 (Rustler Rex) defeated, Golden Whistle earned');
mashConfirm(8000);
assert(G.mapName==='harbor','train arrived in Saltwhistle Harbor');
walkPath('harbor',{x:16,y:6});
mashConfirm(4000);
assert(G.flags.jimmyBetrayed===true&&G.party.length===2,'Jimmy betrayed the party (party of 2)');
walkPath('harbor',{x:14,y:3});
assert(G.mapName==='lighthouse','entered lighthouse');
walkPath('lighthouse',{x:5,y:2});
mashConfirm(90000);
assert(G.flags.finalDone===true,'final battles won');
assert(sawCredits>0,'credits rolled');
assert(G.mode==='title','back to title');
console.log('FULL PLAYTHROUGH SMOKE TEST PASSED');
