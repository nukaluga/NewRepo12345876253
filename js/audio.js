(function () {
  const AudioSys = {};
  let ctx = null;
  let masterGain = null;
  let currentSong = null;
  let currentName = null;
  let muted = false;

  const NOTE = {};
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  for (let oct = 1; oct <= 7; oct++) {
    for (let i = 0; i < 12; i++) {
      NOTE[names[i] + oct] = 440 * Math.pow(2, (oct - 4) + (i - 9) / 12);
    }
  }

  const SONGS = {
    title: {
      tempo: 0.16,
      melody: 'E4 G4 A4 B4 A4 G4 E4 - D4 E4 G4 E4 D4 C4 - - E4 G4 A4 C5 B4 A4 G4 - E4 D4 C4 D4 E4 - - -'.split(' '),
      bass: 'C3 - C3 - G2 - G2 - A2 - A2 - F2 - F2 - C3 - C3 - G2 - G2 - F2 - G2 - C3 - - -'.split(' ')
    },
    town: {
      tempo: 0.15,
      melody: 'C4 - E4 G4 A4 G4 E4 C4 D4 - F4 A4 G4 F4 D4 - E4 G4 C5 B4 A4 G4 A4 - G4 E4 D4 C4 - - -'.split(' '),
      bass: 'C3 - G3 - F3 - G3 - A2 - E3 - F3 - G3 - C3 - G3 - F3 - G3 - F3 - E3 - D3 - G2 - C3 -'.split(' ')
    },
    canyon: {
      tempo: 0.17,
      melody: 'D4 F4 G4 A4 - G4 F4 D4 - A3 D4 F4 - E4 D4 - D4 F4 G4 A4 C5 - A4 G4 - F4 D4 A3 D4 - - - -'.split(' '),
      bass: 'D3 - D3 - A2 - A2 - F3 - F3 - G3 - G3 - D3 - D3 - A2 - A2 - F3 - G3 - A3 - A2 - D3 - - -'.split(' ')
    },
    harbor: {
      tempo: 0.18,
      melody: 'A3 C4 E4 A4 G4 E4 C4 E4 D4 - F4 A4 C5 - A4 F4 E4 G4 B4 E5 - D5 B4 G4 A4 - E4 C4 A3 - - -'.split(' '),
      bass: 'A2 - E3 - A2 - E3 - F2 - C3 - F2 - C3 - E2 - B2 - E2 - B2 - A2 - E3 - A2 - E3 - A2 -'.split(' ')
    },
    battle: {
      tempo: 0.11,
      melody: 'C4 C4 E4 G4 C5 G4 E4 G4 A4 A4 C5 E5 D5 C5 A4 G4 F4 F4 A4 C5 B4 A4 G4 E4 G4 E4 D4 C4 - -'.split(' '),
      bass: 'C2 C2 G2 C2 C2 C2 G2 C2 A1 A1 E2 A1 A1 A1 E2 A1 F2 F2 C3 F2 F2 F2 C3 F2 G2 G2 D3 G2 C2 C2 G2 C2'.split(' ')
    },
    boss: {
      tempo: 0.1,
      melody: 'D4 D4 F4 A4 D5 A4 F4 A4 C4 C4 E4 G4 C5 G4 E4 G4 B3 B3 D4 F#4 B4 F#4 D4 F#4 A#3 A#3 D4 F4 A#4 A4 F4 D4'.split(' '),
      bass: 'D2 D2 D2 D2 C2 C2 C2 C2 B1 B1 B1 B1 A#1 A#1 A#1 A#1 D2 D2 D2 D2 C2 C2 C2 C2 A#1 A#1 C2 C2 D2 - A2 -'.split(' ')
    },
    finalboss: {
      tempo: 0.09,
      melody: 'A3 A3 C4 E4 A4 E4 C4 E4 F3 F3 A3 C4 F4 C4 A3 C4 G3 G3 B3 D4 G4 D4 B3 D4 G#3 G#3 B3 E4 G#4 E4 B3 G#3'.split(' '),
      bass: 'A1 A1 A1 A1 A1 A1 A1 A1 F1 F1 F1 F1 F1 F1 F1 F1 G1 G1 G1 G1 G1 G1 G1 G1 G#1 G#1 G#1 G#1 G#1 G#1 G#1 G#1'.split(' ')
    },
    fanfare: {
      tempo: 0.13,
      melody: 'C4 E4 G4 C5 - G4 C5 E5 - - - - G4 C5 E5 G5 - - - -'.split(' '),
      bass: 'C3 - E3 - G3 - C4 - C3 - E3 - G3 - C4 -'.split(' ')
    },
    sad: {
      tempo: 0.24,
      melody: 'E4 - D4 - C4 - D4 - E4 - E4 - D4 - C4 - - - - -'.split(' '),
      bass: 'A2 - - - F2 - - - G2 - - - C3 - - - A2 - - -'.split(' ')
    },
    train: {
      tempo: 0.14,
      melody: 'C4 D4 E4 G4 E4 D4 C4 - C4 D4 E4 G4 A4 G4 E4 - F4 G4 A4 C5 A4 G4 F4 - G4 E4 D4 C4 - - - -'.split(' '),
      bass: 'C2 - C3 - C2 - C3 - F2 - F3 - F2 - F3 - G2 - G3 - G2 - G3 - C2 - C3 - C2 - C3 -'.split(' ')
    }
  };

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.18;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  function playNote(freq, when, dur, type, vol) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(vol, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  function stopSong() {
    currentSong = null;
    currentName = null;
  }

  AudioSys.play = function (name) {
    if (currentName === name) return;
    currentName = name;
    currentSong = SONGS[name] || null;
  };

  AudioSys.stop = stopSong;

  AudioSys.sfx = function (kind) {
    if (!ensureCtx() || muted) return;
    const t = ctx.currentTime;
    if (kind === 'confirm') { playNote(880, t, 0.08, 'square', 0.5); playNote(1320, t + 0.06, 0.08, 'square', 0.4); }
    else if (kind === 'cancel') { playNote(440, t, 0.08, 'square', 0.4); playNote(330, t + 0.06, 0.1, 'square', 0.4); }
    else if (kind === 'hit') { playNote(180, t, 0.1, 'sawtooth', 0.6); playNote(120, t + 0.05, 0.12, 'sawtooth', 0.5); }
    else if (kind === 'smash') { playNote(200, t, 0.15, 'sawtooth', 0.7); playNote(150, t + 0.08, 0.2, 'square', 0.6); playNote(90, t + 0.16, 0.25, 'sawtooth', 0.6); }
    else if (kind === 'heal') { playNote(660, t, 0.1, 'triangle', 0.5); playNote(880, t + 0.08, 0.1, 'triangle', 0.5); playNote(1100, t + 0.16, 0.15, 'triangle', 0.5); }
    else if (kind === 'select') { playNote(520, t, 0.06, 'square', 0.4); }
    else if (kind === 'bump') { playNote(140, t, 0.06, 'square', 0.3); }
    else if (kind === 'levelup') { [523, 659, 784, 1047].forEach((f, i) => playNote(f, t + i * 0.09, 0.12, 'square', 0.5)); }
    else if (kind === 'train') { playNote(90, t, 0.4, 'sawtooth', 0.5); playNote(95, t + 0.2, 0.4, 'sawtooth', 0.5); }
  };

  AudioSys.toggleMute = function () {
    muted = !muted;
    if (masterGain) masterGain.gain.value = muted ? 0 : 0.18;
    return muted;
  };

  AudioSys.update = function () {
    if (!ensureCtx()) return;
    if (!currentSong) return;
    const s = currentSong;
    if (!s._next) { s._next = ctx.currentTime + 0.05; s._mi = 0; s._bi = 0; }
    const step = s.tempo;
    while (s._next < ctx.currentTime + 0.3) {
      if (muted) { s._next += step; continue; }
      const m = s.melody[s._mi % s.melody.length];
      const b = s.bass[s._bi % s.bass.length];
      if (m !== '-') playNote(NOTE[m] || 440, s._next, step * 0.9, 'square', 0.3);
      if (b !== '-') playNote(NOTE[b] || 220, s._next, step * 0.95, 'triangle', 0.4);
      s._mi++; s._bi++;
      s._next += step;
    }
  };

  window.AudioSys = AudioSys;
})();
