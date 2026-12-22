// Draws the pet as SVG and plays its action animations.

export const SPECIES = {
  robot: { label: 'Pixel the robot pup', short: 'Robot pup', defaultName: 'Pixel', blurb: 'Loyal, beepy and always up for a task.' },
  owl: { label: 'Sage the owl', short: 'Owl', defaultName: 'Sage', blurb: 'Reads everything. Double-checks the facts.' },
  octopus: { label: 'Inky the octopus', short: 'Octopus', defaultName: 'Inky', blurb: 'Eight arms, eight tools, one big brain.' },
  fox: { label: 'Ziggy the fox', short: 'Fox', defaultName: 'Ziggy', blurb: 'Quick, curious and good at finding things.' },
};

const BASE = {
  robot: { body: '#38bdf8', belly: '#e0f2fe', dark: '#0369a1' },
  owl: { body: '#c08457', belly: '#fef3e2', dark: '#7c4a24' },
  octopus: { body: '#a78bfa', belly: '#ede9fe', dark: '#6d28d9' },
  fox: { body: '#fb923c', belly: '#fff7ed', dark: '#c2410c' },
};

export const PALETTES = {
  classic: null,
  pink: { body: '#f472b6', belly: '#fce7f3', dark: '#db2777' },
  mint: { body: '#34d399', belly: '#d1fae5', dark: '#059669' },
  sky: { body: '#38bdf8', belly: '#e0f2fe', dark: '#0284c7' },
  purple: { body: '#a78bfa', belly: '#ede9fe', dark: '#7c3aed' },
  gold: { body: '#fbbf24', belly: '#fef3c7', dark: '#d97706' },
  midnight: { body: '#64748b', belly: '#e2e8f0', dark: '#1e293b' },
  rainbow: { body: 'url(#rainbow)', belly: '#ffffff', dark: '#7c3aed' },
  ocean: { body: '#06b6d4', belly: '#cffafe', dark: '#0e7490' },
  forest: { body: '#65a30d', belly: '#ecfccb', dark: '#3f6212' },
  sunset: { body: 'url(#sunset)', belly: '#fff7ed', dark: '#c2410c' },
  lava: { body: 'url(#lava)', belly: '#fef3c7', dark: '#991b1b' },
  galaxy: { body: 'url(#galaxy)', belly: '#e9d5ff', dark: '#312e81' },
  candy: { body: 'url(#candy)', belly: '#ffffff', dark: '#be123c' },
  legendgold: { body: 'url(#legendgold)', belly: '#fffbeb', dark: '#a16207' },
};

// XP needed for each growth stage
export const STAGES = [
  { id: 'egg', name: 'Egg', xp: 0, scale: 1 },
  { id: 'baby', name: 'Baby', xp: 1, scale: 0.62 },
  { id: 'child', name: 'Kid', xp: 300, scale: 0.76 },
  { id: 'teen', name: 'Teen', xp: 1000, scale: 0.9 },
  { id: 'adult', name: 'Grown-up', xp: 2200, scale: 1 },
  { id: 'legend', name: 'Legend', xp: 4500, scale: 1 },
];

export function stageFor(xp, hatched) {
  if (!hatched) return STAGES[0];
  let s = STAGES[1];
  for (const st of STAGES.slice(1)) if (xp >= st.xp) s = st;
  return s;
}

export function nextStage(xp, hatched) {
  const cur = stageFor(xp, hatched);
  const i = STAGES.indexOf(cur);
  return STAGES[i + 1] || null;
}

const RAINBOW_DEF = `<defs><linearGradient id="rainbow" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#f87171"/><stop offset=".25" stop-color="#fbbf24"/>
  <stop offset=".5" stop-color="#4ade80"/><stop offset=".75" stop-color="#60a5fa"/>
  <stop offset="1" stop-color="#c084fc"/></linearGradient>
  <linearGradient id="sunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f472b6"/><stop offset=".55" stop-color="#fb923c"/><stop offset="1" stop-color="#facc15"/></linearGradient>
  <linearGradient id="lava" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset=".5" stop-color="#f97316"/><stop offset="1" stop-color="#dc2626"/></linearGradient>
  <radialGradient id="galaxy" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#a78bfa"/><stop offset=".5" stop-color="#6d28d9"/><stop offset="1" stop-color="#1e1b4b"/></radialGradient>
  <pattern id="candy" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="22" height="22" fill="#fff1f2"/><rect width="11" height="22" fill="#f43f5e"/></pattern>
  <linearGradient id="legendgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset=".45" stop-color="#facc15"/><stop offset=".7" stop-color="#fef9c3"/><stop offset="1" stop-color="#d97706"/></linearGradient>
  <radialGradient id="aura" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#fde047" stop-opacity=".75"/><stop offset=".6" stop-color="#facc15" stop-opacity=".25"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient></defs>`;

function eyes(x1, x2, y, mood, r = 7) {
  const one = (x) => {
    if (mood === 'sleep' || mood === 'sleepy') {
      return `<path d="M${x - r} ${y} q${r} ${r * 0.8} ${r * 2} 0" fill="none" stroke="#2b2350" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    if (mood === 'happy') {
      return `<path d="M${x - r} ${y + 2} q${r} ${-r * 1.6} ${r * 2} 0" fill="none" stroke="#2b2350" stroke-width="4" stroke-linecap="round"/>`;
    }
    const brow = mood === 'sad'
      ? `<path d="M${x - r} ${y - r - (x < 100 ? 3 : 7)} l${r * 2} ${x < 100 ? -4 : 4}" stroke="#2b2350" stroke-width="3" stroke-linecap="round"/>`
      : '';
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b2350"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.38}" fill="#fff"/>${brow}`;
  };
  return one(x1) + one(x2);
}

function mouth(x, y, mood, w = 10) {
  if (mood === 'happy') return `<path d="M${x - w} ${y} q${w} ${w * 1.2} ${w * 2} 0 z" fill="#9f1239"/><path d="M${x - w * 0.5} ${y + w * 0.55} q${w * 0.5} ${w * 0.4} ${w} 0" fill="#fb7185"/>`;
  if (mood === 'sad') return `<path d="M${x - w * 0.7} ${y + 5} q${w * 0.7} ${-w * 0.8} ${w * 1.4} 0" fill="none" stroke="#2b2350" stroke-width="3" stroke-linecap="round"/>`;
  if (mood === 'sleep' || mood === 'sleepy') return `<ellipse cx="${x}" cy="${y + 2}" rx="${w * 0.35}" ry="${w * 0.3}" fill="#2b2350"/>`;
  return `<path d="M${x - w * 0.7} ${y} q${w * 0.7} ${w * 0.8} ${w * 1.4} 0" fill="none" stroke="#2b2350" stroke-width="3" stroke-linecap="round"/>`;
}

const cheeks = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="8" ry="5" fill="#fb7185" opacity=".45"/><ellipse cx="${x2}" cy="${y}" rx="8" ry="5" fill="#fb7185" opacity=".45"/>`;

// Every pet gains something as it grows: baby -> child -> teen -> adult.
const AGE = { baby: 0, child: 1, teen: 2, adult: 3 };
const shine = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="#fff" opacity=".45"/>`;

function drawRobot(p, stage, mood) {
  const age = AGE[stage];
  const line = `stroke="${p.dark}" stroke-width="3"`;
  let s = '';
  if (age >= 3) s += `<path d="M58 128 l-26 -14 l4 22 l-10 12 l32 2 Z M142 128 l26 -14 l-4 22 l10 12 l-32 2 Z" fill="${p.belly}" ${line} stroke-linejoin="round"/>`; // jets
  s += `<path d="M138 150 q24 -4 22 -26" stroke="${p.dark}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="160" cy="122" r="${age >= 1 ? 7 : 5}" fill="#facc15" stroke="${p.dark}" stroke-width="2"/>`; // tail
  s += `<rect x="62" y="162" width="24" height="24" rx="9" fill="${p.dark}"/><rect x="114" y="162" width="24" height="24" rx="9" fill="${p.dark}"/>`;
  s += `<rect x="56" y="116" width="88" height="58" rx="24" fill="${p.body}" ${line}/>`;
  s += `<rect x="78" y="128" width="44" height="30" rx="10" fill="${p.belly}"/>`;
  if (age >= 2) s += `<circle cx="90" cy="143" r="4.5" fill="#22c55e"/><circle cx="100" cy="143" r="4.5" fill="#facc15"/><circle cx="110" cy="143" r="4.5" fill="#fb7185"/>`;
  else s += `<path d="M100 152 l-8 -8 a5 5 0 0 1 8 -6 a5 5 0 0 1 8 6 Z" fill="#fb7185"/>`;
  s += `<path d="M56 62 q-22 2 -20 38 q2 12 12 10 q10 -4 12 -24 Z M144 62 q22 2 20 38 q-2 12 -12 10 q-10 -4 -12 -24 Z" fill="${p.dark}"/>`; // floppy ears
  if (age >= 1) s += `<path d="M100 50 V34" stroke="${p.dark}" stroke-width="4"/><circle cx="100" cy="30" r="7" fill="${age >= 3 ? '#facc15' : '#fb7185'}" stroke="${p.dark}" stroke-width="2"/>`;
  s += `<rect x="52" y="50" width="96" height="70" rx="26" fill="${p.body}" ${line}/>`;
  s += `<rect x="63" y="62" width="74" height="46" rx="18" fill="${p.belly}"/>` + shine(72, 58);
  s += eyes(83, 117, 80, mood, 7) + cheeks(72, 128, 93);
  s += `<ellipse cx="100" cy="88" rx="6" ry="4" fill="#2b2350"/>` + mouth(100, 95, mood, 8);
  return { svg: s, hatY: 50 };
}

function drawOwl(p, stage, mood) {
  const age = AGE[stage];
  const line = `stroke="${p.dark}" stroke-width="3"`;
  let s = '';
  if (age >= 3) s += `<path d="M78 168 l-12 20 l18 -6 l6 8 l10 -10 l10 10 l6 -8 l18 6 l-12 -20 Z" fill="${p.dark}"/>`; // tail
  s += `<path d="M80 180 l-7 7 M80 180 v8 M80 180 l7 7 M120 180 l-7 7 M120 180 v8 M120 180 l7 7" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>`;
  const tuft = age === 0 ? 0 : 10 + age * 6;
  if (tuft) s += `<path d="M58 80 L${56 - age * 2} ${72 - tuft} L88 62 Z M142 80 L${144 + age * 2} ${72 - tuft} L112 62 Z" fill="${p.dark}" stroke="${p.dark}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<path d="M100 56 C142 56 154 92 152 130 C150 164 128 182 100 182 C72 182 50 164 48 130 C46 92 58 56 100 56 Z" fill="${p.body}" ${line}/>`;
  s += `<ellipse cx="100" cy="148" rx="32" ry="28" fill="${p.belly}"/>`;
  if (age >= 2) s += [[86, 140], [100, 140], [114, 140], [93, 152], [107, 152], [100, 164]].map(([x, y]) => `<path d="M${x - 5} ${y} q5 6 10 0" stroke="${p.dark}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".6"/>`).join('');
  const w = 12 + age * 2;
  s += `<ellipse cx="50" cy="136" rx="${w}" ry="30" fill="${p.dark}" transform="rotate(12 50 136)"/><ellipse cx="150" cy="136" rx="${w}" ry="30" fill="${p.dark}" transform="rotate(-12 150 136)"/>`;
  s += `<circle cx="79" cy="98" r="22" fill="${p.belly}" stroke="${p.dark}" stroke-width="2.5"/><circle cx="121" cy="98" r="22" fill="${p.belly}" stroke="${p.dark}" stroke-width="2.5"/>`;
  s += eyes(80, 120, 98, mood, 9) + cheeks(60, 140, 122);
  s += `<path d="M92 108 L108 108 L100 ${mood === 'happy' ? 124 : 120} Z" fill="#fbbf24" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/>`;
  if (age >= 3) s += `<path d="M97 98 h6" stroke="#2b2350" stroke-width="3"/><circle cx="79" cy="98" r="22" fill="none" stroke="#2b2350" stroke-width="3"/><circle cx="121" cy="98" r="22" fill="none" stroke="#2b2350" stroke-width="3"/>`; // reading glasses
  return { svg: s, hatY: 58 };
}

function drawOctopus(p, stage, mood) {
  const age = AGE[stage];
  const arm = d => `<path d="${d}" stroke="${p.dark}" stroke-width="19" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${p.body}" stroke-width="13" fill="none" stroke-linecap="round"/>`;
  let s = '';
  if (age >= 2) s += arm('M58 132 Q28 128 24 104') + arm('M142 132 Q172 128 176 104'); // raised arms
  s += arm('M62 140 Q36 152 30 174') + arm('M138 140 Q164 152 170 174');
  s += arm('M76 148 Q62 164 58 180') + arm('M124 148 Q138 164 142 180');
  s += arm('M92 150 Q88 168 86 181') + arm('M108 150 Q112 168 114 181');
  s += `<path d="M100 44 C146 44 158 84 148 116 C142 140 126 152 100 152 C74 152 58 140 52 116 C42 84 54 44 100 44 Z" fill="${p.body}" stroke="${p.dark}" stroke-width="3"/>`;
  if (age >= 1) s += `<circle cx="126" cy="64" r="6" fill="${p.belly}" opacity=".6"/><circle cx="138" cy="80" r="4" fill="${p.belly}" opacity=".6"/>`;
  if (age >= 2) s += [[30, 166], [170, 166], [59, 172], [141, 172], [25, 112], [175, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${p.belly}"/>`).join('');
  s += `<ellipse cx="74" cy="68" rx="11" ry="15" fill="#fff" opacity=".45" transform="rotate(28 74 68)"/>`;
  s += eyes(82, 118, 102, mood, 9) + cheeks(64, 136, 120) + mouth(100, 120, mood, 10);
  if (age >= 3) s += `<g transform="rotate(-20 24 92)"><rect x="21" y="78" width="6" height="26" rx="3" fill="#94a3b8"/><path d="M16 80 a8 8 0 1 1 16 0 l-5 -5 h-6 Z" fill="#64748b"/></g><g transform="rotate(20 176 92)"><rect x="173" y="78" width="6" height="26" rx="2" fill="#fbbf24"/><path d="M173 78 l3 -9 l3 9 Z" fill="#2b2350"/></g>`; // tools
  return { svg: s, hatY: 46 };
}

function drawFox(p, stage, mood) {
  const age = AGE[stage];
  const line = `stroke="${p.dark}" stroke-width="3" stroke-linejoin="round"`;
  const tail = (dir, big) => `<g transform="translate(${dir < 0 ? 200 : 0} 0) scale(${dir} 1)"><path d="M128 166 Q${168 + big} 172 ${172 + big} ${128 - big} Q${174 + big} ${104 - big} ${156 + big} ${94 - big} Q${158 + big} 132 126 146 Z" fill="${p.body}" ${line}/><path d="M${172 + big} ${126 - big} Q${174 + big} ${104 - big} ${156 + big} ${94 - big} Q${157 + big} ${112 - big} ${155 + big} ${118 - big} Q${164 + big} ${116 - big} ${172 + big} ${126 - big} Z" fill="${p.belly}"/></g>`;
  let s = tail(1, age * 4);
  if (age >= 3) s += tail(-1, 12); // a grown-up fox earns a second tail
  s += `<path d="M66 178 Q62 122 100 120 Q138 122 134 178 Z" fill="${p.body}" ${line}/>`;
  s += `<path d="M84 128 Q100 122 116 128 L108 160 Q100 170 92 160 Z" fill="${p.belly}"/>`;
  s += `<ellipse cx="80" cy="180" rx="14" ry="7" fill="${p.dark}"/><ellipse cx="120" cy="180" rx="14" ry="7" fill="${p.dark}"/>`;
  const e = 34 - age * 4;
  s += `<path d="M54 84 L${54 - age} ${e} L88 58 Z M146 84 L${146 + age} ${e} L112 58 Z" fill="${p.body}" ${line}/><path d="M61 72 L${59 - age} ${e + 14} L78 60 Z M139 72 L${141 + age} ${e + 14} L122 60 Z" fill="${p.dark}"/>`;
  s += `<path d="M100 52 C136 52 152 72 152 90 C152 104 126 128 100 130 C74 128 48 104 48 90 C48 72 64 52 100 52 Z" fill="${p.body}" ${line}/>`;
  s += `<path d="M50 94 C64 90 86 96 100 112 C114 96 136 90 150 94 C146 108 122 128 100 130 C78 128 54 108 50 94 Z" fill="${p.belly}"/>` + shine(80, 64);
  if (age >= 2) s += `<path d="M100 54 l-5 12 l5 8 l5 -8 Z" fill="${p.belly}"/>`;
  s += eyes(78, 122, 88, mood, 7) + cheeks(66, 134, 104);
  s += `<ellipse cx="100" cy="108" rx="6" ry="4.5" fill="#2b2350"/>` + mouth(100, 115, mood, 7);
  return { svg: s, hatY: 54 };
}

function drawEgg(species, p) {
  return `<ellipse cx="100" cy="128" rx="46" ry="56" fill="#fffbeb" stroke="#e7d7b8" stroke-width="3"/>
    <circle cx="82" cy="110" r="9" fill="${p.body}" opacity=".8"/><circle cx="116" cy="138" r="12" fill="${p.body}" opacity=".8"/>
    <circle cx="94" cy="158" r="7" fill="${p.body}" opacity=".8"/><circle cx="118" cy="98" r="5" fill="${p.body}" opacity=".8"/>
    <ellipse cx="80" cy="94" rx="9" ry="14" fill="#fff" opacity=".8" transform="rotate(20 80 94)"/>`;
}

const DRAW = { robot: drawRobot, owl: drawOwl, octopus: drawOctopus, fox: drawFox };

// Returns an SVG string for the pet.
export function petSVG({ species = 'robot', color = 'classic', hat = null, stage = 'baby', mood = 'ok' } = {}) {
  const p = PALETTES[color] || BASE[species];
  const st = STAGES.find(s => s.id === stage) || STAGES[1];
  let inner;
  if (stage === 'egg') {
    inner = `<g class="pet-body">${drawEgg(species, p)}</g>`;
  } else {
    // A Legend is a grown-up with a golden glow and sparkles.
    const legend = stage === 'legend';
    const { svg, hatY } = DRAW[species](p, legend ? 'adult' : stage, mood);
    const hatSvg = hat ? `<text x="100" y="${hatY + 8}" text-anchor="middle" font-size="46" class="pet-hat">${hat}</text>` : '';
    const aura = legend ? '<ellipse cx="100" cy="118" rx="96" ry="84" fill="url(#aura)" class="legend-aura"/>' : '';
    const sparks = legend ? [[28, 60, 9], [172, 74, 7], [40, 150, 6], [166, 140, 8], [100, 18, 6]].map(([x, y, r], k) =>
      `<path d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z" fill="#facc15" class="legend-spark ls${k}"/>`).join('') : '';
    inner = `${aura}<g class="pet-body" transform="translate(100 186) scale(${st.scale}) translate(-100 -186)">${svg}${hatSvg}</g>${sparks}`;
  }
  return `<svg viewBox="0 0 200 200" class="pet-svg" aria-hidden="true">${RAINBOW_DEF}
    <ellipse cx="100" cy="188" rx="${stage === 'egg' ? 42 : 58 * st.scale}" ry="7" fill="#000" opacity=".12" class="pet-shadow"/>${inner}</svg>`;
}

const FOOD_EMOJI = { apple: '🍎', carrot: '🥕', banana: '🍌', pizza: '🍕', cake: '🍰', cookie: '🍪', fish: '🐟', berries: '🫐', berry: '🫐', cheese: '🧀', bread: '🍞', icecream: '🍦', 'ice cream': '🍦', sushi: '🍣', taco: '🌮', burger: '🍔', watermelon: '🍉', strawberry: '🍓', grapes: '🍇', egg: '🥚', seeds: '🌻', worm: '🪱', mango: '🥭', pear: '🍐', orange: '🍊', lemon: '🍋', cherry: '🍒', donut: '🍩', toast: '🍞', salad: '🥗', soup: '🍲', popcorn: '🍿', chocolate: '🍫', candy: '🍬', pie: '🥧', noodles: '🍜', rice: '🍚', corn: '🌽', broccoli: '🥦', peas: '🫛' };
const TOY_EMOJI = { ball: '⚽', frisbee: '🥏', kite: '🪁', yoyo: '🪀', blocks: '🧱', teddy: '🧸', drum: '🥁', guitar: '🎸', balloon: '🎈', duck: '🦆', puzzle: '🧩', robot: '🤖', bubbles: '🫧', game: '🎮', tennis: '🎾', basketball: '🏀', football: '🏈' };

const ITEM_EMOJI = { ...TOY_EMOJI, stick: '🦴', bone: '🦴', newspaper: '📰', paper: '📰', slipper: '🥿', shoe: '👟', sock: '🧦', key: '🔑', keys: '🔑', hat: '🧢', book: '📕', letter: '✉️', mail: '✉️', email: '📧', coffee: '☕', phone: '📱', pen: '🖊️', apple: '🍎', star: '⭐', gem: '💎', coin: '🪙', flower: '🌸', leaf: '🍃', shell: '🐚', report: '📄', file: '📄' };
const BUILD_EMOJI = { tower: '🗼', bridge: '🌉', castle: '🏰', house: '🏠', home: '🏠', rocket: '🚀', boat: '⛵', car: '🚗', robot: '🤖', snowman: '⛄', tent: '⛺', wall: '🧱', fort: '🏯', igloo: '🛖', school: '🏫', office: '🏢', shop: '🏪', stadium: '🏟️', temple: '🛕' };
const PAINT = { red: '#ef4444', orange: '#f97316', yellow: '#facc15', green: '#22c55e', blue: '#3b82f6', purple: '#a855f7', pink: '#ec4899', black: '#1f2937', white: '#f8fafc', brown: '#92400e', grey: '#9ca3af', gray: '#9ca3af', gold: '#eab308', teal: '#14b8a6', navy: '#1e3a8a', silver: '#cbd5e1' };

const ROLE_EMOJI = { chef: '👩‍🍳', cook: '🍳', teacher: '🧑‍🏫', trainer: '🧑‍🏫', doctor: '🩺', nurse: '🩺', detective: '🕵️', editor: '✏️', writer: '✍️', artist: '🎨', scientist: '🔬', pilot: '✈️', gardener: '🌻', coach: '📣', guide: '🧭', librarian: '📚', astronaut: '🚀', manager: '💼' };
// Tricks that show the learner's text in a speech bubble.
const SPEAK = {
  factcheck: t => `🔍 Checking: ${t}`,
  act_as: t => `Ta-da! I'm your ${t}.`,
  tick: t => `✅ ${t}`,
  look_up: t => `📖 Looking up: ${t}`,
  cite: t => `🔖 ${t}`,
  use_tool: t => `🔧 Using: ${t}`,
  ask_first: t => `✋ May I ${t}?`,
  predict: t => `🔮 I predict: ${t}`,
  score: t => `📊 ${t}`,
};
export function roleEmoji(name) {
  const words = String(name || '').toLowerCase().split(/\W+/);
  return ROLE_EMOJI[words.find(w => ROLE_EMOJI[w])] || '🎭';
}
export function itemEmoji(name) {
  const k = String(name || '').toLowerCase().trim();
  return ITEM_EMOJI[k] || ITEM_EMOJI[k.replace(/s$/, '')] || FOOD_EMOJI[k] || '🎁';
}
export function buildEmoji(name) {
  const k = String(name || '').toLowerCase().trim();
  return BUILD_EMOJI[k] || BUILD_EMOJI[k.replace(/s$/, '')] || '🧱';
}
export function paintColour(name) {
  const k = String(name || '').toLowerCase().trim();
  if (PAINT[k]) return PAINT[k];
  if (/^#[0-9a-f]{3,8}$/i.test(k)) return k;
  return 'linear-gradient(135deg,#f87171,#fbbf24,#4ade80,#60a5fa,#c084fc)';
}

export function foodEmoji(name) {
  const k = String(name || '').toLowerCase().trim();
  return FOOD_EMOJI[k] || FOOD_EMOJI[k.replace(/s$/, '')] || '🍽️';
}
export function toyEmoji(name) {
  const k = String(name || '').toLowerCase().trim();
  return TOY_EMOJI[k] || TOY_EMOJI[k.replace(/s$/, '')] || '🎁';
}

const wait = ms => new Promise(r => setTimeout(r, ms));

// A stage element (div.pet-stage) that can render the pet and play actions on it.
export class PetStage {
  constructor(el, getLook) {
    this.el = el;
    this.getLook = getLook;
    this.token = 0;
    el.classList.add('pet-stage');
    el.innerHTML = '<div class="pet-wrap idle"></div><div class="pet-fx"></div><div class="pet-bubble" hidden></div>';
    this.wrap = el.querySelector('.pet-wrap');
    this.fx = el.querySelector('.pet-fx');
    this.bubble = el.querySelector('.pet-bubble');
    this.render();
  }

  render(moodOverride) {
    const look = this.getLook();
    this.wrap.innerHTML = petSVG({ ...look, mood: moodOverride || look.mood });
  }

  stop() {
    this.token++;
    this.bubble.hidden = true;
    this.fx.innerHTML = '';
    this.wrap.className = 'pet-wrap idle';
    this.render();
  }

  async play(actions = []) {
    this.stop();
    const my = this.token;
    const list = actions.slice(0, 40);
    for (const act of list) {
      if (my !== this.token) return;
      await this.doAction(act);
      await wait(120);
    }
    if (my !== this.token) return;
    this.render();
    this.wrap.className = 'pet-wrap idle';
    if (list.length) setTimeout(() => { if (my === this.token) this.bubble.hidden = true; }, 1600);
  }

  async celebrate() {
    await this.doAction({ a: 'jump' });
    await this.doAction({ a: 'spin' });
  }

  async doAction(act) {
    const a = act.a;
    const anim = (cls, ms) => {
      this.wrap.className = 'pet-wrap ' + cls;
      return wait(ms);
    };
    this.bubble.hidden = true;
    if (a === 'say') {
      this.render('happy');
      this.bubble.textContent = act.text;
      this.bubble.hidden = false;
      await anim('talk', 1100);
    } else if (a === 'eat') {
      this.fxItem(foodEmoji(act.food), 'fx-food');
      this.render('happy');
      await anim('chomp', 900);
    } else if (a === 'play') {
      this.fxItem(toyEmoji(act.toy), 'fx-toy');
      this.render('happy');
      await anim('jump', 900);
    } else if (a === 'sleep') {
      this.render('sleep');
      this.fxItem('💤', 'fx-zzz');
      await anim('snooze', 1300);
      this.render();
    } else if (a === 'jump' || a === 'spin' || a === 'dance' || a === 'wave') {
      this.render('happy');
      await anim(a, a === 'dance' ? 1000 : 700);
    } else if (a === 'wiggle' || a === 'roll' || a === 'backflip') {
      this.render('happy');
      await anim(a, a === 'roll' ? 1000 : 900);
    } else if (a === 'sing') {
      this.render('happy');
      this.bubble.textContent = '🎵 ' + act.text + ' 🎶';
      this.bubble.hidden = false;
      this.fxItem('🎵', 'fx-note');
      setTimeout(() => this.fxItem('🎶', 'fx-note fx-note2'), 350);
      await anim('sway', 1300);
    } else if (a === 'chatter') {
      // One word at a time, the way an LLM streams its reply.
      this.render('happy');
      this.bubble.textContent = '';
      this.bubble.hidden = false;
      this.wrap.className = 'pet-wrap talk';
      const my = this.token;
      for (const w of String(act.text).split(/\s+/).slice(0, 24)) {
        if (my !== this.token) return;
        this.bubble.textContent += (this.bubble.textContent ? ' ' : '') + w;
        await wait(230);
      }
      await wait(700);
    } else if (SPEAK[a]) {
      this.render('happy');
      this.bubble.textContent = SPEAK[a](act.text);
      this.bubble.hidden = false;
      const prop = { factcheck: '🔍', look_up: '📖', cite: '🔖', use_tool: '🔧', ask_first: '✋', predict: '🔮', score: '📊' }[a] || (a === 'act_as' && roleEmoji(act.text));
      if (prop) this.fxItem(prop, 'fx-fetch');
      await anim(a === 'act_as' ? 'spin' : 'talk', 1300);
    } else if (a === 'fetch') {
      this.fxItem(itemEmoji(act.item), 'fx-fetch');
      this.render('happy');
      await anim('fetchrun', 1200);
    } else if (a === 'fly') {
      this.render('happy');
      await anim('fly', 1300);
    } else if (a === 'paint') {
      const sp = document.createElement('span');
      sp.className = 'fx fx-paint';
      sp.style.background = paintColour(act.colour);
      this.fx.appendChild(sp);
      setTimeout(() => sp.remove(), 1400);
      this.fxItem('🖌️', 'fx-brush');
      this.render('happy');
      await anim('wave', 900);
    } else if (a === 'build') {
      this.fxItem(buildEmoji(act.thing), 'fx-build');
      this.render('happy');
      await anim('chomp', 1000);
    } else if (a === 'magic') {
      ['✨', '⭐', '✨', '💫'].forEach((e, k) => setTimeout(() => this.fxItem(e, `fx-spark fx-spark${k}`), k * 150));
      this.render('happy');
      await anim('spin', 1100);
    }
    this.wrap.className = 'pet-wrap';
  }

  fxItem(emoji, cls) {
    const s = document.createElement('span');
    s.className = 'fx ' + cls;
    s.textContent = emoji;
    this.fx.appendChild(s);
    setTimeout(() => s.remove(), 1400);
  }
}
