(function () {
  const W = window.WORLD;

  function makeEnemy(id) {
    const t = W.ENEMIES[id];
    return {
      id, name: t.name, hp: t.hp, maxhp: t.hp, hpDisp: t.hp,
      atk: t.atk, def: t.def, spd: t.spd, xp: t.xp, cash: t.cash,
      art: t.art, boss: !!t.boss, skills: t.skills || [], alive: true,
      flash: 0, ox: 0, oy: 0
    };
  }

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function chance(p) { return Math.random() < p; }

  function calcDamage(atkTotal, defTotal, power) {
    if (chance(1 / 16)) return { miss: true };
    const smash = chance(1 / 16);
    let d = (atkTotal * power - defTotal * 0.9) * rnd(0.85, 1.15);
    if (smash) d *= 2;
    d = Math.max(1, Math.round(d));
    return { dmg: d, smash };
  }

  window.startBattle = function (party, enemyIds, opts, onEnd) {
    opts = opts || {};
    const enemies = enemyIds.map(makeEnemy);
    const b = {
      party, enemies, onEnd, opts,
      phase: 'msg',
      messages: [],
      msgTimer: 0,
      menuIndex: 0,
      subIndex: 0,
      memberIndex: -1,
      actions: [],
      order: [],
      target: 0,
      spdBuff: 0,
      t: 0,
      shake: 0,
      bg: opts.bg || ['#1a1440', '#2a1a5e', '#4a2a8e'],
      pendingResolve: false
    };
    b.messages.push(opts.introMsg || ('Here come' + (enemies.length > 1 ? ' the enemies!' : 's ' + enemies[0].name + '!')));
    b.messages.push('');
    return b;
  };

  window.updateBattle = function (b, dt, keys, pressed) {
    b.t += dt;
    if (b.shake > 0) b.shake = Math.max(0, b.shake - dt * 30);
    b.enemies.forEach(e => {
      if (e.flash > 0) e.flash -= dt;
      e.hpDisp += Math.max((e.hp - e.hpDisp) * dt * 4, e.hp < e.hpDisp ? -dt * 12 : 0);
      if (Math.abs(e.hpDisp - e.hp) < 0.5) e.hpDisp = e.hp;
      e.ox = Math.sin(b.t * 2 + e.xp) * 2;
      e.oy = Math.cos(b.t * 1.7 + e.cash) * 2;
    });
    b.party.forEach(m => {
      if (m.hpDisp === undefined) m.hpDisp = m.hp;
      const diff = m.hp - m.hpDisp;
      if (Math.abs(diff) > 0.5) m.hpDisp += Math.sign(diff) * Math.min(Math.abs(diff), Math.max(6, m.maxhp * 0.5) * dt);
      else m.hpDisp = m.hp;
    });

    if (b.phase === 'msg') {
      b.msgTimer -= dt;
      if (b.msgTimer <= 0 || pressed('confirm')) {
        if (b.messages.length) {
          b.messages.shift();
          b.msgTimer = 0.7;
          if (b.messages.length === 0) {
            if (b.pendingResolve) { startResolve(b); }
            else if (b.pendingPhase === 'win') { b.phase = 'win'; }
            else if (b.pendingPhase === 'lose') { b.phase = 'lose'; }
            else if (b.pendingPhase === 'ran') { finish(b, 'ran'); return; }
            else startMenu(b, Math.max(0, b.memberIndex));
          }
        }
      }
      return;
    }

    if (b.phase === 'menu') {
      if (pressed('up')) { b.menuIndex = (b.menuIndex + 3) % 4; window.AudioSys.sfx('select'); }
      if (pressed('down')) { b.menuIndex = (b.menuIndex + 1) % 4; window.AudioSys.sfx('select'); }
      if (pressed('confirm')) {
        window.AudioSys.sfx('confirm');
        const m = b.party[b.memberIndex];
        if (b.menuIndex === 0) { b.target = firstAliveEnemy(b); b.phase = 'target'; b.targetMode = 'enemy'; b.targetAction = { kind: 'fight' }; }
        else if (b.menuIndex === 1) { b.subIndex = 0; b.phase = 'focus'; }
        else if (b.menuIndex === 2) { b.subIndex = 0; b.phase = 'goods'; }
        else tryRun(b);
      }
      return;
    }

    if (b.phase === 'focus') {
      const m = b.party[b.memberIndex];
      const list = m.focus.filter(f => m.level >= f.lvl);
      if (pressed('up')) { b.subIndex = (b.subIndex + list.length - 1) % list.length; window.AudioSys.sfx('select'); }
      if (pressed('down')) { b.subIndex = (b.subIndex + 1) % list.length; window.AudioSys.sfx('select'); }
      if (pressed('cancel')) { b.phase = 'menu'; return; }
      if (pressed('confirm')) {
        const f = list[b.subIndex];
        if (m.pp < f.pp) { window.AudioSys.sfx('cancel'); b.messages = ['Not enough Focus for ' + f.name + '!']; b.phase = 'msg'; b.msgTimer = 1; b.pendingPhase = 'menu'; return; }
        window.AudioSys.sfx('confirm');
        if (f.type === 'heal') { b.target = firstAliveParty(b, b.memberIndex); b.phase = 'target'; b.targetMode = 'ally'; b.targetAction = { kind: 'focus', focus: f }; }
        else if (f.type === 'healAll' || f.type === 'all' || f.type === 'buff') { commitAction(b, { kind: 'focus', focus: f, member: b.memberIndex }); nextMemberOrResolve(b); }
        else { b.target = firstAliveEnemy(b); b.phase = 'target'; b.targetMode = 'enemy'; b.targetAction = { kind: 'focus', focus: f }; }
      }
      return;
    }

    if (b.phase === 'goods') {
      const items = window.G.inventory.filter(it => it.count > 0 && isBattleUsable(it.id));
      if (!items.length) { b.messages = ['No usable items!']; b.phase = 'msg'; b.msgTimer = 1; b.pendingPhase = 'menu'; return; }
      if (pressed('up')) { b.subIndex = (b.subIndex + items.length - 1) % items.length; window.AudioSys.sfx('select'); }
      if (pressed('down')) { b.subIndex = (b.subIndex + 1) % items.length; window.AudioSys.sfx('select'); }
      if (pressed('cancel')) { b.phase = 'menu'; return; }
      if (pressed('confirm')) {
        window.AudioSys.sfx('confirm');
        const it = items[b.subIndex];
        if (!it) { b.phase = 'menu'; return; }
        const def = W.ITEMS[it.id];
        if (def.kind === 'revive') { b.target = firstAliveParty(b, -1, true); b.phase = 'target'; b.targetMode = 'allyDead'; b.targetAction = { kind: 'item', itemId: it.id, invIndex: window.G.inventory.indexOf(it) }; }
        else if (def.kind === 'heal' || def.kind === 'ppheal') { b.target = firstAliveParty(b, b.memberIndex); b.phase = 'target'; b.targetMode = 'ally'; b.targetAction = { kind: 'item', itemId: it.id, invIndex: window.G.inventory.indexOf(it) }; }
        else { b.phase = 'menu'; }
      }
      return;
    }

    if (b.phase === 'target') {
      const list = b.targetMode === 'enemy' ? b.enemies.filter(e => e.alive) : b.party.filter(m => b.targetMode === 'allyDead' ? m.hp <= 0 : m.hp > 0);
      if (pressed('up') || pressed('left')) { b.target = (b.target + list.length - 1) % list.length; window.AudioSys.sfx('select'); }
      if (pressed('down') || pressed('right')) { b.target = (b.target + 1) % list.length; window.AudioSys.sfx('select'); }
      if (pressed('cancel')) { b.phase = 'menu'; return; }
      if (pressed('confirm')) {
        window.AudioSys.sfx('confirm');
        const tgt = list[b.target];
        const a = b.targetAction;
        a.member = b.memberIndex;
        if (b.targetMode === 'enemy') a.targetEnemy = b.enemies.indexOf(tgt);
        else a.targetAlly = b.party.indexOf(tgt);
        commitAction(b, a);
        nextMemberOrResolve(b);
      }
      return;
    }

    if (b.phase === 'resolve') {
      b.msgTimer -= dt;
      if (b.msgTimer <= 0 || pressed('confirm')) stepResolve(b);
      return;
    }

    if (b.phase === 'win') {
      if (pressed('confirm')) {
        b.pendingPhase = null;
        finish(b, 'win');
      }
      return;
    }
    if (b.phase === 'lose') {
      if (pressed('confirm')) finish(b, 'lose');
      return;
    }
  };

  function isBattleUsable(id) {
    const d = W.ITEMS[id];
    return d && (d.kind === 'heal' || d.kind === 'ppheal' || d.kind === 'revive');
  }
  function firstAliveEnemy(b) {
    for (let i = 0; i < b.enemies.length; i++) if (b.enemies[i].alive) return i;
    return 0;
  }
  function firstAliveParty(b, notIdx, dead) {
    for (let i = 0; i < b.party.length; i++) {
      if (i === notIdx && !dead) continue;
      if (dead ? b.party[i].hp <= 0 : b.party[i].hp > 0) return i;
    }
    return 0;
  }

  function startMenu(b, idx) {
    b.phase = 'menu';
    b.menuIndex = 0;
    b.memberIndex = idx;
    while (idx < b.party.length && b.party[idx].hp <= 0) idx++;
    if (idx >= b.party.length) { startResolve(b); return; }
    b.memberIndex = idx;
  }

  function nextMemberOrResolve(b) {
    let idx = b.memberIndex + 1;
    while (idx < b.party.length && b.party[idx].hp <= 0) idx++;
    if (idx >= b.party.length) startResolve(b);
    else { b.phase = 'menu'; b.menuIndex = 0; b.memberIndex = idx; }
  }

  function commitAction(b, a) {
    b.actions.push(a);
  }

  function tryRun(b) {
    if (b.enemies.some(e => e.boss)) {
      b.messages = ["You can't run from this one!"];
      b.phase = 'msg'; b.msgTimer = 1; b.pendingPhase = 'menu';
      return;
    }
    const pAvg = b.party.filter(m => m.hp > 0).reduce((s, m) => s + m.spd, 0) / b.party.filter(m => m.hp > 0).length;
    const eAvg = b.enemies.filter(e => e.alive).reduce((s, e) => s + e.spd, 0) / b.enemies.filter(e => e.alive).length;
    if (chance(0.5 + (pAvg - eAvg) * 0.06)) {
      b.messages = ['You got away safely!'];
      b.phase = 'msg'; b.msgTimer = 1; b.pendingPhase = 'ran';
    } else {
      b.actions.push({ kind: 'ranfailed' });
      b.messages = ["Couldn't escape!"];
      b.phase = 'msg'; b.msgTimer = 1; b.pendingResolve = true;
      startResolveSoon(b);
    }
  }
  function startResolveSoon(b) { b.pendingResolve = true; }

  function startResolve(b) {
    b.pendingResolve = false;
    b.phase = 'resolve';
    b.order = [];
    b.party.forEach((m, i) => { if (m.hp > 0 && b.actions.some(a => a.member === i)) b.order.push({ side: 'party', idx: i }); });
    b.enemies.forEach((e, i) => { if (e.alive) b.order.push({ side: 'enemy', idx: i }); });
    b.order.sort((a1, a2) => {
      const s1 = a1.side === 'party' ? b.party[a1.idx].spd + b.spdBuff : a1.side === 'enemy' ? b.enemies[a1.idx].spd : 99;
      const s2 = a2.side === 'party' ? b.party[a2.idx].spd + b.spdBuff : a2.side === 'enemy' ? b.enemies[a2.idx].spd : 99;
      return s2 - s1;
    });
    b.orderIdx = 0;
    b.messages = [];
    stepResolve(b);
  }

  function aliveEnemies(b) { return b.enemies.filter(e => e.alive); }

  function stepResolve(b) {
    if (b.party.every(m => m.hp <= 0)) { b.pendingPhase = 'lose'; b.messages = ['Nathan\'s team was wiped out...']; b.phase = 'msg'; b.msgTimer = 1.2; return; }
    if (!b.enemies.some(e => e.alive)) { winBattle(b); return; }
    if (b.orderIdx >= b.order.length) { b.actions = []; startMenu(b, 0); return; }
    const o = b.order[b.orderIdx++];
    if (o.side === 'party') {
      const m = b.party[o.idx];
      if (m.hp <= 0) { stepResolve(b); return; }
      const a = b.actions.find(x => x.member === o.idx);
      if (!a || a.kind === 'ranfailed') { stepResolve(b); return; }
      doPartyAction(b, m, a);
    } else {
      const e = b.enemies[o.idx];
      if (!e.alive) { stepResolve(b); return; }
      doEnemyAction(b, e);
    }
  }

  function doPartyAction(b, m, a) {
    if (a.kind === 'fight') {
      const e = b.enemies[a.targetEnemy];
      if (!e || !e.alive) { const alt = aliveEnemies(b)[0]; if (!alt) { stepResolve(b); return; } a.targetEnemy = b.enemies.indexOf(alt); }
      const tgt = b.enemies[a.targetEnemy];
      const r = calcDamage(m.atk + m.weaponAtk, tgt.def, 1);
      if (r.miss) { b.messages = [m.name + ' swung and missed!']; }
      else {
        tgt.hp = Math.max(0, tgt.hp - r.dmg);
        tgt.flash = 0.3; b.shake = r.smash ? 8 : 4;
        window.AudioSys.sfx(r.smash ? 'smash' : 'hit');
        b.messages = [r.smash ? 'SMAAAASH! ' + m.name + ' hits ' + tgt.name + ' for ' + r.dmg + '!' : m.name + ' hits ' + tgt.name + ' for ' + r.dmg + '!'];
        if (tgt.hp <= 0) { tgt.alive = false; b.messages.push(tgt.name + ' was defeated!'); }
      }
    } else if (a.kind === 'focus') {
      const f = a.focus;
      m.pp -= f.pp;
      if (f.type === 'dmg') {
        let tgt = b.enemies[a.targetEnemy];
        if (!tgt || !tgt.alive) tgt = aliveEnemies(b)[0];
        if (!tgt) { winBattle(b); return; }
        const r = calcDamage(m.atk + m.weaponAtk * 0.5, tgt.def, f.power);
        if (r.miss) b.messages = [m.name + '\'s ' + f.name + ' missed!'];
        else {
          tgt.hp = Math.max(0, tgt.hp - r.dmg); tgt.flash = 0.3; b.shake = 6;
          window.AudioSys.sfx('smash');
          b.messages = [m.name + '\'s ' + f.name + ' hits ' + tgt.name + ' for ' + r.dmg + '!'];
          if (tgt.hp <= 0) { tgt.alive = false; b.messages.push(tgt.name + ' was defeated!'); }
        }
      } else if (f.type === 'all') {
        b.messages = [m.name + ' used ' + f.name + '!'];
        aliveEnemies(b).forEach(e => {
          const r = calcDamage(m.atk + m.weaponAtk * 0.5, e.def, f.power);
          if (!r.miss) {
            e.hp = Math.max(0, e.hp - r.dmg); e.flash = 0.3;
            b.messages.push(e.name + ' takes ' + r.dmg + '!');
            if (e.hp <= 0) { e.alive = false; b.messages.push(e.name + ' was defeated!'); }
          }
        });
        b.shake = 8;
      } else if (f.type === 'heal') {
        const t = b.party[a.targetAlly];
        if (t.hp <= 0) { b.messages = ['But ' + t.name + ' is KO\'d!']; }
        else {
          const h = Math.round(f.power + m.level * 3);
          t.hp = Math.min(t.maxhp, t.hp + h);
          window.AudioSys.sfx('heal');
          b.messages = [t.name + ' recovered ' + h + ' HP!'];
        }
      } else if (f.type === 'healAll') {
        b.messages = [m.name + ' used ' + f.name + '!'];
        b.party.forEach(t => {
          if (t.hp > 0) {
            const h = Math.round(f.power + m.level * 2);
            t.hp = Math.min(t.maxhp, t.hp + h);
            b.messages.push(t.name + ' recovered ' + h + ' HP!');
          }
        });
        window.AudioSys.sfx('heal');
      } else if (f.type === 'buff') {
        b.spdBuff += f.power;
        window.AudioSys.sfx('heal');
        b.messages = ['The team\'s speed rose!'];
      } else if (f.type === 'drain') {
        let tgt = b.enemies[a.targetEnemy];
        if (!tgt || !tgt.alive) tgt = aliveEnemies(b)[0];
        if (!tgt) { winBattle(b); return; }
        const r = calcDamage(m.atk + m.weaponAtk * 0.5, tgt.def, f.power);
        const loot = Math.min(tgt.cash, 30 + m.level * 5);
        window.G.cash += loot;
        if (r.miss) b.messages = [m.name + '\'s line came back empty!'];
        else {
          tgt.hp = Math.max(0, tgt.hp - r.dmg); tgt.flash = 0.3;
          b.messages = [m.name + ' reeled in ' + tgt.name + ' for ' + r.dmg + ' damage and $' + loot + '!'];
          if (tgt.hp <= 0) { tgt.alive = false; b.messages.push(tgt.name + ' was defeated!'); }
        }
      }
    } else if (a.kind === 'item') {
      const def = W.ITEMS[a.itemId];
      consumeItem(a.invIndex);
      if (def.kind === 'revive') {
        const t = b.party[a.targetAlly];
        t.hp = Math.round(t.maxhp * def.heal);
        window.AudioSys.sfx('heal');
        b.messages = [t.name + ' was revived!'];
      } else {
        const t = b.party[a.targetAlly];
        t.hp = Math.min(t.maxhp, t.hp + (def.heal || 0));
        if (def.pp) t.pp = Math.min(t.maxpp, t.pp + def.pp);
        window.AudioSys.sfx('heal');
        b.messages = [t.name + ' used ' + def.name + '!'];
      }
    }
    b.phase = 'resolve';
    b.msgTimer = 0.85;
    b.messages = b.messages.slice(0, 3);
    b._pendingMore = b.messages.length;
  }

  function consumeItem(invIndex) {
    if (invIndex >= 0 && window.G.inventory[invIndex]) {
      window.G.inventory[invIndex].count--;
      if (window.G.inventory[invIndex].count <= 0) window.G.inventory.splice(invIndex, 1);
    }
  }

  function doEnemyAction(b, e) {
    const living = b.party.filter(m => m.hp > 0);
    if (!living.length) return;
    const skill = e.skills.length && chance(0.35) ? e.skills[Math.floor(Math.random() * e.skills.length)] : null;
    if (skill && skill.type === 'all') {
      b.messages = [e.name + ' used ' + skill.name + '!'];
      living.forEach(m => {
        const r = calcDamage(e.atk, m.def + m.armorDef, skill.power);
        if (!r.miss) {
          m.hp = Math.max(0, m.hp - r.dmg);
          b.messages.push(m.name + ' takes ' + r.dmg + '!');
          if (m.hp <= 0) b.messages.push(m.name + ' was knocked out!');
        }
      });
      b.shake = 8;
    } else {
      const m = living[Math.floor(Math.random() * living.length)];
      if (skill) {
        const r = calcDamage(e.atk, m.def + m.armorDef, skill.power);
        if (r.miss) b.messages = [e.name + '\'s ' + skill.name + ' missed ' + m.name + '!'];
        else {
          m.hp = Math.max(0, m.hp - r.dmg);
          window.AudioSys.sfx('hit'); b.shake = 5;
          b.messages = [e.name + '\'s ' + skill.name + ' hits ' + m.name + ' for ' + r.dmg + '!'];
          if (m.hp <= 0) b.messages.push(m.name + ' was knocked out!');
        }
      } else {
        const r = calcDamage(e.atk, m.def + m.armorDef, 1);
        if (r.miss) b.messages = [e.name + ' missed ' + m.name + '!'];
        else {
          m.hp = Math.max(0, m.hp - r.dmg);
          window.AudioSys.sfx('hit'); b.shake = 4;
          b.messages = [e.name + ' attacks ' + m.name + ' for ' + r.dmg + '!'];
          if (m.hp <= 0) b.messages.push(m.name + ' was knocked out!');
        }
      }
    }
    b.phase = 'resolve';
    b.msgTimer = 0.85;
    b.messages = b.messages.slice(0, 3);
  }

  function winBattle(b) {
    const xp = b.enemies.reduce((s, e) => s + e.xp, 0);
    const cash = b.enemies.reduce((s, e) => s + e.cash, 0);
    window.G.cash += cash;
    b.messages = ['You won! Got $' + cash + (xp ? ' and ' + xp + ' XP.' : '.')];
    b.party.forEach(m => {
      if (m.hp <= 0) return;
      m.xp += xp;
      while (m.xp >= m.level * 30) {
        m.xp -= m.level * 30;
        m.level++;
        m.maxhp += 7; m.maxpp += 3; m.atk += 2; m.def += 1; m.spd += 1;
        m.hp = m.maxhp; m.pp = m.maxpp;
        b.messages.push(m.name + ' hit level ' + m.level + '!');
        window.AudioSys.sfx('levelup');
      }
    });
    if (b.opts.onWin) b.opts.onWin();
    b.pendingPhase = 'win';
    b.phase = 'msg';
    b.msgTimer = 1;
    b.messages = b.messages.slice(0, 4);
  }

  function finish(b, result) {
    window.AudioSys.play(b.opts.afterMusic || window.G.currentMapMusic || 'town');
    if (b.onEnd) b.onEnd(result);
  }

  window.drawBattle = function (b, ctx) {
    const t = b.t;
    ctx.save();
    if (b.shake > 0) ctx.translate(rnd(-b.shake, b.shake) * 0.5, rnd(-b.shake, b.shake) * 0.5);
    ctx.fillStyle = b.bg[0];
    ctx.fillRect(-8, -8, 272, 240);
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 ? b.bg[1] : b.bg[2];
      ctx.beginPath();
      ctx.moveTo(0, 224);
      for (let x = 0; x <= 256; x += 8) {
        ctx.lineTo(x, 10 + i * 16 + Math.sin(x / 20 + t * 2 + i) * 6);
      }
      ctx.lineTo(256, 224); ctx.lineTo(0, 224);
      ctx.fill();
      ctx.globalAlpha = 0.12;
    }
    ctx.globalAlpha = 1;

    ctx.font = '8px monospace';
    ctx.textBaseline = 'top';

    b.enemies.forEach((e, i) => {
      if (!e.alive) return;
      const ex = 175 + (i % 2) * 45 - (b.enemies.length - 1) * 8;
      const ey = 55 + Math.floor(i / 2) * 55;
      ctx.save();
      if (e.flash > 0 && Math.floor(t * 20) % 2) ctx.globalAlpha = 0.4;
      window.Sprites.drawEnemyArt(ctx, e.art, ex, ey, t, 1);
      ctx.restore();
      ctx.fillStyle = '#000';
      ctx.fillText(e.name, ex - e.name.length * 2.4 + 1, ey + 26 + 1);
      ctx.fillStyle = '#fff';
      ctx.fillText(e.name, ex - e.name.length * 2.4, ey + 26);
      ctx.fillStyle = '#300';
      ctx.fillRect(ex - 14, ey + 37, 28, 3);
      ctx.fillStyle = '#0c0';
      ctx.fillRect(ex - 14, ey + 37, 28 * (e.hpDisp / e.maxhp), 3);
    });

    b.party.forEach((m, i) => {
      if (m.hp <= 0 && b.phase !== 'win') {
        ctx.fillStyle = '#fff';
        ctx.font = '8px monospace';
        ctx.fillText(m.name, 14, 42 + i * 40);
        ctx.fillStyle = '#999';
        ctx.fillText('KO', 14, 52 + i * 40);
        return;
      }
      window.Sprites.drawSprite(ctx, m.sprite, 16, 28 + i * 40, { bob: Math.floor(t * 2 + i) % 2 === 0 });
      const active = b.phase === 'menu' && b.memberIndex === i;
      ctx.font = '8px monospace';
      ctx.fillStyle = active ? '#ffe040' : '#fff';
      ctx.fillText(m.name, 34, 30 + i * 40);
      ctx.fillStyle = '#000';
      ctx.fillRect(34, 40 + i * 40, 52, 14);
      ctx.fillStyle = '#fff';
      ctx.fillText('HP', 36, 42 + i * 40);
      ctx.fillText(Math.round(m.hpDisp) + '/' + m.maxhp, 50, 42 + i * 40);
      ctx.fillStyle = '#40c0ff';
      ctx.fillText('FO ' + m.pp + '/' + m.maxpp, 36, 50 + i * 40);
      if (active && Math.floor(t * 3) % 2) {
        ctx.fillStyle = '#ffe040';
        ctx.fillText('>', 8, 30 + i * 40);
      }
    });

    ctx.fillStyle = '#101018';
    ctx.fillRect(0, 156, 256, 68);
    ctx.strokeStyle = '#c8c8e0';
    ctx.strokeRect(1.5, 157.5, 253, 65);

    ctx.font = '8px monospace';
    if (b.phase === 'msg' || b.phase === 'resolve') {
      wrapText(ctx, b.messages[0] || '', 8, 166, 240, 12);
      if (b.messages[1]) wrapText(ctx, b.messages[1], 8, 182, 240, 12);
      if (b.messages[2]) wrapText(ctx, b.messages[2], 8, 198, 240, 12);
    } else if (b.phase === 'menu') {
      const m = b.party[b.memberIndex];
      ['Fight', 'Focus', 'Goods', 'Run'].forEach((s, i) => {
        ctx.fillStyle = b.menuIndex === i ? '#ffe040' : '#fff';
        ctx.fillText(s, 12 + i * 60, 164);
        if (b.menuIndex === i) ctx.fillText('^', 12 + i * 60 + 20, 174);
      });
      ctx.fillStyle = '#8a8aa8';
      ctx.fillText(m.name + '\'s move. Z: pick, X: nothing', 8, 192);
    } else if (b.phase === 'focus') {
      const m = b.party[b.memberIndex];
      const list = m.focus.filter(f => m.level >= f.lvl);
      list.forEach((f, i) => {
        ctx.fillStyle = b.subIndex === i ? '#ffe040' : '#fff';
        ctx.fillText(f.name + ' (' + f.pp + ' FO)', 12, 164 + i * 11);
      });
      const f = list[b.subIndex];
      if (f) { ctx.fillStyle = '#8a8aa8'; wrapText(ctx, f.desc, 130, 176, 120, 10); }
    } else if (b.phase === 'goods') {
      const items = window.G.inventory.filter(it => it.count > 0 && isBattleUsable(it.id));
      items.forEach((it, i) => {
        ctx.fillStyle = b.subIndex === i ? '#ffe040' : '#fff';
        ctx.fillText(W.ITEMS[it.id].name + ' x' + it.count, 12, 164 + i * 11);
      });
      if (items[b.subIndex]) { ctx.fillStyle = '#8a8aa8'; wrapText(ctx, W.ITEMS[items[b.subIndex].id].desc, 130, 176, 120, 10); }
    } else if (b.phase === 'target') {
      const list = b.targetMode === 'enemy' ? b.enemies.filter(e => e.alive) : b.party.filter(m => b.targetMode === 'allyDead' ? m.hp <= 0 : m.hp > 0);
      ctx.fillStyle = '#ffe040';
      ctx.fillText('Target: ' + (list[b.target] ? list[b.target].name : '?'), 12, 164);
      ctx.fillStyle = '#8a8aa8';
      ctx.fillText('Arrows: choose   Z: confirm   X: back', 12, 184);
    } else if (b.phase === 'win') {
      ctx.fillStyle = '#ffe040';
      ctx.fillText('VICTORY! Press Z.', 70, 180);
    } else if (b.phase === 'lose') {
      ctx.fillStyle = '#ff6060';
      ctx.fillText('The party went down... Press Z.', 30, 180);
    }
    ctx.restore();
  };

  function wrapText(ctx, text, x, y, maxW, lh) {
    if (!text) return;
    const words = text.split(' ');
    let line = '', yy = y;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW) { ctx.fillText(line, x, yy); line = w; yy += lh; }
      else line = test;
    }
    if (line) ctx.fillText(line, x, yy);
  }
})();
