(function () {
  const PAL = {
    K: '#181820', S: '#f2c79c', T: '#c98f63', H: '#7a4a22', D: '#42240c',
    R: '#d84040', W: '#f4f4f4', B: '#3050c8', O: '#302820', Y: '#f0d040',
    G: '#38b048', P: '#e878b0', C: '#50b8e0', N: '#e8c860', E: '#8a5a2c',
    L: '#c8b890', M: '#98a0b8', A: '#585868', V: '#9060c0', X: '#e05828',
    r: '#a02828', w: '#b8b8c4', b: '#2440a0', g: '#207830', y: '#c8a020',
    c: '#3088b0', n: '#b09030', a: '#3c3c48', m: '#6a7290', l: '#9a8a60',
    e: '#e89090'
  };

  function mkChar(body, legA, legB) { return [body.concat(legA), body.concat(legB)]; }

  const legA = ['..KSSSK..KSSSK..', '..KOOOK..KOOOK..'];
  const legB = ['..KSSSK..KSSSK..', '..KOOKK..KSSKK..'];

  const dressA = ['..KPPPPPPPPPPK..', '..KPPPPPPPPPPK..'];
  const dressB = dressA;

  const SPRITES = {
    nathan: mkChar([
      '....KKKKKKKK....',
      '...KHHHHHHHHK...',
      '..KHHHHHHHHHHK..',
      '..KHSSSSSSSSHK..',
      '..KSSSSSSSSSSK..',
      '..KSWKSSSSKWSK..',
      '..KSSSSKKSSSSK..',
      '...KSSSSSSSSK...',
      '..KWWRRRRRRWWK..',
      '.KSRRRRRRRRRRSK.',
      '.KSRRWWWWWWRRSK.',
      '..KRRRRRRRRRRK..',
      '..KWWWWWWWWWWK..',
      '..KWWWKKKKWWWK..'
    ], legA, legB),
    mateo: mkChar([
      '....KKKKKKKK....',
      '...KDDDDDDDDK...',
      '..KDDDDDDDDDDK..',
      '..KDWWWWWWWWDK..',
      '..KDSSSSSSSSDK..',
      '..KSWKSSSSKWSK..',
      '..KSSSSKKSSSSK..',
      '...KSSSSSSSSK...',
      '..KSGGGGGGGGSK..',
      '.KSSGGGGGGGGSSK.',
      '.KSSGgGGGGgGSSK.',
      '..KGGGGGGGGGGK..',
      '..KCCCCCCCCCCK..',
      '..KCCCCKKCCCCK..'
    ], legA, legB),
    jimmy: mkChar([
      '....KKKKKKKK....',
      '...KNNNNNNNNK...',
      '..KNNNNNNNNNNK..',
      '..KNNNNNNNNNNK..',
      '..KNSSSSSSSSNK..',
      '..KSWKSSSSKWSK..',
      '..KSSSSKKSSSSK..',
      '...KSSSSSSSSK...',
      '..KLYYYYYYYYLK..',
      '.KLLYYYYYYYYLLK.',
      '.KLLYLYYYYLYLLK.',
      '..KYYYYYYYYYYK..',
      '..KBBBBBBBBBBK..',
      '..KBBBBBBBBBBK..'
    ], legA, legB),
    mom: mkChar([
      '....KKKKKKKK....',
      '...KHHHHHHHHK...',
      '..KHHHHHHHHHHK..',
      '..KHHHSSSSSHHK..',
      '..KHSSSSSSSSHK..',
      '..KSWKSSSSKWSK..',
      '..KSSSSKKSSSSK..',
      '...KSSSSSSSSK...',
      '..KWPPPPPPPPWK..',
      '.KSPPPPPPPPPPSK.',
      '.KSPPWWWWWWPPSK.',
      '..KPPPPPPPPPPK..',
      '..KPPPPPPPPPPK..',
      '..KPPPPPPPPPPK..'
    ], dressA, dressB),
    keeper: mkChar([
      '....KKKKKKKK....',
      '...KDDDDDDDDK...',
      '..KDDDDDDDDDDK..',
      '..KDSSSSSSSSDK..',
      '..KSSSSSSSSSSK..',
      '..KSWKSSSSKWSK..',
      '..KSSSSKKSSSSK..',
      '...KSSSSSSSSK...',
      '..KAAAAAAAAAAK..',
      '.KSAAAAAAAAAASK.',
      '.KSAWWWWWWWWASK.',
      '..KAAAWWWWAAAK..',
      '..KAAAAAAAAAAK..',
      '..KAAAAAAAAAAK..'
    ], legA, legB),
    coach: mkChar([
      '....KKKKKKKK....',
      '...KXXXXXXXXK...',
      '..KXXXXXXXXXXK..',
      '..KXXXXXXXXXXK..',
      '..KSSSSSSSSSSK..',
      '..KSWKSSSSKWSK..',
      '..KSSSSKKSSSSK..',
      '...KSSSSSSSSK...',
      '..KWWWWWWWWWWK..',
      '.KSWWWYWWWWWWSK.',
      '.KSWWRRRRRRRWSK.',
      '..KWWWWWWWWWWK..',
      '..KAAAAAAAAAAK..',
      '..KAAAAAAAAAAK..'
    ], legA, legB),
    kid: mkChar([
      '................',
      '................',
      '....KKKKKKKK....',
      '...KHHHHHHHHK...',
      '..KHSSSSSSSSHK..',
      '..KSWKSSSSKWSK..',
      '..KSSSSKKSSSSK..',
      '...KSSSSSSSSK...',
      '..KCCCCCCCCCCK..',
      '.KSCCCCCCCCCCSK.',
      '.KSCCCCCCCCCCSK.',
      '..KCCCCCCCCCCK..',
      '..KBBBBBBBBBBK..',
      '..KBBBBBBBBBBK..'
    ], legA, legB),
    guard: mkChar([
      '..KKKKKKKKKKKK..',
      '...KBBBBBBBBK...',
      '..KBBBBBBBBBBK..',
      '..KBBBBBBBBBBK..',
      '..KBSSSSSSSSBK..',
      '..KSWKSSSSKWSK..',
      '..KSSSSKKSSSSK..',
      '...KSSSSSSSSK...',
      '..KBBBBBBBBBBK..',
      '.KSBYBBBBBBYBSK.',
      '.KSBBYYBBBBBBSK.',
      '..KBBBBBBBBBBK..',
      '..KAAAAAAAAAAK..',
      '..KAAAAAAAAAAK..'
    ], legA, legB),
    angler: mkChar([
      '..KKKKKKKKKKKK..',
      '...KMMMMMMMMK...',
      '..KMMMMMMMMMMK..',
      '..KMMMMMMMMMMK..',
      '..KMSSSSSSSSMK..',
      '..KSVKSSSSKVSK..',
      '..KSSSSKKSSSSK..',
      '...KSSSSSSSSK...',
      '..KMMMMMMMMMMK..',
      '.KSMMMMMMMMMMSK.',
      '.KSMMAMMMMAMMSK.',
      '..KMMMMMMMMMMK..',
      '..KmmmmmmmmmmK..',
      '..KAAAAAAAAAAK..'
    ], legA, legB),
    dog: [[
      '................',
      '................',
      '.KK.........KK..',
      '.KEK.......KEEK.',
      '.KEEKKKKKKKEEK..',
      '.KEEEEEEEEEEEEK.',
      '.KEWEKEEEEEEWEK.',
      '.KEEEEEEXXEEEEK.',
      '..KEEEEEEEEEEK..',
      '..KEEKEEEEKEEK..',
      '..KEEK..KEEK....',
      '..KOOK..KOOK....',
      '................',
      '................',
      '................',
      '................'
    ], [
      '................',
      '................',
      '.KK.........KK..',
      '.KEK.......KEEK.',
      '.KEEKKKKKKKEEK..',
      '.KEEEEEEEEEEEEK.',
      '.KEWEKEEEEEEWEK.',
      '.KEEEEEXXEEEEEK.',
      '..KEEEEEEEEEEK..',
      '..KEEKEEEEKEEK..',
      '..KEEK..KEEK....',
      '...KOOKKOOK.....',
      '................',
      '................',
      '................',
      '................'
    ]]
  };

  function drawSprite(ctx, name, x, y, opts) {
    const frames = SPRITES[name];
    if (!frames) return;
    opts = opts || {};
    const scale = opts.scale || 1;
    const flip = !!opts.flip;
    const frame = frames[opts.frame ? 1 : 0] || frames[0];
    x = Math.round(x); y = Math.round(y);
    for (let r = 0; r < frame.length; r++) {
      const row = frame[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.' || ch === ' ' || !PAL[ch]) continue;
        const cx = flip ? (15 - c) : c;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x + cx * scale, y + r * scale, scale, scale);
      }
    }
  }

  function drawShadow(ctx, x, y, w) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(Math.round(x), Math.round(y), w, Math.max(2, Math.round(w / 3)), 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSwirl(ctx, x, y, t, color) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(t * 4);
    ctx.strokeStyle = color || '#fff';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const r = 3 + i * 2.2;
      ctx.arc(0, 0, r, i * 2.1, i * 2.1 + 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function outline(ctx, x, y, w, h) {
    ctx.fillStyle = '#181820';
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  }

  function drawEnemyArt(ctx, kind, cx, cy, t, scale) {
    scale = scale || 1;
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    ctx.scale(scale, scale);
    const wob = Math.sin(t * 3) * 2;
    drawShadow(ctx, 0, 16, 16);
    switch (kind) {
      case 'dog':
        outline(ctx, -18, -9, 37, 20);
        ctx.fillStyle = '#8a5a2a';
        ctx.fillRect(-18, -8 + wob * 0.4, 36, 18);
        ctx.fillStyle = '#6e4620';
        ctx.fillRect(-18, 4 + wob * 0.4, 36, 6);
        ctx.fillStyle = '#8a5a2a';
        ctx.fillRect(-24, -14 + wob * 0.4, 14, 12);
        ctx.fillStyle = '#603a14';
        ctx.fillRect(-22, -18 + wob * 0.4, 4, 8);
        ctx.fillRect(-12, -18 + wob * 0.4, 4, 8);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-21, -11 + wob * 0.4, 4, 4);
        ctx.fillRect(-13, -11 + wob * 0.4, 4, 4);
        ctx.fillStyle = '#181820';
        ctx.fillRect(-20, -10 + wob * 0.4, 2, 3);
        ctx.fillRect(-12, -10 + wob * 0.4, 2, 3);
        ctx.fillStyle = '#e05828';
        ctx.fillRect(-19, -5 + wob * 0.4, 3, 2);
        ctx.fillRect(16, -11, 10, 4);
        break;
      case 'kid':
        drawShadow(ctx, 0, 14, 12);
        outline(ctx, -11, -31, 22, 46);
        ctx.fillStyle = '#f2c79c';
        ctx.fillRect(-10, -26 + wob * 0.5, 20, 14);
        ctx.fillStyle = '#f2c79c';
        ctx.fillRect(-8, -29 + wob * 0.5, 3, 3);
        ctx.fillRect(5, -29 + wob * 0.5, 3, 3);
        ctx.fillStyle = '#5a3a1a';
        ctx.fillRect(-10, -30 + wob * 0.5, 20, 5);
        ctx.fillStyle = '#181820';
        ctx.fillRect(-6, -21 + wob * 0.5, 3, 4);
        ctx.fillRect(3, -21 + wob * 0.5, 3, 4);
        ctx.fillStyle = '#50b8e0';
        ctx.fillRect(-10, -12, 20, 16);
        ctx.fillStyle = '#3088b0';
        ctx.fillRect(-10, 0, 20, 4);
        ctx.fillStyle = '#28201a';
        ctx.fillRect(-9, 4, 7, 7);
        ctx.fillRect(2, 4, 7, 7);
        break;
      case 'crow':
        drawShadow(ctx, 0, 12, 12);
        ctx.fillStyle = '#181820';
        ctx.beginPath();
        ctx.ellipse(0, wob * 0.6, 16, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#30303e';
        ctx.beginPath();
        ctx.ellipse(0, wob * 0.6, 14, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#181820';
        ctx.beginPath();
        ctx.arc(-12, -8 + wob * 0.6, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#484858';
        ctx.beginPath();
        ctx.arc(-12, -8 + wob * 0.6, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f0d040';
        ctx.beginPath();
        ctx.moveTo(-17, -9 + wob * 0.6);
        ctx.lineTo(-26, -5 + wob * 0.6);
        ctx.lineTo(-17, -3 + wob * 0.6);
        ctx.fill();
        ctx.fillStyle = '#e05828';
        ctx.fillRect(-14, -11 + wob * 0.6, 3, 3);
        break;
      case 'skater':
        drawShadow(ctx, 0, 16, 14);
        outline(ctx, -17, 5, 34, 12);
        ctx.fillStyle = '#8890a8';
        ctx.fillRect(-16, 6, 32, 4);
        ctx.fillStyle = '#585868';
        ctx.fillRect(-16, 9, 32, 2);
        ctx.fillStyle = '#181820';
        ctx.fillRect(-13, 11, 8, 5);
        ctx.fillRect(5, 11, 8, 5);
        ctx.fillStyle = '#f4f4f4';
        ctx.fillRect(-12, 12, 3, 2);
        ctx.fillRect(6, 12, 3, 2);
        outline(ctx, -9, -15, 18, 22);
        ctx.fillStyle = '#e05828';
        ctx.fillRect(-8, -14 + wob * 0.5, 16, 20);
        ctx.fillStyle = '#a03030';
        ctx.fillRect(-8, -2 + wob * 0.5, 16, 6);
        ctx.fillStyle = '#f2c79c';
        ctx.fillRect(-6, -22 + wob * 0.5, 12, 9);
        ctx.fillStyle = '#181820';
        ctx.fillRect(-4, -19 + wob * 0.5, 2, 3);
        ctx.fillRect(2, -19 + wob * 0.5, 2, 3);
        break;
      case 'scorpion':
        drawShadow(ctx, 0, 10, 15);
        outline(ctx, -15, -5, 30, 15);
        ctx.fillStyle = '#c04818';
        ctx.fillRect(-14, -4, 28, 12);
        ctx.fillStyle = '#8a3010';
        ctx.fillRect(-14, 3, 28, 5);
        ctx.fillStyle = '#e05828';
        ctx.fillRect(-23, 0, 10, 8);
        ctx.fillRect(13, 0, 10, 8);
        ctx.fillStyle = '#181820';
        ctx.fillRect(-20, -2, 4, 3);
        ctx.fillRect(16, -2, 4, 3);
        ctx.fillStyle = '#c04818';
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.quadraticCurveTo(16, -22, 2, -26);
        ctx.lineTo(5, -19);
        ctx.quadraticCurveTo(10, -15, 4, -6);
        ctx.fill();
        ctx.fillStyle = '#181820';
        ctx.fillRect(-11, 0, 3, 4);
        ctx.fillRect(6, 0, 3, 4);
        break;
      case 'tumbleweed':
        drawShadow(ctx, 0, 14, 13);
        ctx.strokeStyle = '#181820';
        ctx.lineWidth = 3;
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, 6 + i * 3, t + i, t + i + 4);
          ctx.stroke();
        }
        ctx.strokeStyle = '#c8a050';
        ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, 6 + i * 3, t + i, t + i + 4);
          ctx.stroke();
        }
        break;
      case 'cactus':
        drawShadow(ctx, 0, 12, 12);
        outline(ctx, -9, -27, 18, 40);
        ctx.fillStyle = '#2a7838';
        ctx.fillRect(-8, -26, 16, 34);
        ctx.fillStyle = '#1e5e28';
        ctx.fillRect(-8, -4, 16, 12);
        ctx.fillStyle = '#2a7838';
        ctx.fillRect(-20, -18, 12, 8);
        ctx.fillRect(-20, -18, 8, 18);
        ctx.fillRect(8, -12, 12, 8);
        ctx.fillRect(14, -12, 6, 16);
        ctx.fillStyle = '#f4f4f4';
        for (let i = 0; i < 8; i++) ctx.fillRect(-6 + (i % 4) * 4, -24 + Math.floor(i / 4) * 12, 1, 4);
        ctx.fillStyle = '#e878b0';
        ctx.fillRect(-4, -31, 8, 6);
        ctx.fillStyle = '#f4f4f4';
        ctx.fillRect(-2, -30, 2, 2);
        break;
      case 'vulture':
        drawShadow(ctx, 0, 14, 13);
        ctx.fillStyle = '#181820';
        ctx.beginPath();
        ctx.ellipse(2, 2 + wob * 0.5, 18, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5a4a3a';
        ctx.beginPath();
        ctx.ellipse(2, 2 + wob * 0.5, 16, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3a2e22';
        ctx.beginPath();
        ctx.ellipse(4, 6 + wob * 0.5, 12, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#181820';
        ctx.beginPath();
        ctx.arc(-10, -10 + wob * 0.5, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5a4a3a';
        ctx.beginPath();
        ctx.arc(-10, -10 + wob * 0.5, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f0d040';
        ctx.fillRect(-13, -13 + wob * 0.5, 4, 4);
        ctx.fillStyle = '#e05828';
        ctx.beginPath();
        ctx.moveTo(-15, -8);
        ctx.lineTo(-25, -12);
        ctx.lineTo(-15, -4);
        ctx.fill();
        break;
      case 'anglerfish':
        drawShadow(ctx, 0, 16, 16);
        ctx.fillStyle = '#181820';
        ctx.beginPath();
        ctx.ellipse(0, wob * 0.5, 20, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#20283a';
        ctx.beginPath();
        ctx.ellipse(0, wob * 0.5, 18, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#141a2a';
        ctx.beginPath();
        ctx.ellipse(0, wob * 0.5 + 5, 16, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#20283a';
        ctx.beginPath();
        ctx.moveTo(14, -4);
        ctx.lineTo(28, -13);
        ctx.lineTo(28, 9);
        ctx.lineTo(14, 4);
        ctx.fill();
        ctx.fillStyle = '#f0d040';
        ctx.fillRect(-14, -19, 3, 9);
        ctx.fillStyle = '#fff8c0';
        ctx.beginPath();
        ctx.arc(-13, -21, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f0d040';
        ctx.beginPath();
        ctx.arc(-13, -21, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(-13, -7, 6, 6);
        ctx.fillRect(-1, -7, 6, 6);
        ctx.fillStyle = '#181820';
        ctx.fillRect(-10, -6, 4, 4);
        ctx.fillRect(1, -6, 4, 4);
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.moveTo(-15 + i * 6, 5);
          ctx.lineTo(-12 + i * 6, 12);
          ctx.lineTo(-9 + i * 6, 5);
          ctx.fill();
        }
        break;
      case 'crab':
        drawShadow(ctx, 0, 12, 15);
        ctx.fillStyle = '#181820';
        ctx.beginPath();
        ctx.ellipse(0, 0, 18, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e05828';
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a03030';
        ctx.beginPath();
        ctx.ellipse(0, 4, 13, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e05828';
        ctx.fillRect(-25, -7, 9, 9);
        ctx.fillRect(16, -7, 9, 9);
        ctx.fillStyle = '#181820';
        ctx.fillRect(-22, -5, 5, 5);
        ctx.fillRect(17, -5, 5, 5);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-8, -9, 5, 5);
        ctx.fillRect(3, -9, 5, 5);
        ctx.fillStyle = '#181820';
        ctx.fillRect(-6, -8, 3, 3);
        ctx.fillRect(5, -8, 3, 3);
        ctx.fillStyle = '#f2c79c';
        for (let i = 0; i < 3; i++) ctx.fillRect(-12 + i * 10, 9, 4, 6);
        break;
      case 'seagull':
        drawShadow(ctx, 0, 13, 11);
        ctx.fillStyle = '#d8d8e0';
        ctx.beginPath();
        ctx.ellipse(0, wob * 0.6, 13, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f4f4f4';
        ctx.beginPath();
        ctx.ellipse(0, wob * 0.6, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f4f4f4';
        ctx.beginPath();
        ctx.arc(-9, -8 + wob * 0.6, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f4f4f4';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-2, -4);
        ctx.lineTo(12, -14 + Math.sin(t * 6) * 3);
        ctx.moveTo(4, -2);
        ctx.lineTo(16, -6 + Math.sin(t * 6) * 3);
        ctx.stroke();
        ctx.fillStyle = '#f0d040';
        ctx.beginPath();
        ctx.moveTo(-14, -10);
        ctx.lineTo(-22, -6);
        ctx.lineTo(-14, -4);
        ctx.fill();
        ctx.fillStyle = '#181820';
        ctx.fillRect(-11, -11, 3, 3);
        break;
      case 'blowfish':
        drawShadow(ctx, 0, 16, 13);
        ctx.fillStyle = '#c8a020';
        for (let i = 0; i < 10; i++) {
          const a = i / 10 * Math.PI * 2 + t;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
          ctx.lineTo(Math.cos(a) * 21, Math.sin(a) * 21);
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#181820';
          ctx.stroke();
        }
        ctx.fillStyle = '#f0d040';
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c8a020';
        ctx.beginPath();
        ctx.arc(0, 4, 11, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#f0d040';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(-9, -6, 5, 6);
        ctx.fillRect(4, -6, 5, 6);
        ctx.fillStyle = '#181820';
        ctx.fillRect(-7, -4, 4, 4);
        ctx.fillRect(6, -4, 4, 4);
        ctx.fillStyle = '#181820';
        ctx.beginPath();
        ctx.arc(0, 6, 5, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(-3, 6, 2, 2);
        ctx.fillRect(1, 6, 2, 2);
        break;
      case 'bruce':
        drawShadow(ctx, 0, 18, 15);
        outline(ctx, -13, -41, 26, 62);
        ctx.fillStyle = '#f2c79c';
        ctx.fillRect(-12, -34, 24, 20);
        ctx.fillStyle = '#e05828';
        ctx.fillRect(-12, -40, 24, 8);
        ctx.fillStyle = '#181820';
        ctx.fillRect(-8, -28, 5, 7);
        ctx.fillRect(3, -28, 5, 7);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-7, -27, 2, 2);
        ctx.fillRect(4, -27, 2, 2);
        ctx.fillStyle = '#a03030';
        ctx.fillRect(-5, -17, 10, 2);
        ctx.fillStyle = '#3858b8';
        ctx.fillRect(-16, -14, 32, 22);
        ctx.fillStyle = '#2440a0';
        ctx.fillRect(-16, 2, 32, 6);
        ctx.fillStyle = '#f4f4f4';
        ctx.fillRect(-6, -10, 4, 8);
        ctx.fillRect(2, -10, 4, 8);
        ctx.fillStyle = '#28201a';
        ctx.fillRect(-14, 8, 11, 9);
        ctx.fillRect(3, 8, 11, 9);
        break;
      case 'rex':
        drawShadow(ctx, 0, 16, 14);
        outline(ctx, -15, -39, 30, 56);
        ctx.fillStyle = '#f2c79c';
        ctx.fillRect(-10, -30, 20, 16);
        ctx.fillStyle = '#6a4020';
        ctx.fillRect(-16, -38, 32, 8);
        ctx.fillRect(-12, -32, 24, 4);
        ctx.fillStyle = '#181820';
        ctx.fillRect(-6, -24, 4, 5);
        ctx.fillRect(2, -24, 4, 5);
        ctx.fillStyle = '#8a4030';
        ctx.fillRect(-14, -14, 28, 20);
        ctx.fillStyle = '#f0d040';
        ctx.fillRect(-14, -8, 28, 4);
        ctx.fillStyle = '#5a3018';
        ctx.fillRect(-14, 0, 28, 6);
        ctx.fillStyle = '#403830';
        ctx.fillRect(-13, 6, 10, 8);
        ctx.fillRect(3, 6, 10, 8);
        break;
      case 'jimmyboss':
        drawShadow(ctx, 0, 16, 14);
        outline(ctx, -15, -37, 30, 54);
        ctx.fillStyle = '#f2c79c';
        ctx.fillRect(-10, -30, 20, 16);
        ctx.fillStyle = '#e8c860';
        ctx.fillRect(-10, -36, 20, 8);
        ctx.fillStyle = '#181820';
        ctx.fillRect(-6, -25, 4, 6);
        ctx.fillRect(3, -25, 4, 6);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-5, -24, 2, 2);
        ctx.fillRect(4, -24, 2, 2);
        ctx.fillStyle = '#f0d040';
        ctx.fillRect(-14, -14, 28, 20);
        ctx.fillStyle = '#e05828';
        ctx.fillRect(-14, -8, 28, 5);
        ctx.fillStyle = '#c8a020';
        ctx.fillRect(-14, 0, 28, 6);
        ctx.fillStyle = '#403830';
        ctx.fillRect(-13, 6, 10, 8);
        ctx.fillRect(3, 6, 10, 8);
        ctx.strokeStyle = '#50b8e0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(14, -10);
        ctx.lineTo(27, -23);
        ctx.stroke();
        ctx.strokeStyle = '#f4f4f4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(27, -23);
        ctx.lineTo(32, -28);
        ctx.stroke();
        break;
      case 'leviathan': {
        drawShadow(ctx, 0, 22, 22);
        for (let i = 4; i >= 1; i--) {
          ctx.fillStyle = '#181820';
          ctx.beginPath();
          ctx.arc(-8 - i * 16, Math.sin(t * 2 + i) * 8, 12 - i, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = i % 2 ? '#1c4a5e' : '#2a6a84';
          ctx.beginPath();
          ctx.arc(-8 - i * 16, Math.sin(t * 2 + i) * 8, 10 - i, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#181820';
        ctx.beginPath();
        ctx.ellipse(0, Math.sin(t * 2) * 6, 23, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2a6a84';
        ctx.beginPath();
        ctx.ellipse(0, Math.sin(t * 2) * 6, 21, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1c4a5e';
        ctx.beginPath();
        ctx.ellipse(-2, Math.sin(t * 2) * 6 + 6, 17, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f0d040';
        ctx.beginPath();
        ctx.moveTo(16, Math.sin(t * 2) * 6 - 7);
        ctx.lineTo(32, Math.sin(t * 2) * 6 - 2);
        ctx.lineTo(16, Math.sin(t * 2) * 6 + 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, Math.sin(t * 2) * 6 - 9, 7, 8);
        ctx.fillRect(11, Math.sin(t * 2) * 6 - 9, 7, 8);
        ctx.fillStyle = '#c02020';
        ctx.fillRect(2, Math.sin(t * 2) * 6 - 7, 4, 5);
        ctx.fillRect(13, Math.sin(t * 2) * 6 - 7, 4, 5);
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(14 - i * 5, Math.sin(t * 2) * 6 + 9);
          ctx.lineTo(16 - i * 5, Math.sin(t * 2) * 6 + 17);
          ctx.lineTo(18 - i * 5, Math.sin(t * 2) * 6 + 9);
          ctx.fill();
        }
        break;
      }
      default:
        ctx.fillStyle = '#c060c0';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
  }

  const FONT = {
    'A': [0x0E, 0x11, 0x11, 0x1F, 0x11, 0x11, 0x11],
    'B': [0x1E, 0x11, 0x11, 0x1E, 0x11, 0x11, 0x1E],
    'C': [0x0E, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0E],
    'D': [0x1E, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1E],
    'E': [0x1F, 0x10, 0x10, 0x1E, 0x10, 0x10, 0x1F],
    'F': [0x1F, 0x10, 0x10, 0x1E, 0x10, 0x10, 0x10],
    'G': [0x0E, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0F],
    'H': [0x11, 0x11, 0x11, 0x1F, 0x11, 0x11, 0x11],
    'I': [0x0E, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0E],
    'J': [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0C],
    'K': [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
    'L': [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1F],
    'M': [0x11, 0x1B, 0x15, 0x15, 0x11, 0x11, 0x11],
    'N': [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
    'O': [0x0E, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0E],
    'P': [0x1E, 0x11, 0x11, 0x1E, 0x10, 0x10, 0x10],
    'Q': [0x0E, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0D],
    'R': [0x1E, 0x11, 0x11, 0x1E, 0x14, 0x12, 0x11],
    'S': [0x0F, 0x10, 0x10, 0x0E, 0x01, 0x01, 0x1E],
    'T': [0x1F, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
    'U': [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0E],
    'V': [0x11, 0x11, 0x11, 0x11, 0x11, 0x0A, 0x04],
    'W': [0x11, 0x11, 0x11, 0x15, 0x15, 0x15, 0x0A],
    'X': [0x11, 0x11, 0x0A, 0x04, 0x0A, 0x11, 0x11],
    'Y': [0x11, 0x11, 0x0A, 0x04, 0x04, 0x04, 0x04],
    'Z': [0x1F, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1F],
    '0': [0x0E, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0E],
    '1': [0x04, 0x0C, 0x04, 0x04, 0x04, 0x04, 0x0E],
    '2': [0x0E, 0x11, 0x01, 0x02, 0x04, 0x08, 0x1F],
    '3': [0x1F, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0E],
    '4': [0x02, 0x06, 0x0A, 0x12, 0x1F, 0x02, 0x02],
    '5': [0x1F, 0x10, 0x1E, 0x01, 0x01, 0x11, 0x0E],
    '6': [0x06, 0x08, 0x10, 0x1E, 0x11, 0x11, 0x0E],
    '7': [0x1F, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
    '8': [0x0E, 0x11, 0x11, 0x0E, 0x11, 0x11, 0x0E],
    '9': [0x0E, 0x11, 0x11, 0x0F, 0x01, 0x02, 0x0C],
    ' ': [0, 0, 0, 0, 0, 0, 0],
    '.': [0, 0, 0, 0, 0, 0x0C, 0x0C],
    ',': [0, 0, 0, 0, 0x0C, 0x04, 0x08],
    '!': [0x04, 0x04, 0x04, 0x04, 0x04, 0, 0x04],
    '?': [0x0E, 0x11, 0x01, 0x02, 0x04, 0, 0x04],
    "'": [0x04, 0x04, 0x08, 0, 0, 0, 0],
    '"': [0x0A, 0x0A, 0x0A, 0, 0, 0, 0],
    ':': [0, 0x0C, 0x0C, 0, 0x0C, 0x0C, 0],
    ';': [0, 0x0C, 0x0C, 0, 0x0C, 0x04, 0x08],
    '-': [0, 0, 0, 0x0E, 0, 0, 0],
    '$': [0x04, 0x0F, 0x14, 0x0E, 0x05, 0x1E, 0x04],
    '/': [0x01, 0x02, 0x02, 0x04, 0x08, 0x08, 0x10],
    '(': [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
    ')': [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
    '%': [0x19, 0x1A, 0x02, 0x04, 0x08, 0x0B, 0x13],
    '+': [0, 0x04, 0x04, 0x1F, 0x04, 0x04, 0],
    '=': [0, 0, 0x1F, 0, 0x1F, 0, 0],
    '&': [0x0C, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0D],
    '<': [0x02, 0x04, 0x08, 0x10, 0x08, 0x04, 0x02],
    '>': [0x08, 0x04, 0x02, 0x01, 0x02, 0x04, 0x08],
    '*': [0x00, 0x15, 0x0E, 0x1F, 0x0E, 0x15, 0x00]
  };

  function pxText(ctx, str, x, y, color, scale) {
    scale = scale || 1;
    x = Math.round(x); y = Math.round(y);
    ctx.fillStyle = color;
    const s = String(str).toUpperCase();
    for (let i = 0; i < s.length; i++) {
      const g = FONT[s[i]] || FONT[' '];
      for (let r = 0; r < 7; r++) {
        const bits = g[r];
        if (!bits) continue;
        for (let b = 0; b < 5; b++) {
          if ((bits >> (4 - b)) & 1) ctx.fillRect(x + i * 6 * scale + b * scale, y + r * scale, scale, scale);
        }
      }
    }
  }

  function pxWidth(str, scale) {
    return String(str).length * 6 * (scale || 1);
  }

  window.Sprites = { drawSprite, drawSwirl, drawEnemyArt, drawShadow, PAL };
  window.Px = { draw: pxText, width: pxWidth, line: 9, charW: 6 };
})();
