(function () {
  const W = window.WORLD;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  function snapScale() {
    if (!canvas.style || !window.innerWidth) return;
    const s = Math.max(1, Math.floor(Math.min(window.innerWidth * 0.96 / 256, (window.innerHeight * 0.96) / 224)));
    canvas.style.width = 256 * s + 'px';
    canvas.style.height = 224 * s + 'px';
  }
  if (window.addEventListener) window.addEventListener('resize', snapScale);
  snapScale();

  const G = {
    mode: 'boot',
    party: [], inventory: [], cash: 0,
    flags: {},
    mapName: 'town1',
    player: { x: 2, y: 1, px: 2, py: 1, dir: 'down', moving: false, t: 0, anim: 0 },
    trail: [],
    swirls: [], respawn: 0,
    dialog: null, menu: null, shop: null,
    cutscene: null, train: null,
    time: 0,
    currentMapMusic: 'town',
    titleIndex: 0,
    gameoverIndex: 0,
    pendingBattle: null,
    fadeAlpha: 0
  };
  window.G = G;

  const KEYMAP = {
    confirm: ['z', 'Z', 'Enter', ' '],
    cancel: ['x', 'X', 'Backspace', 'Escape'],
    up: ['ArrowUp', 'w', 'W'],
    down: ['ArrowDown', 's', 'S'],
    left: ['ArrowLeft', 'a', 'A'],
    right: ['ArrowRight', 'd', 'D']
  };
  const held = {}, just = {};
  window.addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Backspace'].includes(e.key)) e.preventDefault();
    if (e.key === 'm' || e.key === 'M') window.AudioSys.toggleMute();
    if (held[e.key]) return;
    held[e.key] = true;
    for (const k in KEYMAP) if (KEYMAP[k].includes(e.key)) just[k] = true;
  });
  window.addEventListener('keyup', e => { held[e.key] = false; });
  function pressed(name) { return !!just[name]; }
  function heldDir() {
    if (held['ArrowUp'] || held['w'] || held['W']) return 'up';
    if (held['ArrowDown'] || held['s'] || held['S']) return 'down';
    if (held['ArrowLeft'] || held['a'] || held['A']) return 'left';
    if (held['ArrowRight'] || held['d'] || held['D']) return 'right';
    return null;
  }

  function map() { return W.MAPS[G.mapName]; }
  function tileAt(mn, x, y) {
    const m = W.MAPS[mn];
    if (y < 0 || y >= m.rows.length || x < 0 || x >= m.rows[y].length) return 't';
    return m.rows[y][x];
  }
  function isSolid(mn, x, y) {
    const ch = tileAt(mn, x, y);
    if (ch === 'R') return !G.flags.boss1;
    if (ch === 'G') return !G.flags.jimmyBetrayed;
    if (W.SOLID.has(ch)) return true;
    return false;
  }
  function npcAt(mn, x, y) {
    return (W.MAPS[mn].npcs || []).find(n => n.x === x && n.y === y && !n.gone);
  }
  function signAt(mn, x, y) {
    return (W.MAPS[mn].signs || []).find(s => s.x === x && s.y === y);
  }

  function newMember(id) {
    const base = {
      nathan: { name: 'Nathan', sprite: 'nathan', maxhp: 34, maxpp: 14, atk: 9, def: 5, spd: 8 },
      mateo: { name: 'Mateo', sprite: 'mateo', maxhp: 26, maxpp: 24, atk: 6, def: 4, spd: 12 },
      jimmy: { name: 'Jimmy', sprite: 'jimmy', maxhp: 28, maxpp: 12, atk: 7, def: 4, spd: 9 }
    }[id];
    return {
      id, name: base.name, sprite: base.sprite,
      level: 1, xp: 0,
      hp: base.maxhp, maxhp: base.maxhp,
      pp: base.maxpp, maxpp: base.maxpp,
      atk: base.atk, def: base.def, spd: base.spd,
      focus: W.FOCUS[id].map(f => ({ ...f })),
      weapon: null, armor: null, weaponAtk: 0, armorDef: 0
    };
  }

  function recalc(m) {
    m.weaponAtk = m.weapon ? W.ITEMS[m.weapon].atk : 0;
    m.armorDef = m.armor ? W.ITEMS[m.armor].def : 0;
  }

  function addItem(id, n) {
    n = n || 1;
    const slot = G.inventory.find(i => i.id === id);
    if (slot) slot.count += n;
    else G.inventory.push({ id, count: n });
  }
  window.addItem = addItem;

  function saveGame() {
    const data = {
      party: G.party, inventory: G.inventory, cash: G.cash, flags: G.flags,
      map: G.mapName, x: G.player.x, y: G.player.y, dir: G.player.dir
    };
    localStorage.setItem('nathan_trip_save', JSON.stringify(data));
  }
  function loadGame() {
    const raw = localStorage.getItem('nathan_trip_save');
    if (!raw) return false;
    const d = JSON.parse(raw);
    G.party = d.party; G.inventory = d.inventory; G.cash = d.cash; G.flags = d.flags;
    G.mapName = d.map;
    G.player = { x: d.x, y: d.y, px: d.x, py: d.y, dir: d.dir || 'down', moving: false, t: 0, anim: 0 };
    resetTrail();
    G.cutscene = null; G.battle = null; G.dialog = null; G.train = null;
    G.shop = null; G.menu = null; G.swirls = [];
    return true;
  }

  function resetTrail() {
    const p = G.player;
    G.trail = [];
    for (let i = 0; i < 4; i++) G.trail.push({ x: p.px, y: p.py });
  }

  function trailPos(i) {
    const gap = i * 0.8;
    let acc = 0;
    for (let k = G.trail.length - 1; k > 0; k--) {
      const a = G.trail[k], b = G.trail[k - 1];
      const d = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
      if (d > 0 && acc + d >= gap) {
        const f = (gap - acc) / d;
        return { x: b.x + (a.x - b.x) * f, y: b.y + (a.y - b.y) * f };
      }
      acc += d;
    }
    return G.trail[0] || { x: G.player.px, y: G.player.py };
  }

  function warpTo(mn, x, y, dir) {
    G.mapName = mn;
    G.player.x = x; G.player.y = y; G.player.px = x; G.player.py = y;
    if (dir) G.player.dir = dir;
    resetTrail();
    G.swirls = []; G.respawn = 1;
    G.currentMapMusic = W.MAPS[mn].music || 'town';
    window.AudioSys.play(G.currentMapMusic);
  }

  function showDialog(pages, cb) {
    G.dialog = { pages: pages.slice(), i: 0, chars: 0, cb: cb || null };
  }

  function startCutscene(steps) {
    G.cutscene = { steps, i: -1, waiting: false };
    advanceCutscene();
  }
  function advanceCutscene() {
    const c = G.cutscene;
    if (!c) return;
    c.i++;
    if (c.i >= c.steps.length) { G.cutscene = null; G.mode = 'over'; return; }
    const s = c.steps[c.i];
    if (s.say) { G.mode = 'cutscene'; showDialog(s.say, advanceCutscene); }
    else if (s.do) { s.do(); advanceCutscene(); }
    else if (s.wait !== undefined) { G.mode = 'cutscene'; c.waitT = s.wait; c.waiting = true; }
    else if (s.battle) { startCutsceneBattle(s.battle); }
    else if (s.train) { startTrain(s.train); }
    else if (s.credits) { G.cutscene = null; G.mode = 'credits'; G.creditsT = 0; window.AudioSys.play('title'); }
    else advanceCutscene();
  }

  function startCutsceneBattle(cfg) {
    G.mode = 'battle';
    window.AudioSys.play(cfg.music || 'boss');
    G.battle = window.startBattle(G.party, cfg.ids, {
      bg: cfg.bg || ['#200a0a', '#401410', '#602018'],
      introMsg: cfg.introMsg,
      onWin: cfg.onWin
    }, result => {
      G.battle = null;
      if (result === 'win') advanceCutscene();
      else gameover();
    });
  }

  function startTrain(cfg) {
    G.mode = 'train';
    G.train = { cfg, t: 0, pages: cfg.pages.slice(), pi: 0, chars: 0, done: false, departT: 0 };
    window.AudioSys.play('train');
    window.AudioSys.sfx('train');
  }

  const EVENTS = {
    town1: [{ x: 6, y: 3, w: 12, h: 2, cs: 'boss1', cond: () => !G.flags.boss1 }],
    mine: [{ x: 4, y: 1, w: 5, h: 3, cs: 'boss2', cond: () => !G.flags.boss2 }],
    harbor: [{ x: 3, y: 5, w: 24, h: 3, cs: 'betray', cond: () => G.flags.boss2 && !G.flags.jimmyBetrayed }],
    lighthouse: [{ x: 1, y: 1, w: 10, h: 3, cs: 'final', cond: () => !G.flags.finalDone }]
  };

  const CUTSCENES = {
    boss1: [
      { say: [
        { who: 'Bruiser Bruce', text: 'Well, well. Nathan the football hero, come to grovel.' },
        { who: 'Bruiser Bruce', text: 'I swiped the team\'s TRAIN PASS \'cause everyone gets to ride trains except ME!' },
        { who: 'Nathan', text: 'Bruce, give it back. Coach Calloway has been yelling into three different phones about this.' },
        { who: 'Bruiser Bruce', text: 'Make me! ANKLE-BITERS! SICK \'EM!' }
      ] },
      { battle: { ids: ['bruce', 'ankleBiter', 'ankleBiter'], music: 'boss', introMsg: 'Bruiser Bruce and his Ankle-Biters attack!' } },
      { say: [
        { who: 'Bruiser Bruce', text: 'OK! OK! Take the dumb pass! Being a bully is lonely anyway. I\'m gonna try theater.' },
        { who: 'Nathan', text: 'You\'d make a great villain. Break a leg, Bruce.' },
        { who: 'Nathan', text: 'Got the TRAIN PASS! The Maplewood Express leaves from the east station!' },
        { who: 'Jimmy', text: 'See?? THIS is why you keep me around. I distracted him with my whining.' }
      ] },
      { do: () => { G.flags.boss1 = true; } }
    ],
    boss2: [
      { say: [
        { who: 'Rustler Rex', text: 'This here mine\'s got gold, silver... and now a GOLDEN WHISTLE. Finder\'s keepers, tenderfeet.' },
        { who: 'Mateo', text: 'That whistle opens the Saltwhistle Harbor lighthouse. Hand it over, please and thank you.' },
        { who: 'Rustler Rex', text: 'Please? In MY canyon? Round up, varmints! SCORPIONS!' }
      ] },
      { battle: { ids: ['rex', 'scorpion', 'scorpion'], music: 'boss', introMsg: 'Rustler Rex lassos you into a fight!' } },
      { say: [
        { who: 'Rustler Rex', text: 'Take it! Take the whistle! This canyon\'s too dusty for my taste anyhow. I\'m off to the coast. Strictly legit now.' },
        { who: 'Nathan', text: 'The GOLDEN WHISTLE! Next stop: Saltwhistle Harbor!' }
      ] },
      { do: () => { G.flags.boss2 = true; } },
      { train: {
        to: { map: 'harbor', x: 15, y: 14, dir: 'up' },
        pages: [
          { who: 'Nathan', text: 'Next stop: Saltwhistle Harbor! Last world on the line!' },
          { who: 'Mateo', text: 'I read the whole harbor trail map. Twice. There is a hill. I will run up it.' },
          { who: 'Jimmy', text: 'I hope there\'s a river. I brought nine fishing rods and I regret nothing.' }
        ]
      } }
    ],
    betray: [
      { do: () => { window.AudioSys.play('sad'); } },
      { say: [
        { who: '???', text: 'JIMMMMMMY... The Angler King has watched you cast your line from the deep...' },
        { who: 'Jimmy', text: 'You... you HAVE?! Nobody\'s watched me do anything since the tackle-box incident!' },
        { who: '???', text: 'The sea rewards the faithful. Betray the land-lubbers, and rule the tides as our FIRST MATE.' },
        { who: 'Nathan', text: 'Jimmy, don\'t listen! It\'s a fish!' },
        { who: 'Jimmy', text: 'Sorry, Nathan. You\'ve always been the star. First string. Front page. I\'m tired of carrying the bait box.' },
        { who: 'Mateo', text: 'Jimmy! We ran a whole 10K together! You carried ME up heartbreak hill!' },
        { who: 'Jimmy', text: 'The Angler King says I\'m FIRST STRING OF THE OCEAN. So long, losers! Enjoy dry land!' }
      ] },
      { do: () => {
        G.flags.jimmyBetrayed = true;
        G.party = G.party.filter(m => m.id !== 'jimmy');
        resetTrail();
      } },
      { do: () => { window.AudioSys.play('harbor'); } },
      { say: [
        { who: 'Nathan', text: 'He took the Golden Whistle and unlocked the lighthouse... Mateo, we\'re getting our friend back. And then we\'re getting him BACK.' },
        { who: 'Mateo', text: 'Two of us. One lighthouse. One very grumpy sea monster. I like our odds.' }
      ] }
    ],
    final: [
      { say: [
        { who: 'Angler Jimmy', text: 'You actually climbed all the way up here! S-stay back! I\'m the Angler King\'s first mate now!' },
        { who: 'Nathan', text: 'Jimmy, put down the rod. Your mom made me promise to bring you home for meatloaf.' },
        { who: 'Angler Jimmy', text: 'NEVER! ...okay, but seriously, you still have to fight me. That\'s how this works.' }
      ] },
      { battle: { ids: ['jimmyBoss', 'anglerfish', 'anglerfish'], music: 'boss', introMsg: 'Angler Jimmy battles you, more out of obligation than malice!' } },
      { do: () => { window.AudioSys.play('sad'); } },
      { say: [
        { who: 'Jimmy', text: 'I just... wanted to be good at ONE thing before you got good at everything...' },
        { who: 'Nathan', text: 'Jimmy. You\'re the best fisherman I know. That\'s YOUR thing. It was always your thing. Now stand back.' },
        { who: '???', text: 'FOOLISH CHILDREN. I AM THE ANGLER KING. I SHALL DRAG YOUR LITTLE HOMETOWN INTO THE TRENCH!' },
        { who: 'Mateo', text: 'That\'s a LEVIATHAN. I did not read about that in the trail map.' }
      ] },
      { battle: { ids: ['leviathan'], music: 'finalboss', introMsg: 'The Angler King Leviathan rises from the deep!' } },
      { say: [
        { who: 'Leviathan', text: 'im... possible... defeated... by... children... and... football...' },
        { who: 'Jimmy', text: 'Nathan! Mateo! I\'m sorry! I\'ll carry the tackle box FOREVER. Both trips. Even the uphill ones.' },
        { who: 'Mateo', text: 'Race you to the train. Last one there buys the orange slices.' },
        { who: 'Nathan', text: 'Ha! You\'re on. All aboard!' }
      ] },
      { do: () => { G.flags.finalDone = true; G.flags.gameCleared = true; } },
      { credits: true }
    ],
    intro: [
      { say: [
        { who: 'Nathan', text: '...and that\'s why I keep my cleates by the door. Wait. Why am I narrating? It\'s a brand-new summer morning!' },
        { who: 'Nathan', text: 'Coach Calloway says today\'s the day. Me, my two best friends, and three worlds of train tracks.' }
      ] }
    ],
    outro: []
  };

  function checkEvents() {
    const list = EVENTS[G.mapName] || [];
    for (const ev of list) {
      if (G.player.x >= ev.x && G.player.x < ev.x + ev.w && G.player.y >= ev.y && G.player.y < ev.y + ev.h) {
        if (ev.cond && !ev.cond()) continue;
        if (G.cutscene) continue;
        startCutscene(CUTSCENES[ev.cs]);
        return true;
      }
    }
    return false;
  }

  function onStep() {
    const ch = tileAt(G.mapName, G.player.x, G.player.y);
    if (ch === 'A' && G.flags.boss1 && G.mapName === 'town1' && !G.cutscene) {
      startCutscene([
        { say: [
          { who: 'Nathan', text: 'All aboard the Maplewood Express!' },
          { who: 'Jimmy', text: 'Dibs on the window seat! And the other window seat!' }
        ] },
        { train: {
          to: { map: 'canyon', x: 3, y: 5, dir: 'down' },
          pages: [
            { who: 'Nathan', text: 'Next stop: Dustpan Canyon! World number two!' },
            { who: 'Mateo', text: 'The canyon trail has a 12% incline. I cannot wait.' },
            { who: 'Jimmy', text: 'I packed my lucky worm. He\'s named Gary. He rides free.' }
          ]
        } }
      ]);
      return;
    }
    const warps = map().warps || [];
    for (const wp of warps) {
      if (wp.x === G.player.x && wp.y === G.player.y) {
        if (wp.to === 'lighthouse' && !G.flags.jimmyBetrayed) continue;
        warpTo(wp.to, wp.tx, wp.ty, wp.dir);
        return;
      }
    }
    checkEvents();
  }

  function updateOver(dt) {
    const p = G.player;
    if (p.moving) {
      p.t += dt / 0.16;
      const it = Math.min(1, p.t);
      G.trail.push({ x: p.px + (p.x - p.px) * it, y: p.py + (p.y - p.py) * it });
      while (G.trail.length > 60) G.trail.shift();
      if (p.t >= 1) {
        p.px = p.x; p.py = p.y; p.moving = false; p.t = 0;
        onStep();
        if (G.mode !== 'over') return;
      }
    } else {
      if (just['confirm']) {
        const d = DIRS[p.dir];
        const tx = p.x + d.x, ty = p.y + d.y;
        let npc = npcAt(G.mapName, tx, ty);
        if (!npc && ['C', 'n'].includes(tileAt(G.mapName, tx, ty))) {
          npc = npcAt(G.mapName, tx + d.x, ty + d.y);
        }
        if (npc) { interactNPC(npc); return; }
        const sign = signAt(G.mapName, tx, ty);
        if (sign) { showDialog([{ who: '', text: sign.text }]); return; }
      }
      if (just['cancel'] && !G.dialog) { openMenu(); return; }
      const dir = heldDir();
      if (dir) {
        p.dir = dir;
        const d = DIRS[dir];
        const nx = p.x + d.x, ny = p.y + d.y;
        if (!isSolid(G.mapName, nx, ny) && !npcAt(G.mapName, nx, ny)) {
          p.x = nx; p.y = ny; p.moving = true; p.t = 0;
        } else {
          window.AudioSys.sfx('bump');
        }
      }
    }
    updateSwirls(dt);
    updateNPCs(dt);
  }

  const DIRS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };

  function updateNPCs(dt) {
    (map().npcs || []).forEach(n => {
      if (!n.wander || n.gone) return;
      n._t = (n._t || Math.random() * 2) - dt;
      if (n._t <= 0) {
        n._t = 1 + Math.random() * 2;
        const dirs = ['up', 'down', 'left', 'right'];
        const dir = dirs[Math.floor(Math.random() * 4)];
        const d = DIRS[dir];
        const nx = n.x + d.x, ny = n.y + d.y;
        if (!isSolid(G.mapName, nx, ny) && !npcAt(G.mapName, nx, ny) && !(nx === G.player.x && ny === G.player.y)) {
          n.x = nx; n.y = ny; n.dir = dir;
        }
      }
    });
  }

  function updateSwirls(dt) {
    if (!map().encounters || G.cutscene || G.dialog) return;
    const enc = map().encounters;
    const live = G.swirls.filter(s => !s.dead);
    if (live.length < enc.max) {
      G.respawn -= dt;
      if (G.respawn <= 0) {
        G.respawn = 2.5;
        const spot = findSwirlSpot();
        if (spot) {
          const idx = Math.floor(Math.random() * enc.table.length);
          G.swirls.push({ x: spot.x, y: spot.y, px: spot.x, py: spot.y, kind: enc.kinds[idx], enemy: enc.table[idx], dir: 'down', t: Math.random() * 2, _t: 0 });
        }
      }
    }
    G.swirls.forEach(s => {
      s.t += dt;
      s._t -= dt;
      if (s._t <= 0) {
        s._t = 0.8 + Math.random();
        const dirs = ['up', 'down', 'left', 'right'];
        s.dir = dirs[Math.floor(Math.random() * 4)];
      }
      const d = DIRS[s.dir];
      const nx = s.x + d.x * 0.02, ny = s.y + d.y * 0.02;
      if (!isSolid(G.mapName, Math.round(nx), Math.round(ny))) { s.x = nx; s.y = ny; }
      const dx = s.x - G.player.px, dy = s.y - G.player.py;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
        startSwirlBattle(s);
      }
    });
    G.swirls = G.swirls.filter(s => !s.dead);
  }

  function findSwirlSpot() {
    const m = map();
    const enc = m.encounters;
    for (let tries = 0; tries < 40; tries++) {
      const x = Math.floor(Math.random() * (m.rows[0].length || 30));
      const y = Math.floor(Math.random() * m.rows.length);
      if (!enc.tiles.includes(tileAt(G.mapName, x, y))) continue;
      if (isSolid(G.mapName, x, y)) continue;
      if (Math.abs(x - G.player.x) < 4 && Math.abs(y - G.player.y) < 4) continue;
      if (G.swirls.some(s => Math.round(s.x) === x && Math.round(s.y) === y)) continue;
      return { x, y };
    }
    return null;
  }

  function startSwirlBattle(s) {
    s.dead = true;
    G.swirls = [];
    G.mode = 'battle';
    window.AudioSys.play('battle');
    const bgs = { town1: ['#141034', '#2a1a5e', '#4a2a8e'], canyon: ['#381408', '#6e2a0e', '#94441a'], harbor: ['#062038', '#0a3556', '#0f4a76'], mine: ['#201808', '#3a2c10', '#58441c'] };
    G.battle = window.startBattle(G.party, [s.enemy], {
      bg: bgs[G.mapName] || bgs.town1,
      introMsg: 'Here comes ' + W.ENEMIES[s.enemy].name + '!'
    }, result => {
      G.battle = null;
      if (result === 'lose') gameover();
      else {
        G.mode = 'over';
        G.respawn = 2;
        window.AudioSys.play(G.currentMapMusic);
      }
    });
  }

  function gameover() {
    G.mode = 'gameover';
    G.gameoverIndex = 0;
    window.AudioSys.play('sad');
  }

  function interactNPC(npc) {
    npc.dir = ({ up: 'down', down: 'up', left: 'right', right: 'left' })[G.player.dir];
    if (npc.shop) { openShop(npc.shop); return; }
    const lines = npcDialogue(npc);
    if (lines) showDialog(lines);
  }

  function npcDialogue(npc) {
    const f = G.flags;
    if (npc.id === 'mom') {
      if (!f.introDone) return [
        { who: 'Mom', text: 'Nathan! There you are. Mateo\'s waiting outside — and Jimmy is also out there. I\'m sorry in advance.' },
        { who: 'Mom', text: 'Bruiser Bruce stole the team\'s Train Pass! Coach says the whole summer trip is off without it.' },
        { who: 'Mom', text: 'You\'ll find him at the school field, north of town. Go get our pass back, sweetie. And wear your shin guards.' }
      ];
      return [
        { who: 'Mom', text: f.gameCleared ? 'My little world-trotter! Dinner\'s at six. All three of you. Jimmy too, I suppose.' : 'Did you pack orange slices? A hero runs on orange slices.' }
      ];
    }
    if (npc.id === 'guard1') {
      if (!f.boss1) return [{ who: 'Station Guard', text: 'No ticket, no train. The pass got swiped by some bully? Good luck with that, kid.' }];
      return [{ who: 'Station Guard', text: 'Train\'s waiting east of the gate! Mind the gap. And the sea monster rumors.' }];
    }
    if (npc.id === 'kid1') return [
      { who: 'Kid', text: f.boss1 ? 'You beat up Bruiser Bruce?! Can you sign my cast? It\'s not broken yet, hurry!' : 'Bruce took the Train Pass and hid at the school field. He\'s... not great at hiding.' }
    ];
    if (npc.id === 'dog1') return [{ who: 'King Ti-Ti', text: 'Woof! (Translation: the north field. He\'s at the north field, dummy.)' }];
    if (npc.id === 'gulchkid') return [
      { who: 'Dusty Kid', text: f.boss2 ? 'You licked Rustler Rex?! Cool. Sign my horseshoe.' : 'Rustler Rex is in the mine up north-east. He stole the Golden Whistle from the station master!' }
    ];
    if (npc.id === 'oldman') return [
      { who: 'Prospector Pete', text: f.boss2 ? 'So the sea\'s gone mad, eh? Typical Tuesday. Bring mywhistle back, ya hear!' : 'Rex\'s got the GOLDEN WHISTLE. Without it, the Saltwhistle lighthouse stays shut and the trains stay shook.' }
    ];
    if (npc.id === 'harborguy') return [
      { who: 'Sailor Stan', text: f.jimmyBetrayed ? 'Your buddy went into the lighthouse with two wet-lookin\' gentlemen. Seemed friendly. Very friendly. Suspiciously friendly.' : 'The lighthouse keeper\'s been yellin\' about strange lights. And a strange fish. And now a strange Jimmy.' }
    ];
    if (npc.id === 'crabcash') return [
      { who: 'Beach Kid', text: 'A fish offered me a timeshare in a trench once. HARD pass, dude.' }
    ];
    if (npc.id && npc.id.startsWith('keeper')) {
      return [{ who: npc.name, text: 'Take a look! Everything a growing athlete needs!' }];
    }
    return [{ who: npc.name, text: 'Nice weather for sports, huh?' }];
  }

  function openShop(shopId) {
    G.shop = { id: shopId, items: W.SHOPS[shopId], index: 0, msg: null };
    G.mode = 'shop';
  }

  function updateShop(dt) {
    const s = G.shop;
    if (s.msg) {
      s.msgT -= dt;
      if (s.msgT <= 0 || pressed('confirm')) s.msg = null;
      return;
    }
    if (pressed('up')) { s.index = (s.index + s.items.length - 1) % s.items.length; window.AudioSys.sfx('select'); }
    if (pressed('down')) { s.index = (s.index + 1) % s.items.length; window.AudioSys.sfx('select'); }
    if (pressed('cancel')) { G.shop = null; G.mode = 'over'; window.AudioSys.sfx('cancel'); return; }
    if (pressed('confirm')) {
      const id = s.items[s.index];
      const it = W.ITEMS[id];
      if (G.cash < it.price) { s.msg = 'Not enough cash!'; s.msgT = 1.2; window.AudioSys.sfx('cancel'); return; }
      G.cash -= it.price;
      addItem(id);
      window.AudioSys.sfx('confirm');
      s.msg = 'Bought ' + it.name + '!';
      s.msgT = 1;
    }
  }

  function openMenu() {
    G.menu = { pane: 'main', index: 0, itemIndex: 0, memberIndex: 0, msg: null, msgT: 0 };
    G.mode = 'menu';
    window.AudioSys.sfx('confirm');
  }

  function updateMenu(dt) {
    const m = G.menu;
    if (m.msg) {
      m.msgT -= dt;
      if (m.msgT <= 0 || pressed('confirm')) m.msg = null;
      return;
    }
    if (m.pane === 'main') {
      const opts = 3;
      if (pressed('up')) { m.index = (m.index + opts - 1) % opts; window.AudioSys.sfx('select'); }
      if (pressed('down')) { m.index = (m.index + 1) % opts; window.AudioSys.sfx('select'); }
      if (pressed('cancel')) { G.menu = null; G.mode = 'over'; return; }
      if (pressed('confirm')) {
        window.AudioSys.sfx('confirm');
        if (m.index === 0) { m.pane = 'items'; m.itemIndex = 0; }
        else if (m.index === 1) { saveGame(); m.msg = 'Game saved!'; m.msgT = 1.2; }
        else { G.menu = null; G.mode = 'over'; }
      }
    } else if (m.pane === 'items') {
      if (!G.inventory.length) { m.msg = 'No items!'; m.msgT = 1; m.pane = 'main'; return; }
      if (pressed('up')) { m.itemIndex = (m.itemIndex + G.inventory.length - 1) % G.inventory.length; window.AudioSys.sfx('select'); }
      if (pressed('down')) { m.itemIndex = (m.itemIndex + 1) % G.inventory.length; window.AudioSys.sfx('select'); }
      if (pressed('cancel')) { m.pane = 'main'; return; }
      if (pressed('confirm')) {
        const slot = G.inventory[m.itemIndex];
        if (!slot) { m.msg = 'No items!'; m.msgT = 1; m.pane = 'main'; return; }
        const def = W.ITEMS[slot.id];
        if (def.kind === 'weapon' || def.kind === 'armor') { m.pane = 'equip'; m.memberIndex = 0; window.AudioSys.sfx('confirm'); return; }
        if (def.kind === 'heal' || def.kind === 'ppheal' || def.kind === 'revive') { m.pane = 'useOn'; m.memberIndex = 0; window.AudioSys.sfx('confirm'); return; }
        m.msg = 'Key item. Can\'t use.'; m.msgT = 1;
      }
    } else if (m.pane === 'useOn' || m.pane === 'equip') {
      if (pressed('up')) { m.memberIndex = (m.memberIndex + G.party.length - 1) % G.party.length; window.AudioSys.sfx('select'); }
      if (pressed('down')) { m.memberIndex = (m.memberIndex + 1) % G.party.length; window.AudioSys.sfx('select'); }
      if (pressed('cancel')) { m.pane = 'items'; return; }
      if (pressed('confirm')) {
        const slot = G.inventory[m.itemIndex];
        const def = W.ITEMS[slot.id];
        const target = G.party[m.memberIndex];
        if (def.kind === 'revive') {
          if (target.hp > 0) { m.msg = target.name + ' isn\'t KO\'d!'; m.msgT = 1.2; return; }
          target.hp = Math.round(target.maxhp * def.heal);
        } else if (def.kind === 'heal') {
          if (target.hp <= 0 || target.hp >= target.maxhp) { m.msg = 'No effect on ' + target.name + '.'; m.msgT = 1.2; return; }
          target.hp = Math.min(target.maxhp, target.hp + def.heal);
        } else if (def.kind === 'ppheal') {
          if (target.hp >= target.maxhp && target.pp >= target.maxpp) { m.msg = 'No effect on ' + target.name + '.'; m.msgT = 1.2; return; }
          target.hp = Math.min(target.maxhp, target.hp + def.heal);
          target.pp = Math.min(target.maxpp, target.pp + def.pp);
        } else if (def.kind === 'weapon') {
          if (def.who !== 'any' && def.who !== target.id) { m.msg = def.name + ' isn\'t for ' + target.name + '.'; m.msgT = 1.2; return; }
          const old = target.weapon;
          target.weapon = slot.id;
          if (old) addItem(old);
          recalc(target);
          m.msg = target.name + ' equipped ' + def.name + '!';
        } else if (def.kind === 'armor') {
          const old = target.armor;
          target.armor = slot.id;
          if (old) addItem(old);
          recalc(target);
          m.msg = target.name + ' equipped ' + def.name + '!';
        }
        window.AudioSys.sfx('heal');
        slot.count--;
        if (slot.count <= 0) G.inventory.splice(m.itemIndex, 1);
        m.itemIndex = Math.min(m.itemIndex, G.inventory.length - 1);
        if (m.itemIndex < 0) m.itemIndex = 0;
        m.msgT = 1.2;
        m.pane = 'items';
      }
    }
  }

  function updateDialog(dt) {
    const d = G.dialog;
    if (!d) return;
    const page = d.pages[d.i];
    if (d.chars < page.text.length) {
      d.chars += dt * 45;
      if (pressed('confirm')) d.chars = page.text.length;
    } else if (pressed('confirm')) {
      window.AudioSys.sfx('select');
      d.i++;
      d.chars = 0;
      if (d.i >= d.pages.length) {
        G.dialog = null;
        if (d.cb) d.cb();
      }
    }
  }

  function updateTrain(dt) {
    const t = G.train;
    t.t += dt;
    if (!t.done) {
      const page = t.pages[t.pi];
      if (t.chars < page.text.length) {
        t.chars += dt * 45;
        if (pressed('confirm')) t.chars = page.text.length;
      } else if (pressed('confirm')) {
        window.AudioSys.sfx('select');
        t.pi++;
        t.chars = 0;
        if (t.pi >= t.pages.length) { t.done = true; t.departT = 1.2; }
      }
    } else {
      t.departT -= dt;
      if (t.departT <= 0) {
        const to = t.cfg.to;
        G.train = null;
        warpTo(to.map, to.x, to.y, to.dir);
        if (G.cutscene) advanceCutscene();
        else G.mode = 'over';
      }
    }
  }

  function updateCutscene(dt) {
    const c = G.cutscene;
    if (c && c.waiting) {
      c.waitT -= dt;
      if (c.waitT <= 0) { c.waiting = false; advanceCutscene(); }
    }
  }

  function update(dt) {
    G.time += dt;
    window.AudioSys.update();
    if (G.mode === 'title') {
      const opts = localStorage.getItem('nathan_trip_save') ? 2 : 1;
      if (pressed('up') || pressed('down')) { G.titleIndex = (G.titleIndex + 1) % opts; window.AudioSys.sfx('select'); }
      if (pressed('confirm')) {
        window.AudioSys.sfx('confirm');
        if (G.titleIndex === 1 && opts === 2) {
          if (loadGame()) { G.mode = 'over'; window.AudioSys.play(G.currentMapMusic || 'town'); }
        } else {
          newGame();
        }
      }
      return;
    }
    if (G.mode === 'gameover') {
      const opts = localStorage.getItem('nathan_trip_save') ? 2 : 1;
      if (pressed('up') || pressed('down')) { G.gameoverIndex = (G.gameoverIndex + 1) % opts; window.AudioSys.sfx('select'); }
      if (pressed('confirm')) {
        window.AudioSys.sfx('confirm');
        if (G.gameoverIndex === 0 && opts === 2 && loadGame()) { G.mode = 'over'; window.AudioSys.play(G.currentMapMusic || 'town'); }
        else { G.mode = 'title'; G.titleIndex = 0; window.AudioSys.play('title'); }
      }
      return;
    }
    if (G.mode === 'credits') {
      G.creditsT += dt;
      if (pressed('confirm') && G.creditsT > 2) {
        G.mode = 'title';
        G.titleIndex = 0;
        window.AudioSys.play('title');
      }
      return;
    }
    if (G.dialog) { updateDialog(dt); return; }
    if (G.mode === 'over') updateOver(dt);
    else if (G.mode === 'cutscene') { updateOver(dt); updateCutscene(dt); }
    else if (G.mode === 'menu') updateMenu(dt);
    else if (G.mode === 'shop') updateShop(dt);
    else if (G.mode === 'train') updateTrain(dt);
    else if (G.mode === 'battle' && G.battle) window.updateBattle(G.battle, dt, held, pressed);
  }

  function newGame() {
    G.party = [newMember('nathan')];
    G.inventory = [{ id: 'orangeSlices', count: 3 }, { id: 'sportsDrink', count: 1 }];
    G.cash = 50;
    G.flags = {};
    warpTo('home', 2, 1, 'down');
    G.mode = 'over';
    startCutscene(CUTSCENES.intro);
  }

  function townExitEvent() {
    if (G.mapName === 'town1' && !G.flags.introDone) {
      startCutscene([
        { say: [
          { who: 'Mateo', text: 'Nathan! Over here! I stretched twice already. TWICE. I\'m ready for anything.' },
          { who: 'Jimmy', text: 'And I\'m ready too! My mom says I have to make a real friend this summer. So, you know. You\'re it.' },
          { who: 'Jimmy', text: 'Besides, you\'d be helpless without me. I brought a fishing rod, a net, and a second fishing rod.' },
          { who: 'Nathan', text: 'Then it\'s official: Nathan, Mateo, and Jimmy versus Bruiser Bruce. For the Train Pass! For the summer trip!' },
          { who: 'Mateo', text: 'For the incline!' }
        ] },
        { do: () => {
          G.flags.introDone = true;
          if (!G.party.some(m => m.id === 'mateo')) G.party.push(newMember('mateo'));
          if (!G.party.some(m => m.id === 'jimmy')) G.party.push(newMember('jimmy'));
          resetTrail();
          const kid = (map().npcs || []).find(n => n.id === 'kid1');
          (map().npcs || []).forEach(n => { if (n.id === 'townmateo' || n.id === 'townjimmy') n.gone = true; });
        } }
      ]);
    }
  }

  const oldOnStep = onStep;
  onStep = function () {
    if (G.mapName === 'town1' && !G.flags.introDone) { townExitEvent(); return; }
    oldOnStep();
  };

  function drawTile(ch, x, y, sx, sy) {
    const base = (W.TILES[ch] || W.TILES['.']).c;
    ctx.fillStyle = base;
    ctx.fillRect(sx, sy, 16, 16);
    const t = G.time;
    switch (ch) {
      case 't':
        ctx.fillStyle = '#5a3a1a';
        ctx.fillRect(sx + 6, sy + 9, 4, 6);
        ctx.fillStyle = '#2a7e34';
        ctx.beginPath(); ctx.arc(sx + 8, sy + 6, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3a9e44';
        ctx.beginPath(); ctx.arc(sx + 6, sy + 4, 3, 0, Math.PI * 2); ctx.fill();
        break;
      case 'p':
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        ctx.fillRect(sx + 3, sy + 5, 2, 2); ctx.fillRect(sx + 10, sy + 11, 2, 2);
        break;
      case 'h':
        ctx.fillStyle = '#b8a078';
        ctx.fillRect(sx, sy, 16, 2);
        ctx.fillStyle = '#5aa0d8';
        ctx.fillRect(sx + 3, sy + 4, 4, 4);
        ctx.fillRect(sx + 9, sy + 4, 4, 4);
        break;
      case 'r':
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        for (let i = 0; i < 4; i++) ctx.fillRect(sx, sy + i * 4 + 3, 16, 1);
        break;
      case 'w':
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fillRect(sx + ((x * 5 + Math.floor(t * 6)) % 12), sy + 4 + (y % 2) * 6, 4, 1);
        break;
      case 's':
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        ctx.fillRect(sx + (x * 7 % 13), sy + (y * 5 % 13), 2, 1);
        break;
      case 'c':
        ctx.fillStyle = '#2a7838';
        ctx.fillRect(sx + 6, sy + 3, 4, 12);
        ctx.fillRect(sx + 2, sy + 6, 4, 2);
        ctx.fillRect(sx + 10, sy + 8, 4, 2);
        break;
      case 'm':
        ctx.fillStyle = '#6e6052';
        ctx.fillRect(sx + 2, sy + 4, 12, 10);
        ctx.fillStyle = '#9a8c7a';
        ctx.fillRect(sx + 4, sy + 2, 8, 6);
        break;
      case 'T':
        ctx.fillStyle = '#4a3a2a';
        ctx.fillRect(sx, sy + 6, 16, 1);
        ctx.fillRect(sx, sy + 10, 16, 1);
        ctx.fillStyle = '#8a8a9a';
        ctx.fillRect(sx + 2, sy + 4, 2, 8);
        ctx.fillRect(sx + 10, sy + 4, 2, 8);
        break;
      case 'S':
        ctx.fillStyle = '#6a4a28';
        ctx.fillRect(sx + 7, sy + 8, 2, 7);
        ctx.fillStyle = '#c8a868';
        ctx.fillRect(sx + 2, sy + 2, 12, 7);
        ctx.fillStyle = '#4a3218';
        ctx.fillRect(sx + 4, sy + 4, 8, 1);
        ctx.fillRect(sx + 4, sy + 6, 6, 1);
        break;
      case 'x':
        ctx.fillStyle = '#6a4a28';
        ctx.fillRect(sx + 7, sy + 2, 2, 12);
        ctx.fillRect(sx, sy + 6, 16, 2);
        break;
      case 'f':
        ctx.fillStyle = 'rgba(0,0,0,0.05)';
        ctx.fillRect(sx + (x * 3 % 12), sy + (y * 7 % 12), 3, 2);
        break;
      case 'W':
        ctx.fillStyle = '#8a7050';
        ctx.fillRect(sx, sy + 12, 16, 4);
        break;
      case 'C':
        ctx.fillStyle = '#6a4222';
        ctx.fillRect(sx, sy + 2, 16, 10);
        ctx.fillStyle = '#a87848';
        ctx.fillRect(sx, sy + 2, 16, 3);
        break;
      case 'n':
        ctx.fillStyle = '#6a4222';
        ctx.fillRect(sx, sy + 2, 16, 10);
        break;
      case 'B':
        ctx.fillStyle = '#c84040';
        ctx.fillRect(sx + 2, sy, 12, 14);
        ctx.fillStyle = '#f0f0f0';
        ctx.fillRect(sx + 3, sy + 1, 10, 5);
        break;
      case 'b':
        ctx.fillStyle = '#5a3a1a';
        ctx.fillRect(sx, sy, 16, 16);
        ctx.fillStyle = ['#d83030', '#3050c8', '#28a048'][x % 3];
        ctx.fillRect(sx + 2, sy + 3, 4, 6);
        ctx.fillRect(sx + 8, sy + 3, 4, 6);
        break;
      case 'A':
        ctx.fillStyle = '#8a7a60';
        ctx.fillRect(sx, sy, 16, 3);
        break;
      case 'R':
      case 'G':
        ctx.fillStyle = '#b0a020';
        ctx.fillRect(sx, sy + 4, 16, 3);
        ctx.fillRect(sx, sy + 10, 16, 3);
        ctx.fillStyle = '#d8d040';
        ctx.fillRect(sx + 2, sy + 2, 3, 12);
        ctx.fillRect(sx + 11, sy + 2, 3, 12);
        break;
      case 'D':
        ctx.fillStyle = '#8a6838';
        ctx.fillRect(sx, sy + 7, 16, 2);
        ctx.fillRect(sx, sy + 13, 16, 2);
        break;
      case 'M':
      case 'L':
      case 'd':
        ctx.fillStyle = '#2a1a0a';
        ctx.fillRect(sx + 3, sy + 4, 10, 12);
        break;
      case 'E':
        ctx.fillStyle = '#8a6a3a';
        ctx.fillRect(sx + 2, sy + 2, 12, 12);
        break;
      case 'V':
        ctx.fillStyle = '#6a6a8a';
        ctx.fillRect(sx, sy, 16, 16);
        break;
    }
    if (ch === ',' || ch === '.') {
      ctx.fillStyle = 'rgba(0,0,0,0.05)';
      ctx.fillRect(sx + ((x * 3 + y * 5) % 13), sy + ((x * 7 + y * 3) % 13), 2, 2);
    }
  }

  function drawMap() {
    const m = map();
    const viewW = 16, viewH = 14;
    let camX = G.player.px - viewW / 2 + 0.5;
    let camY = G.player.py - viewH / 2 + 0.5;
    const mw = m.rows[0].length, mh = m.rows.length;
    camX = Math.max(0, Math.min(mw - viewW, camX));
    camY = Math.max(0, Math.min(mh - viewH, camY));
    const startX = Math.floor(camX), startY = Math.floor(camY);
    const offX = Math.round((camX - startX) * 16), offY = Math.round((camY - startY) * 16);
    for (let ty = 0; ty <= viewH; ty++) {
      for (let tx = 0; tx <= viewW; tx++) {
        const mx = startX + tx, my = startY + ty;
        if (my >= mh || mx >= mw) { ctx.fillStyle = '#000'; ctx.fillRect(tx * 16 - offX, ty * 16 - offY, 16, 16); continue; }
        drawTile(m.rows[my][mx], mx, my, tx * 16 - offX, ty * 16 - offY);
      }
    }
    const toScreen = (wx, wy) => [Math.round(wx * 16 - camX * 16), Math.round(wy * 16 - camY * 16)];
    const drawables = [];
    (m.npcs || []).forEach(n => { if (!n.gone) drawables.push({ y: n.y, draw: () => { const [sx, sy] = toScreen(n.x, n.y); window.Sprites.drawSprite(ctx, n.sprite, sx + 2, sy - 2, { frame: Math.floor(G.time * 2) % 2, flip: n.dir === 'left' }); } }); });
    G.swirls.forEach(s => drawables.push({ y: s.y, draw: () => { const [sx, sy] = toScreen(s.x, s.y); window.Sprites.drawSwirl(ctx, sx + 8, sy + 8, s.t, worldSwirlColor()); } }));
    G.party.forEach((mem, i) => {
      let fx, fy;
      if (i === 0) { fx = G.player.moving ? G.player.px + (G.player.x - G.player.px) * G.player.t : G.player.x; fy = G.player.moving ? G.player.py + (G.player.y - G.player.py) * G.player.t : G.player.y; }
      else {
        const t = trailPos(i);
        fx = t.x; fy = t.y;
      }
      drawables.push({ y: fy, draw: () => {
        const [sx, sy] = toScreen(fx, fy);
        const frame = G.player.moving ? Math.floor(G.time * 8) % 2 : Math.floor(G.time * 2) % 2;
        window.Sprites.drawSprite(ctx, mem.sprite, sx + 2, sy - 2, { frame, flip: G.player.dir === 'left' });
      } });
    });
    drawables.sort((a, b) => a.y - b.y).forEach(d => d.draw());
  }

  function worldSwirlColor() {
    return { town1: '#ffd0f0', canyon: '#ffe0a0', harbor: '#a0e0ff' }[G.mapName] || '#fff';
  }

  function txt(s, x, y, scale) {
    window.Px.draw(ctx, s, x, y - 7 * (scale || 1), ctx.fillStyle, scale);
  }

  function drawTextBox(pages, i, chars) {
    const page = pages[i];
    ctx.fillStyle = '#101018';
    ctx.fillRect(4, 152, 248, 68);
    ctx.strokeStyle = '#c8c8e0';
    ctx.strokeRect(5.5, 153.5, 245, 65);
    if (page.who) {
      ctx.fillStyle = '#ffe040';
      txt(page.who, 12, 160);
    }
    ctx.fillStyle = '#fff';
    wrapText(page.text.slice(0, Math.floor(chars)), 12, page.who ? 172 : 162, 232, 12);
    if (chars >= page.text.length && Math.floor(G.time * 3) % 2 === 0) {
      ctx.fillStyle = '#ffe040';
      for (let r = 0; r < 4; r++) ctx.fillRect(242 + r, 199 + r * 2, 8 - r * 2, 2);
    }
  }

  function wrapText(text, x, y, maxW, lh) {
    if (!text) return;
    const P = window.Px;
    const words = String(text).split(' ');
    let line = '', yy = y;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (P.width(test) > maxW) { P.draw(ctx, line, x, yy - 7, ctx.fillStyle); line = w; yy += lh; }
      else line = test;
    }
    if (line) P.draw(ctx, line, x, yy - 7, ctx.fillStyle);
  }

  function drawOver() {
    drawMap();
    if (G.dialog) drawTextBox(G.dialog.pages, G.dialog.i, G.dialog.chars);
  }

  function drawMenu() {
    drawOver();
    ctx.fillStyle = '#101018';
    ctx.fillRect(20, 20, 216, 184);
    ctx.strokeStyle = '#c8c8e0';
    ctx.strokeRect(21.5, 21.5, 213, 181);
    ctx.fillStyle = '#ffe040';
    txt('MENU', 30, 28);
    ctx.fillStyle = '#fff';
    txt('$' + G.cash, 190, 28);
    G.party.forEach((m, i) => {
      const y = 40 + i * 30;
      ctx.fillStyle = m.hp > 0 ? '#fff' : '#888';
      txt(m.name + '  Lv' + m.level, 30, y);
      txt('HP ' + m.hp + '/' + m.maxhp + '  FO ' + m.pp + '/' + m.maxpp, 30, y + 10);
      txt('ATK ' + (m.atk + m.weaponAtk) + ' DEF ' + (m.def + m.armorDef) + ' SPD ' + m.spd, 30, y + 20);
    });
    if (G.menu.pane === 'main') {
      ['Goods', 'Save', 'Close'].forEach((s, i) => {
        ctx.fillStyle = G.menu.index === i ? '#ffe040' : '#fff';
        txt((G.menu.index === i ? '> ' : '  ') + s, 150, 44 + i * 12);
      });
    } else if (G.menu.pane === 'items') {
      ctx.fillStyle = '#ffe040';
      txt('GOODS', 150, 40);
      G.inventory.slice(0, 8).forEach((slot, i) => {
        ctx.fillStyle = G.menu.itemIndex === i ? '#ffe040' : '#fff';
        txt(W.ITEMS[slot.id].name.slice(0, 12) + ' x' + slot.count, 150, 52 + i * 11);
      });
      if (G.inventory[G.menu.itemIndex]) {
        ctx.fillStyle = '#8a8aa8';
        wrapText(W.ITEMS[G.inventory[G.menu.itemIndex].id].desc, 150, 150, 80, 10);
      }
    } else if (G.menu.pane === 'useOn' || G.menu.pane === 'equip') {
      ctx.fillStyle = '#ffe040';
      txt(G.menu.pane === 'equip' ? 'EQUIP ON:' : 'USE ON:', 150, 40);
      G.party.forEach((m, i) => {
        ctx.fillStyle = G.menu.memberIndex === i ? '#ffe040' : '#fff';
        txt((G.menu.memberIndex === i ? '> ' : '  ') + m.name, 150, 52 + i * 12);
      });
    }
    if (G.menu.msg) {
      ctx.fillStyle = '#000';
      ctx.fillRect(40, 180, 176, 14);
      ctx.fillStyle = '#ffe040';
      txt(G.menu.msg, 48, 184);
    }
  }

  function drawShop() {
    drawOver();
    const s = G.shop;
    ctx.fillStyle = '#101018';
    ctx.fillRect(24, 30, 208, 164);
    ctx.strokeStyle = '#c8c8e0';
    ctx.strokeRect(25.5, 31.5, 205, 161);
    ctx.fillStyle = '#ffe040';
    txt('SHOP', 34, 40);
    ctx.fillStyle = '#fff';
    txt('$' + G.cash, 180, 40);
    s.items.forEach((id, i) => {
      const it = W.ITEMS[id];
      ctx.fillStyle = s.index === i ? '#ffe040' : '#fff';
      txt((s.index === i ? '> ' : '  ') + it.name.slice(0, 16), 34, 54 + i * 12);
      ctx.fillStyle = G.cash >= it.price ? '#8a8aa8' : '#c05050';
      txt('$' + it.price, 190, 54 + i * 12);
    });
    const sel = W.ITEMS[s.items[s.index]];
    ctx.fillStyle = '#8a8aa8';
    wrapText(sel.desc, 34, 160, 180, 10);
    if (s.msg) {
      ctx.fillStyle = '#000';
      ctx.fillRect(50, 174, 156, 14);
      ctx.fillStyle = '#ffe040';
      txt(s.msg, 58, 178);
    }
  }

  function drawTitle() {
    const t = G.time;
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, 256, 224);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = ['#2a1a5e', '#4a2a8e', '#6a3a9e', '#8e4ab0', '#b058c8'][i];
      ctx.beginPath();
      ctx.moveTo(0, 224);
      for (let x = 0; x <= 256; x += 8) ctx.lineTo(x, 150 + i * 16 + Math.sin(x / 24 + t * 1.5 + i) * 7);
      ctx.lineTo(256, 224);
      ctx.fill();
    }
    window.Sprites.drawSprite(ctx, 'nathan', 40, 96, { frame: Math.floor(t * 2) % 2 });
    window.Sprites.drawSprite(ctx, 'mateo', 120, 96, { frame: Math.floor(t * 2 + 1) % 2 });
    window.Sprites.drawSprite(ctx, 'jimmy', 200, 96, { frame: Math.floor(t * 2) % 2, flip: true });
    ctx.fillStyle = '#ffe040';
    txt("NATHAN'S TRIP", 50, 40, 2);
    ctx.fillStyle = '#fff';
    txt('- THREE WORLDS -', 77, 62);
    const hasSave = !!localStorage.getItem('nathan_trip_save');
    const opts = hasSave ? ['New Game', 'Continue'] : ['New Game'];
    opts.forEach((o, i) => {
      ctx.fillStyle = G.titleIndex === i ? '#ffe040' : '#fff';
      txt((G.titleIndex === i ? '> ' : '  ') + o, 92, 150 + i * 14);
    });
    ctx.fillStyle = '#8a8aa8';
    txt('Press Z or ENTER', 84, 200);
  }

  function drawGameover() {
    ctx.fillStyle = '#100408';
    ctx.fillRect(0, 0, 256, 224);
    ctx.fillStyle = '#c04040';
    txt('GAME OVER?', 68, 80, 2);
    ctx.fillStyle = '#8a8aa8';
    txt("NATHAN'S TEAM WAS CARRIED OFF THE FIELD", 8, 104);
    const hasSave = !!localStorage.getItem('nathan_trip_save');
    const opts = hasSave ? ['Continue from last save', 'Back to title'] : ['Back to title'];
    opts.forEach((o, i) => {
      ctx.fillStyle = G.gameoverIndex === i ? '#ffe040' : '#fff';
      txt((G.gameoverIndex === i ? '> ' : '  ') + o, 60, 140 + i * 14);
    });
  }

  function drawTrainScene() {
    const t = G.train;
    const time = t.t;
    const scroll = time * 60;
    ctx.fillStyle = '#78b8e8';
    ctx.fillRect(0, 0, 256, 120);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) {
      const cx = (i * 90 - scroll * 0.4) % 320 - 30;
      ctx.fillRect(cx, 20 + (i % 2) * 18, 30, 8);
      ctx.fillRect(cx + 8, 14 + (i % 2) * 18, 20, 8);
    }
    ctx.fillStyle = '#4a9e4a';
    ctx.fillRect(0, 120, 256, 60);
    ctx.fillStyle = '#3a7e3e';
    for (let i = 0; i < 10; i++) {
      const cx = (i * 40 - scroll) % 300 - 20;
      ctx.beginPath(); ctx.arc(cx, 130 + (i % 3) * 14, 10, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#5a4a3a';
    ctx.fillRect(0, 178, 256, 46);
    ctx.fillStyle = '#3a2e20';
    ctx.fillRect(0, 180, 256, 3);
    ctx.fillRect(0, 196, 256, 3);
    ctx.fillStyle = '#8a8a9a';
    for (let i = 0; i < 20; i++) ctx.fillRect((i * 20 - scroll % 20 + 20) % 276 - 10, 178, 3, 46);
    const trainX = t.done ? 20 - (1.2 - t.departT) * 160 : 20 + Math.sin(time * 2) * 1.5;
    ctx.fillStyle = '#c83030';
    ctx.fillRect(trainX, 148, 130, 30);
    ctx.fillStyle = '#e0e0e0';
    ctx.fillRect(trainX + 8, 154, 24, 14);
    ctx.fillRect(trainX + 40, 154, 24, 14);
    ctx.fillRect(trainX + 72, 154, 24, 14);
    ctx.fillStyle = '#101018';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(trainX + 16 + i * 32, 180, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#c83030';
    ctx.beginPath(); ctx.moveTo(trainX + 130, 148); ctx.lineTo(trainX + 146, 140); ctx.lineTo(trainX + 130, 148); ctx.lineTo(trainX + 130, 168); ctx.lineTo(trainX + 142, 172); ctx.lineTo(trainX + 130, 172); ctx.fill();
    ctx.fillStyle = 'rgba(200,200,200,0.7)';
    for (let i = 0; i < 3; i++) {
      const p = (time * 30 + i * 20) % 60;
      ctx.beginPath();
      ctx.arc(trainX + 140 + p * 0.5, 135 - p, 4 + p * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    const page = t.pages[Math.min(t.pi, t.pages.length - 1)];
    if (!t.done) drawTrainDialog(page, t.chars);
  }

  function drawTrainDialog(page, chars) {
    ctx.fillStyle = '#101018';
    ctx.fillRect(4, 152, 248, 68);
    ctx.strokeStyle = '#c8c8e0';
    ctx.strokeRect(5.5, 153.5, 245, 65);
    ctx.fillStyle = '#fff';
    wrapText(page.text.slice(0, Math.floor(chars)), 12, page.who ? 172 : 162, 232, 12);
  }

  function drawCredits() {
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, 256, 224);
    const t = G.creditsT;
    const lines = [
      'NATHAN\'S TRIP', '',
      'THREE WORLDS', '',
      '', '',
      'Starring', '',
      'NATHAN - Quarterback of Destiny', '',
      'MATEO - Cross Country Machine', '',
      'JIMMY - Best Fisherman on Earth', '',
      'and eventually, the Sea', '',
      '', '',
      'Bruiser Bruce - now a theater kid', '',
      'Rustler Rex - legit business owner', '',
      'The Angler King - fired', '',
      'King Ti-Ti - very good dog', '',
      '', '',
      'Orange slices provided by', '',
      'Team Mom', '',
      '', '',
      'THE END', '',
      '', '',
      'Thanks for playing!'
    ];
    lines.forEach((l, i) => {
      const y = 230 - t * 18 + i * 14;
      if (y > -10 && y < 230) {
        ctx.fillStyle = l === 'THE END' ? '#ffe040' : '#fff';
        txt(l, Math.round(128 - window.Px.width(l) / 2), y);
      }
    });
    if (t > 2) {
      ctx.fillStyle = '#8a8aa8';
      txt('Press Z', 110, 210);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, 256, 224);
    if (G.mode === 'title') drawTitle();
    else if (G.mode === 'gameover') drawGameover();
    else if (G.mode === 'credits') drawCredits();
    else if (G.mode === 'train') drawTrainScene();
    else if (G.mode === 'battle' && G.battle) window.drawBattle(G.battle, ctx);
    else if (G.mode === 'menu') drawMenu();
    else if (G.mode === 'shop') drawShop();
    else drawOver();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    for (const k in just) just[k] = false;
    requestAnimationFrame(loop);
  }

  window.AudioSys.play('title');
  G.mode = 'title';
  requestAnimationFrame(loop);
})();
