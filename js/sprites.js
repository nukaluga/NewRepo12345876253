(function () {
  const PAL = {
    K: '#101018', S: '#f0c8a0', T: '#c89868', H: '#5a3a1a', D: '#3a2410',
    R: '#d83030', W: '#f8f8f8', B: '#3050c8', O: '#28201a', Y: '#f0d040',
    G: '#28a048', P: '#e878b0', C: '#50b8e0', N: '#c8a040', E: '#785020',
    L: '#90a0c0', V: '#7048b0', A: '#484858', F: '#e8e0c8', M: '#8890a8',
    X: '#e05828'
  };

  function mk(rows) { return rows; }

  const SPRITES = {
    nathan: mk([
      '...KKKKKK...',
      '..KHHHHHHK..',
      '..KHHHHHHK..',
      '..KHSSSSHK..',
      '..KSSSSSSK..',
      '..KSKSSKSK..',
      '..KSSSSSSK..',
      '...KSSSSK...',
      '..KRRRRRRK..',
      '.KRSRRRRSRK.',
      '.KKRRRRRRKK.',
      '..KRRRRRRK..',
      '..KBBBBBBK..',
      '..KBB..BBK..',
      '..KSS..SSK..',
      '..KOO..OOK..'
    ]),
    mateo: mk([
      '...KKKKKK...',
      '..KDDDDDDK..',
      '..KDDDDDDK..',
      '..KDTTTTDK..',
      '..KTSTTSTK..',
      '..KTKTTKTK..',
      '..KTSTTSTK..',
      '...KTSTTK...',
      '..KSGGGGS K.'.replace(' ', 'K'),
      '.KKGGGGGGKK.',
      '.KSGGGGGGS K'.replace(' ', 'K'),
      '..KGGGGGGK..',
      '..KCCCCCC K.'.replace(' ', 'K'),
      '..KCC..CCK..',
      '..KTT..TTK..',
      '..KOO..OOK..'
    ]),
    jimmy: mk([
      '...KKKKKK...',
      '..KNNNNNNK..',
      '..KNNNNNNK..',
      '..KNS SSNK..'.replace(' ', 'H'),
      '..KSSSSSSK..',
      '..KSKSSKSK..',
      '..KSSSSSSK..',
      '...KSSSSK...',
      '..KYYYYYYK..',
      '.KKY WWWWYKK'.replace(/ /g, ''),
      '.KYYYYYYYYK.',
      '..KYYYYYYK..',
      '..KDDDDDDK..',
      '..KDD..DDK..',
      '..KSS..SSK..',
      '..KOO..OOK..'
    ]),
    mom: mk([
      '...KKKKKK...',
      '..KEEEEEEK..',
      '..KEEEEEEK..',
      '..KESSSSEK..',
      '..KSSSSSSK..',
      '..KSKSSKSK..',
      '..KSSSSSSK..',
      '...KSSSSK...',
      '..KPPPPPPK..',
      '.KPPPPPPPPK.',
      '.KPPPPPPPPK.',
      '.KPPPPPPPPK.',
      '..KPPPPPPK..',
      '..KPP..PPK..',
      '..KSS..SSK..',
      '..KWW..WWK..'
    ]),
    keeper: mk([
      '...KKKKKK...',
      '..KAAAAAAK..',
      '..KAAAAAAK..',
      '..KASSSSAK..',
      '..KSSSSSSK..',
      '..KSKSSKSK..',
      '..KSSSSSSK..',
      '...KSSSSK...',
      '..KWWWWWWK..',
      '.KWWWWWWWWK.',
      '.KWWWWWWWWK.',
      '..KWWWWWWK..',
      '..KAAAAAAK..',
      '..KAA..AAK..',
      '..KSS..SSK..',
      '..KOO..OOK..'
    ]),
    coach: mk([
      '..KKKKKKKK..',
      '..KXXXXXXK..',
      '..KXXXXXXK..',
      '..KXSSSSXK..',
      '..KSSSSSSK..',
      '..KSKSSKSK..',
      '..KSSSSSSK..',
      '...KSSSSK...',
      '..KWWWWWWK..',
      '.KWWRRRRWWK.',
      '.KWWRRRRWWK.',
      '..KWWWWWWK..',
      '..KAAAAAAK..',
      '..KAA..AAK..',
      '..KSS..SSK..',
      '..KOO..OOK..'
    ]),
    kid: mk([
      '............',
      '............',
      '...KKKKKK...',
      '..KHHHHHHK..',
      '..KHSSSSHK..',
      '..KSKSSKSK..',
      '..KSSSSSSK..',
      '...KSSSSK...',
      '..KCCCCCCK..',
      '..KC CCCC K.'.replace(' ', 'K'),
      '..KCCCCCCK..',
      '..KCCC..CCK.',
      '..KCC..CCK..',
      '..KSS..SSK..',
      '..KOO..OOK..',
      '............'
    ]),
    dog: mk([
      '............',
      '............',
      '............',
      '.KK.........',
      '.KEK..KKKK..',
      '.KEKKDDDDK..',
      '..KDDDDDDDK.',
      '..KDKSSSSDK.',
      '..KDDDDDDDK.',
      '..KDDDDDDK..',
      '..KDD..DDK..',
      '..KDD..DDK..',
      '.KDD....DDK.',
      '.KOO....OOK.',
      '............',
      '............'
    ]),
    guard: mk([
      '..KKKKKKKK..',
      '..KBBBBBBK..',
      '..KBBBBBBK..',
      '..KBSSSSBK..',
      '..KSSSSSSK..',
      '..KSKSSKSK..',
      '..KSSSSSSK..',
      '...KSSSSK...',
      '.KKBBBBBBKK.',
      'KWWBBBBBBWWK',
      'KWWBBBBBBWWK',
      '..KBBBBBBK..',
      '..KAAAAAAK..',
      '..KAA..AAK..',
      '..KSS..SSK..',
      '..KOO..OOK..'
    ]),
    angler: mk([
      '..KKKKKKKK..',
      '..KMMMMMMK..',
      '..KMMMMMMK..',
      '..KMS SSMSK.'.replace(/ /g, 'S'),
      '..KSSSSSSK..',
      '..KVKVVKVK..',
      '..KSSSSSSK..',
      '...KSSSSK...',
      '..KMMMMMMK..',
      '.KMAMMMMAMK.',
      '.KMAMMMMAMK.',
      '..KMMMMMMK..',
      '..KAAA[AAK..'.replace('[', 'A'),
      '..KAA..AAK..',
      '..KSS..SSK..',
      '..KOO..OOK..'
    ])
  };

  function drawSprite(ctx, name, x, y, opts) {
    const s = SPRITES[name];
    if (!s) return;
    opts = opts || {};
    const scale = opts.scale || 1;
    const flip = !!opts.flip;
    const bob = opts.bob ? 1 : 0;
    for (let r = 0; r < s.length; r++) {
      const row = s[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.' || ch === ' ' || !PAL[ch]) continue;
        const cx = flip ? (row.length - 1 - c) : c;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x + cx * scale, y + (r + bob) * scale, scale, scale);
      }
    }
  }

  function drawSwirl(ctx, x, y, t, color) {
    ctx.save();
    ctx.translate(x, y);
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

  function drawEnemyArt(ctx, kind, cx, cy, t, scale) {
    scale = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    const wob = Math.sin(t * 3) * 2;
    switch (kind) {
      case 'dog':
        ctx.fillStyle = '#8a5a2a';
        ctx.fillRect(-18, -8 + wob * 0.4, 36, 18);
        ctx.fillRect(-24, -14 + wob * 0.4, 14, 12);
        ctx.fillStyle = '#603a14';
        ctx.fillRect(-22, -18 + wob * 0.4, 4, 8);
        ctx.fillRect(-12, -18 + wob * 0.4, 4, 8);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-21, -11 + wob * 0.4, 3, 3);
        ctx.fillRect(-14, -11 + wob * 0.4, 3, 3);
        ctx.fillStyle = '#101018';
        ctx.fillRect(-20, -10 + wob * 0.4, 2, 2);
        ctx.fillRect(-13, -10 + wob * 0.4, 2, 2);
        ctx.fillRect(16, -10, 10, 4);
        break;
      case 'kid':
        ctx.fillStyle = '#f0c8a0';
        ctx.fillRect(-8, -26 + wob * 0.5, 16, 14);
        ctx.fillStyle = '#5a3a1a';
        ctx.fillRect(-8, -30 + wob * 0.5, 16, 6);
        ctx.fillStyle = '#101018';
        ctx.fillRect(-5, -22 + wob * 0.5, 3, 4);
        ctx.fillRect(2, -22 + wob * 0.5, 3, 4);
        ctx.fillStyle = '#50b8e0';
        ctx.fillRect(-10, -12, 20, 16);
        ctx.fillStyle = '#28201a';
        ctx.fillRect(-8, 4, 6, 6);
        ctx.fillRect(2, 4, 6, 6);
        break;
      case 'crow':
        ctx.fillStyle = '#20202e';
        ctx.beginPath();
        ctx.ellipse(0, wob * 0.6, 14, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-12, -8 + wob * 0.6, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f0d040';
        ctx.beginPath();
        ctx.moveTo(-17, -8 + wob * 0.6);
        ctx.lineTo(-25, -5 + wob * 0.6);
        ctx.lineTo(-17, -4 + wob * 0.6);
        ctx.fill();
        ctx.fillStyle = '#e05828';
        ctx.fillRect(-14, -10 + wob * 0.6, 2, 2);
        break;
      case 'skater':
        ctx.fillStyle = '#8890a8';
        ctx.fillRect(-16, 6, 32, 4);
        ctx.fillStyle = '#101018';
        ctx.fillRect(-13, 10, 8, 4);
        ctx.fillRect(5, 10, 8, 4);
        ctx.fillStyle = '#e05828';
        ctx.fillRect(-8, -14 + wob * 0.5, 16, 20);
        ctx.fillStyle = '#f0c8a0';
        ctx.fillRect(-6, -22 + wob * 0.5, 12, 9);
        ctx.fillStyle = '#101018';
        ctx.fillRect(-4, -19 + wob * 0.5, 2, 3);
        ctx.fillRect(2, -19 + wob * 0.5, 2, 3);
        break;
      case 'scorpion':
        ctx.fillStyle = '#c04818';
        ctx.fillRect(-14, -4, 28, 12);
        ctx.fillStyle = '#e05828';
        ctx.fillRect(-22, 0, 10, 8);
        ctx.fillRect(12, 0, 10, 8);
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.quadraticCurveTo(16, -22, 2, -26);
        ctx.lineTo(4, -20);
        ctx.quadraticCurveTo(10, -16, 4, -6);
        ctx.fill();
        ctx.fillStyle = '#101018';
        ctx.fillRect(-10, 0, 3, 3);
        ctx.fillRect(6, 0, 3, 3);
        break;
      case 'tumbleweed':
        ctx.strokeStyle = '#a08040';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, 6 + i * 3, t + i, t + i + 4);
          ctx.stroke();
        }
        break;
      case 'cactus':
        ctx.fillStyle = '#2a7838';
        ctx.fillRect(-8, -26, 16, 34);
        ctx.fillRect(-20, -18, 12, 8);
        ctx.fillRect(-20, -18, 8, 16);
        ctx.fillRect(8, -12, 12, 8);
        ctx.fillRect(12, -12, 8, 14);
        ctx.fillStyle = '#f8f8f8';
        for (let i = 0; i < 8; i++) ctx.fillRect(-6 + (i % 4) * 4, -24 + Math.floor(i / 4) * 12, 1, 3);
        ctx.fillStyle = '#e878b0';
        ctx.fillRect(-3, -30, 6, 5);
        break;
      case 'vulture':
        ctx.fillStyle = '#5a4a3a';
        ctx.beginPath();
        ctx.ellipse(2, 2 + wob * 0.5, 16, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-10, -10 + wob * 0.5, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e05828';
        ctx.beginPath();
        ctx.moveTo(-16, -9);
        ctx.lineTo(-24, -12);
        ctx.lineTo(-16, -5);
        ctx.fill();
        ctx.fillStyle = '#f0d040';
        ctx.fillRect(-14, -13, 3, 3);
        break;
      case 'anglerfish':
        ctx.fillStyle = '#20283a';
        ctx.beginPath();
        ctx.ellipse(0, wob * 0.5, 18, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(14, -4);
        ctx.lineTo(26, -12);
        ctx.lineTo(26, 8);
        ctx.lineTo(14, 4);
        ctx.fill();
        ctx.fillStyle = '#f0d040';
        ctx.fillRect(-14, -18, 2, 8);
        ctx.beginPath();
        ctx.arc(-13, -20, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(-12, -6, 5, 5);
        ctx.fillRect(-2, -6, 5, 5);
        ctx.fillStyle = '#101018';
        ctx.fillRect(-10, -5, 3, 3);
        ctx.fillRect(0, -5, 3, 3);
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 5; i++) ctx.fillRect(-14 + i * 6, 6, 2, 5);
        break;
      case 'crab':
        ctx.fillStyle = '#e05828';
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-24, -6, 8, 8);
        ctx.fillRect(16, -6, 8, 8);
        ctx.fillStyle = '#101018';
        ctx.fillRect(-8, -8, 4, 4);
        ctx.fillRect(4, -8, 4, 4);
        ctx.fillStyle = '#f0c8a0';
        for (let i = 0; i < 3; i++) { ctx.fillRect(-12 + i * 10, 9, 4, 6); }
        break;
      case 'seagull':
        ctx.fillStyle = '#f8f8f8';
        ctx.beginPath();
        ctx.ellipse(0, wob * 0.6, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-9, -8 + wob * 0.6, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f8f8f8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-2, -4);
        ctx.lineTo(12, -14 + Math.sin(t * 6) * 3);
        ctx.moveTo(4, -2);
        ctx.lineTo(16, -6 + Math.sin(t * 6) * 3);
        ctx.stroke();
        ctx.fillStyle = '#f0d040';
        ctx.beginPath();
        ctx.moveTo(-14, -9);
        ctx.lineTo(-21, -6);
        ctx.lineTo(-14, -5);
        ctx.fill();
        ctx.fillStyle = '#101018';
        ctx.fillRect(-11, -11, 2, 2);
        break;
      case 'blowfish':
        ctx.fillStyle = '#f0d040';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c8a020';
        for (let i = 0; i < 10; i++) {
          const a = i / 10 * Math.PI * 2 + t;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
          ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#c8a020';
          ctx.stroke();
        }
        ctx.fillStyle = '#101018';
        ctx.fillRect(-8, -5, 4, 5);
        ctx.fillRect(4, -5, 4, 5);
        ctx.beginPath();
        ctx.arc(0, 5, 5, 0, Math.PI);
        ctx.fill();
        break;
      case 'bruce':
        ctx.fillStyle = '#f0c8a0';
        ctx.fillRect(-12, -34, 24, 20);
        ctx.fillStyle = '#e05828';
        ctx.fillRect(-12, -40, 24, 8);
        ctx.fillStyle = '#101018';
        ctx.fillRect(-8, -28, 4, 6);
        ctx.fillRect(4, -28, 4, 6);
        ctx.fillStyle = '#a03030';
        ctx.beginPath();
        ctx.arc(0, -16, 3, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#3858b8';
        ctx.fillRect(-16, -14, 32, 22);
        ctx.fillStyle = '#28201a';
        ctx.fillRect(-13, 8, 10, 8);
        ctx.fillRect(3, 8, 10, 8);
        break;
      case 'rex':
        ctx.fillStyle = '#f0c8a0';
        ctx.fillRect(-10, -30, 20, 16);
        ctx.fillStyle = '#6a4020';
        ctx.fillRect(-16, -38, 32, 8);
        ctx.fillRect(-12, -32, 24, 3);
        ctx.fillStyle = '#101018';
        ctx.fillRect(-6, -24, 3, 4);
        ctx.fillRect(3, -24, 3, 4);
        ctx.fillStyle = '#8a4030';
        ctx.fillRect(-14, -14, 28, 20);
        ctx.fillStyle = '#f0d040';
        ctx.fillRect(-14, -8, 28, 3);
        ctx.fillStyle = '#403830';
        ctx.fillRect(-12, 6, 9, 7);
        ctx.fillRect(3, 6, 9, 7);
        break;
      case 'jimmyboss':
        ctx.fillStyle = '#f0c8a0';
        ctx.fillRect(-10, -30, 20, 16);
        ctx.fillStyle = '#c8a040';
        ctx.fillRect(-10, -36, 20, 8);
        ctx.fillStyle = '#101018';
        ctx.fillRect(-6, -25, 4, 5);
        ctx.fillRect(3, -25, 4, 5);
        ctx.fillStyle = '#f0d040';
        ctx.fillRect(-14, -14, 28, 20);
        ctx.fillStyle = '#e05828';
        ctx.fillRect(-14, -8, 28, 4);
        ctx.fillStyle = '#403830';
        ctx.fillRect(-12, 6, 9, 7);
        ctx.fillRect(3, 6, 9, 7);
        ctx.strokeStyle = '#50b8e0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(14, -10);
        ctx.lineTo(26, -22);
        ctx.stroke();
        ctx.strokeStyle = '#f8f8f8';
        ctx.beginPath();
        ctx.moveTo(26, -22);
        ctx.lineTo(30, -26);
        ctx.stroke();
        break;
      case 'leviathan':
        for (let i = 4; i >= 1; i--) {
          ctx.fillStyle = i % 2 ? '#1c4a5e' : '#2a6a84';
          ctx.beginPath();
          ctx.arc(-8 - i * 16, Math.sin(t * 2 + i) * 8, 10 - i, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#2a6a84';
        ctx.beginPath();
        ctx.ellipse(0, Math.sin(t * 2) * 6, 20, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f0d040';
        ctx.beginPath();
        ctx.moveTo(16, Math.sin(t * 2) * 6 - 6);
        ctx.lineTo(30, Math.sin(t * 2) * 6 - 2);
        ctx.lineTo(16, Math.sin(t * 2) * 6 + 2);
        ctx.fill();
        ctx.fillStyle = '#f8f8f8';
        ctx.fillRect(0, Math.sin(t * 2) * 6 - 8, 6, 7);
        ctx.fillRect(10, Math.sin(t * 2) * 6 - 8, 6, 7);
        ctx.fillStyle = '#c02020';
        ctx.fillRect(2, Math.sin(t * 2) * 6 - 6, 3, 4);
        ctx.fillRect(12, Math.sin(t * 2) * 6 - 6, 3, 4);
        ctx.fillStyle = '#f8f8f8';
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(14 - i * 5, Math.sin(t * 2) * 6 + 8);
          ctx.lineTo(16 - i * 5, Math.sin(t * 2) * 6 + 15);
          ctx.lineTo(18 - i * 5, Math.sin(t * 2) * 6 + 8);
          ctx.fill();
        }
        break;
      default:
        ctx.fillStyle = '#c060c0';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
  }

  window.Sprites = { drawSprite, drawSwirl, drawEnemyArt, PAL };
})();
