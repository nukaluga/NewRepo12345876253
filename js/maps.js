(function () {
  const SOLID = new Set(['t', 'x', 'h', 'r', 'w', 'c', 'm', 'S', 'W', 'C', 'b', 'n', 'R', 'G', 'V']);

  const TILES = {
    '.': { c: '#4a9e4a' }, ',': { c: '#3a7e3e' }, 'p': { c: '#c8b088' },
    't': { c: '#1e5e26' }, 'x': { c: '#8a6838' }, 'h': { c: '#d8c8a0' },
    'r': { c: '#b04040' }, 'd': { c: '#6a4a28' }, 'w': { c: '#2868c0' },
    'b': { c: '#a07848' }, 's': { c: '#e0c884' }, 'c': { c: '#2a7838' },
    'm': { c: '#8a7a68' }, 'T': { c: '#6a5a48' }, 'S': { c: '#8a6838' },
    'f': { c: '#c8a878' }, 'W': { c: '#a08860' }, 'C': { c: '#8a5a30' },
    'B': { c: '#e0e8f0' }, 'E': { c: '#6a4a28' }, 'M': { c: '#4a4238' },
    'L': { c: '#4a4238' }, 'A': { c: '#b0a088' }, 'R': { c: '#c8c030' },
    'G': { c: '#c8c030' }, 'D': { c: '#a07848' }, 'V': { c: '#8888a0' },
    'n': { c: '#8a5a30' }
  };

  const MAPS = {
    home: {
      music: 'town', outdoor: false,
      rows: [
        'WWWWWWWWWWWW',
        'WffBBffffffW',
        'WffBBfffffbW',
        'WffffffffffW',
        'WffffffffffW',
        'WffffffffffW',
        'WffffffffffW',
        'WWWWWdWWWWWW'
      ],
      warps: [{ x: 5, y: 7, to: 'town1', tx: 7, ty: 13, dir: 'down' }],
      npcs: [
        { id: 'mom', sprite: 'mom', x: 8, y: 3, dir: 'down', name: 'Mom' }
      ],
      signs: [],
      encounters: null
    },
    shop1: {
      music: 'town', outdoor: false,
      rows: [
        'WWWWWWWWWWWW',
        'WfffffffffbW',
        'WfffffffffbW',
        'WCCCCCCCCCCW',
        'WffffffffffW',
        'WffffffffffW',
        'WffffffffffW',
        'WWWWWEWWWWWW'
      ],
      warps: [{ x: 5, y: 7, to: 'town1', tx: 21, ty: 13, dir: 'down' }],
      npcs: [
        { id: 'keeper1', sprite: 'keeper', x: 5, y: 2, dir: 'down', name: 'Clerk', shop: 'shop1' }
      ],
      signs: [],
      encounters: null
    },
    town1: {
      music: 'town', outdoor: true, name: 'Maplewood Heights',
      rows: [
        'tttttttttttttttttttttttttttttt',
        'tt,,,,,,,,,,,,,,,,,,,,,,,,,,tt',
        'tt,,......................,,tt',
        'tt,,..,,,,....,,,,........,,tt',
        'tt,,..,,,,....,,,,........,,tt',
        'tt,,......................,,tt',
        'tt,,.........S............,,tt',
        'tt,,......................,,tt',
        'tt,,pppppppppppppp........,,tt',
        'tt,,p.............p.......,,tt',
        'tt,,p.rrrr.........rrrr...,,tt',
        'tt,,p.rrrr.........rrrr...,,tt',
        'tt,,p.hdhh.........hhdh...,,tt',
        'tt,,p.............p.......,,tt',
        'tt,,p.............p.......,,tt',
        'tt,,ppppppppppppp.........,,tt',
        'tt,,......................,,tt',
        'tt,,...wwww.........xRRRxT,,tt',
        'tt,,...wwww.........xAAAxT,,tt',
        'tt,,................xxxxxT,,tt',
        'tt,,,,,,,,,,,,,,,,,,,,,,,T,,tt',
        'tttttttttttttttttttttttttttttt'
      ],
      warps: [
        { x: 7, y: 12, to: 'home', tx: 5, ty: 6, dir: 'up' },
        { x: 21, y: 12, to: 'shop1', tx: 5, ty: 6, dir: 'up' }
      ],
      npcs: [
        { id: 'kid1', sprite: 'kid', x: 12, y: 9, dir: 'down', name: 'Kid', wander: true },
        { id: 'guard1', sprite: 'guard', x: 19, y: 18, dir: 'right', name: 'Station Guard' },
        { id: 'dog1', sprite: 'dog', x: 24, y: 8, dir: 'left', name: 'King Ti-Ti', wander: true }
      ],
      signs: [
        { x: 13, y: 6, text: 'MAPLEWOOD ELEMENTARY FIELD. Home of the Fighting Woodpeckers. NO BULLIES ALLOWED (ignored daily).' }
      ],
      encounters: {
        rate: 0.055,
        tiles: [','],
        table: ['runawayDog', 'ankleBiter', 'crow', 'skater'],
        max: 3,
        kinds: ['dog', 'kid', 'crow', 'skater']
      }
    },
    canyon: {
      music: 'canyon', outdoor: true, name: 'Dustpan Canyon',
      rows: [
        'mmmmmmmmmmmmmmmmmmmmmmmmmmmmmm',
        'mssssssssssssssssssssssssssssm',
        'msssssccsssssssssssssssssssssm',
        'msssssccsssssssssssssssssssssm',
        'mssssssssssssssssssssssssssssm',
        'msspppppppppppppppppppsssssssm',
        'msspssssssssssssssssspsssssssm',
        'msspssssssssssssssssspsssssssm',
        'msspsmmsssssssssssssspsssssssm',
        'msspsmmsssssssssssssspsssssssm',
        'msspssssssssssssssssspsssssssm',
        'msspsrrrrsssssssssssspssMMsssm',
        'msspsrrrrsssssssssssspSsMMsssm',
        'msspshdhhsssssssssssspsssssssm',
        'msspsssssssssssssssssssssssssm',
        'mspppppppppppppppppppppssssssm',
        'mssssssssssssssssssssssssssssm',
        'mmmmmmmmmmmmmmmmmmmmmmmmmmmmmm'
],
      warps: [
        { x: 6, y: 13, to: 'shop2', tx: 5, ty: 6, dir: 'up' },
        { x: 24, y: 12, to: 'mine', tx: 5, ty: 8, dir: 'up' }
      ],
      npcs: [
        { id: 'gulchkid', sprite: 'kid', x: 15, y: 7, dir: 'down', name: 'Dusty Kid', wander: true },
        { id: 'oldman', sprite: 'keeper', x: 8, y: 10, dir: 'down', name: 'Prospector Pete' }
      ],
      signs: [
        { x: 22, y: 12, text: 'DUSTY GULCH MINE. Danger: RUSTLER REX inside. Also: real danger.' }
      ],
      encounters: {
        rate: 0.06,
        tiles: ['s'],
        table: ['scorpion', 'tumbleweed', 'cactusCreep', 'vulture'],
        max: 3,
        kinds: ['scorpion', 'tumbleweed', 'cactus', 'vulture']
      }
    },
    shop2: {
      music: 'canyon', outdoor: false,
      rows: [
        'WWWWWWWWWWWW',
        'WfffffffffbW',
        'WfffffffffbW',
        'WCCCCCCCCCCW',
        'WffffffffffW',
        'WffffffffffW',
        'WffffffffffW',
        'WWWWWEWWWWWW'
      ],
      warps: [{ x: 5, y: 7, to: 'canyon', tx: 6, ty: 14, dir: 'down' }],
      npcs: [
        { id: 'keeper2', sprite: 'keeper', x: 5, y: 2, dir: 'down', name: 'Clerk', shop: 'shop2' }
      ],
      signs: [],
      encounters: null
    },
    mine: {
      music: 'canyon', outdoor: false, name: 'Dusty Gulch Mine',
      rows: [
        'WWWWWWWWWWWW',
        'WffffffffffW',
        'WfmmfffffmfW',
        'WfmmfffffmfW',
        'WffffffffffW',
        'WffffffffffW',
        'WffffffffffW',
        'WffffffffffW',
        'WffffffffffW',
        'WWWWWdWWWWWW'
      ],
      warps: [{ x: 5, y: 9, to: 'canyon', tx: 23, ty: 12, dir: 'down' }],
      npcs: [],
      signs: [],
      encounters: {
        rate: 0.05,
        tiles: ['f'],
        table: ['scorpion', 'cactusCreep', 'tumbleweed'],
        max: 2,
        kinds: ['scorpion', 'cactus', 'tumbleweed']
      }
    },
    harbor: {
      music: 'harbor', outdoor: true, name: 'Saltwhistle Harbor',
      rows: [
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwLLwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwLLwwwwwwwwwwwwww',
        'wwwDDDDDDDDDDDGGDDDDDDDDDDwwww',
        'wwwDDDDDDDDDDDDDDDDDDDDDDwwwww',
        'wwwDDDDDDDDDDDDDDDDDDDDDDwwwww',
        'wwwDDDppppppppppppppppDDDwwwww',
        'wwwDDDpssssssssSsssssspDDwwwww',
        'wwwDDDpssssssssssssssspDDwwwww',
        'wwwDDDpsssrrrrsssssssspDDwwwww',
        'wwwDDDpsssrrrrsssssssspDDwwwww',
        'wwwDDDpssshdhhsssssssspDDwwwww',
        'wwwDDDpssssssssssssssspDDwwwww',
        'wwwDDDppppppppppppppppDDDwwwww',
        'wwwDDDDDDDDDDDDDDDDDDDDDDwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww'
      ],
      warps: [
        { x: 11, y: 12, to: 'shop3', tx: 5, ty: 6, dir: 'up' },
        { x: 14, y: 3, to: 'lighthouse', tx: 5, ty: 8, dir: 'up' }
      ],
      npcs: [
        { id: 'harborguy', sprite: 'keeper', x: 17, y: 9, dir: 'down', name: 'Sailor Stan', wander: true },
        { id: 'crabcash', sprite: 'kid', x: 20, y: 13, dir: 'left', name: 'Beach Kid' }
      ],
      signs: [
        { x: 15, y: 8, text: 'SALTWHISTLE HARBOR. Lighthouse closed. Keeper reports strange lights and strange fish.' }
      ],
      encounters: {
        rate: 0.055,
        tiles: ['s', 'D'],
        table: ['anglerfish', 'crab', 'seagull', 'blowfish'],
        max: 3,
        kinds: ['anglerfish', 'crab', 'seagull', 'blowfish']
      }
    },
    shop3: {
      music: 'harbor', outdoor: false,
      rows: [
        'WWWWWWWWWWWW',
        'WfffffffffbW',
        'WfffffffffbW',
        'WCCCCCCCCCCW',
        'WffffffffffW',
        'WffffffffffW',
        'WffffffffffW',
        'WWWWWEWWWWWW'
      ],
      warps: [{ x: 5, y: 7, to: 'harbor', tx: 11, ty: 13, dir: 'down' }],
      npcs: [
        { id: 'keeper3', sprite: 'keeper', x: 5, y: 2, dir: 'down', name: 'Clerk', shop: 'shop3' }
      ],
      signs: [],
      encounters: null
    },
    lighthouse: {
      music: 'finalboss', outdoor: false, name: 'Saltwhistle Lighthouse',
      rows: [
        'WWWWWWWWWWWW',
        'WffffffffffW',
        'WffWWffWWffW',
        'WffWWffWWffW',
        'WffffffffffW',
        'WffWWffWWffW',
        'WffWWffWWffW',
        'WffffffffffW',
        'WWWWWEWWWWWW'
      ],
      warps: [{ x: 5, y: 8, to: 'harbor', tx: 14, ty: 5, dir: 'down' }],
      npcs: [],
      signs: [],
      encounters: null
    }
  };

  const ENEMIES = {
    runawayDog: { name: 'Runaway Dog', hp: 14, atk: 5, def: 2, spd: 6, xp: 6, cash: 5, art: 'dog', skills: [] },
    ankleBiter: { name: 'Ankle-Biter', hp: 10, atk: 5, def: 1, spd: 8, xp: 7, cash: 8, art: 'kid', skills: [] },
    crow: { name: 'Spiteful Crow', hp: 10, atk: 5, def: 1, spd: 10, xp: 5, cash: 4, art: 'crow', skills: [] },
    skater: { name: 'Skittering Skateboard', hp: 18, atk: 7, def: 3, spd: 9, xp: 10, cash: 12, art: 'skater', skills: [] },
    scorpion: { name: 'Selfie Scorpion', hp: 26, atk: 11, def: 5, spd: 7, xp: 18, cash: 16, art: 'scorpion', skills: [] },
    tumbleweed: { name: 'Tumbleweed Troubadour', hp: 22, atk: 9, def: 3, spd: 5, xp: 15, cash: 10, art: 'tumbleweed', skills: [] },
    cactusCreep: { name: 'Cactus Creep', hp: 30, atk: 12, def: 6, spd: 4, xp: 22, cash: 20, art: 'cactus', skills: [] },
    vulture: { name: 'Vulture Vigilante', hp: 24, atk: 13, def: 4, spd: 12, xp: 20, cash: 18, art: 'vulture', skills: [] },
    anglerfish: { name: 'Angler Fish Salesman', hp: 38, atk: 17, def: 7, spd: 8, xp: 34, cash: 30, art: 'anglerfish', skills: [] },
    crab: { name: 'Crabby Cashier', hp: 34, atk: 15, def: 9, spd: 6, xp: 30, cash: 26, art: 'crab', skills: [] },
    seagull: { name: 'Seagull Snatcher', hp: 28, atk: 16, def: 5, spd: 14, xp: 28, cash: 22, art: 'seagull', skills: [] },
    blowfish: { name: 'Bloated Blowfish', hp: 40, atk: 18, def: 6, spd: 7, xp: 36, cash: 32, art: 'blowfish', skills: [] },
    bruce: { name: 'Bruiser Bruce', hp: 80, atk: 10, def: 5, spd: 8, xp: 70, cash: 120, art: 'bruce', boss: true, skills: [{ name: 'Wedgie Whip', type: 'dmg', power: 1.3, chance: 0.3 }] },
    rex: { name: 'Rustler Rex', hp: 180, atk: 18, def: 9, spd: 10, xp: 180, cash: 300, art: 'rex', boss: true, skills: [{ name: 'Lasso Spin', type: 'all', power: 0.7, chance: 0.35 }] },
    jimmyBoss: { name: 'Angler Jimmy', hp: 210, atk: 24, def: 10, spd: 12, xp: 120, cash: 0, art: 'jimmyboss', boss: true, skills: [{ name: 'Barbed Hook', type: 'dmg', power: 1.4, chance: 0.4 }, { name: 'Chum Storm', type: 'all', power: 0.8, chance: 0.3 }] },
    leviathan: { name: 'The Angler King Leviathan', hp: 360, atk: 26, def: 12, spd: 11, xp: 0, cash: 0, art: 'leviathan', boss: true, skills: [{ name: 'Tidal Slam', type: 'all', power: 0.9, chance: 0.4 }, { name: 'Abyssal Bite', type: 'dmg', power: 1.6, chance: 0.3 }] }
  };

  const FOCUS = {
    nathan: [
      { name: 'Spiral Pass', pp: 8, type: 'dmg', power: 2.2, desc: 'Rifles a perfect spiral at one foe.', lvl: 1 },
      { name: 'Gridiron Blitz', pp: 14, type: 'all', power: 1.4, desc: 'Sacks the whole line.', lvl: 5 },
      { name: 'Hail Mary', pp: 28, type: 'dmg', power: 3.6, desc: 'A desperation bomb. Untouchable.', lvl: 9 }
    ],
    mateo: [
      { name: 'Second Wind', pp: 6, type: 'heal', power: 55, desc: 'Heals one teammate.', lvl: 1 },
      { name: 'Long Stride', pp: 10, type: 'all', power: 1.2, desc: 'A steady hill-charge on all foes.', lvl: 4 },
      { name: 'Deep Breath', pp: 14, type: 'healAll', power: 40, desc: 'Heals the whole team.', lvl: 6 },
      { name: 'Pace Setters', pp: 8, type: 'buff', power: 8, desc: 'Raises team speed this battle.', lvl: 8 }
    ],
    jimmy: [
      { name: 'Cast Off', pp: 5, type: 'dmg', power: 1.6, desc: 'Flops a lure at one foe.', lvl: 1 },
      { name: 'Reel In', pp: 8, type: 'drain', power: 1.4, desc: 'Reels in a foe AND some cash.', lvl: 4 },
      { name: 'Chum Bomb', pp: 14, type: 'all', power: 1.1, desc: 'Gross. Effective.', lvl: 7 }
    ]
  };

  const ITEMS = {
    orangeSlices: { name: 'Halftime Orange Slices', kind: 'heal', heal: 45, price: 8, desc: 'Heals 45 HP. Team mom certified.' },
    sportsDrink: { name: 'Electro-Sport Drink', kind: 'ppheal', heal: 25, pp: 15, price: 14, desc: 'Heals 25 HP and 15 Focus.' },
    proteinBar: { name: 'Protein Bar', kind: 'heal', heal: 130, price: 32, desc: 'Heals 130 HP. Tastes like chalk.' },
    smellingSalts: { name: 'Smelling Salts', kind: 'revive', heal: 0.5, price: 40, desc: 'Revives a KO\'d teammate at half HP.' },
    cleats1: { name: 'Grass Cleats', kind: 'weapon', who: 'nathan', atk: 4, price: 45, desc: 'Nathan only. ATK +4.' },
    flats1: { name: 'Racing Flats', kind: 'weapon', who: 'mateo', atk: 4, price: 45, desc: 'Mateo only. ATK +4.' },
    rod1: { name: 'Carbon Rod', kind: 'weapon', who: 'jimmy', atk: 4, price: 45, desc: 'Jimmy only. ATK +4.' },
    jersey1: { name: 'Home Jersey', kind: 'armor', who: 'any', def: 3, price: 35, desc: 'Anyone. DEF +3.' },
    cleats2: { name: 'Turf Domination Cleats', kind: 'weapon', who: 'nathan', atk: 9, price: 110, desc: 'Nathan only. ATK +9.' },
    flats2: { name: 'Canyon Trail Shoes', kind: 'weapon', who: 'mateo', atk: 9, price: 110, desc: 'Mateo only. ATK +9.' },
    rod2: { name: 'Deep-Sea Troller', kind: 'weapon', who: 'jimmy', atk: 9, price: 110, desc: 'Jimmy only. ATK +9.' },
    jersey2: { name: 'Away Kit Armor', kind: 'armor', who: 'any', def: 7, price: 90, desc: 'Anyone. DEF +7.' },
    cleats3: { name: 'Golden Toe Cleats', kind: 'weapon', who: 'nathan', atk: 16, price: 240, desc: 'Nathan only. ATK +16.' },
    flats3: { name: 'Olympian Racers', kind: 'weapon', who: 'mateo', atk: 16, price: 240, desc: 'Mateo only. ATK +16.' },
    rod3: { name: 'Kraken-Pole Z', kind: 'weapon', who: 'jimmy', atk: 16, price: 240, desc: 'Jimmy only. ATK +16.' },
    jersey3: { name: 'All-Star Chineguard', kind: 'armor', who: 'any', def: 12, price: 200, desc: 'Anyone. DEF +12.' }
  };

  const SHOPS = {
    shop1: ['orangeSlices', 'sportsDrink', 'cleats1', 'flats1', 'rod1', 'jersey1'],
    shop2: ['orangeSlices', 'sportsDrink', 'proteinBar', 'cleats2', 'flats2', 'rod2', 'jersey2'],
    shop3: ['sportsDrink', 'proteinBar', 'smellingSalts', 'cleats3', 'flats3', 'rod3', 'jersey3']
  };

  window.WORLD = { SOLID, TILES, MAPS, ENEMIES, FOCUS, ITEMS, SHOPS };
})();
