// Can you spot real randomness?
// Part 1: you fake 20 coin flips, the code guesses if a human or a computer made them.
// Part 2: true RNG crits vs the sneaky RNG games use so you don't rage quit.

const $ = (id) => document.getElementById(id);

// ================= part 1: human or computer? =================

const TOTAL = 20;
const HUMAN_CUT = -1.6; // lower score = more human

let flips = []; // 0 = tails, 1 = heads

function flipStats(f) {
  const n = f.length;
  let heads = 0;
  let longest = 0;
  let run = 0;
  let same = 0; // pairs like HH or TT
  let alt = 0;  // longest alternating run like HTHT
  let altRun = 0;
  for (let i = 0; i < n; i++) {
    if (f[i] === 1) heads++;
    if (i === 0) {
      run = 1;
      altRun = 1;
    } else if (f[i] === f[i - 1]) {
      run++;
      same++;
      altRun = 1;
    } else {
      run = 1;
      altRun++;
    }
    if (run > longest) longest = run;
    if (altRun > alt) alt = altRun;
  }
  // super regular patterns like HTHTHT or HHTTHHTT
  let p2 = n >= 8;
  for (let i = 2; i < n; i++) if (f[i] !== f[i - 2]) p2 = false;
  let p4 = n >= 12;
  for (let i = 4; i < n; i++) if (f[i] !== f[i - 4]) p4 = false;
  return { n: n, heads: heads, tails: n - heads, longest: longest, same: same, alt: alt, p2: p2, p4: p4 };
}

// people hate long streaks and love neat patterns, so those push the score down (= human)
function humanScore(f) {
  const s = flipStats(f);
  const n = s.n;
  if (n < 6) return 0;
  let score = 0;
  if (s.longest <= 2) score -= 3.0;
  else if (s.longest === 3) score -= 1.6;
  else if (s.longest === 4) score += 1.0;
  else score += 2.4;
  const sd = Math.sqrt(n - 1) / 2; // how much the HH/TT pair count normally jumps around
  const z = (s.same - (n - 1) / 2) / sd;
  if (z < -0.7) score -= 1.0; // switching sides way too much
  if (s.alt >= 6) score -= 1.0; // full HTHTHT runs
  if (s.p2 || s.p4) score -= 2.0;
  return score;
}

function guess(f) {
  if (f.length < 8) return null;
  const score = humanScore(f);
  const human = score <= HUMAN_CUT;
  const margin = human ? HUMAN_CUT - score : score - HUMAN_CUT;
  let conf = 58 + Math.min(35, margin * 11);
  conf = 50 + (conf - 50) * Math.min(1, (f.length - 5) / 15); // with 8 flips it's not sure yet
  return { human: human, conf: Math.round(conf) };
}

// the 20 empty boxes
const slots = [];
for (let i = 0; i < TOTAL; i++) {
  const d = document.createElement('div');
  d.className = 'slot';
  $('flips').appendChild(d);
  slots.push(d);
}

function renderFlips() {
  for (let i = 0; i < TOTAL; i++) {
    const d = slots[i];
    if (i < flips.length) {
      d.className = 'slot ' + (flips[i] ? 'h' : 't');
      d.textContent = flips[i] ? 'H' : 'T';
    } else {
      d.className = 'slot';
      d.textContent = '';
    }
  }
  if (flips.length === 0) {
    $('live-stats').textContent = 'No flips yet. Try to sound random.';
  } else {
    const s = flipStats(flips);
    $('live-stats').textContent = 'Heads ' + s.heads + ' · Tails ' + s.tails +
      ' · longest streak ' + s.longest + ' · flips ' + flips.length + '/' + TOTAL;
  }
}

function renderGuess() {
  const g = guess(flips);
  const box = $('guess');
  if (!g) {
    box.className = 'guess';
    $('guess-icon').textContent = '?';
    if (flips.length === 0) {
      $('guess-title').textContent = 'Waiting for your flips';
      $('guess-sub').textContent = 'Make 8 flips and the guessing starts.';
    } else {
      $('guess-title').textContent = 'Not enough flips yet';
      $('guess-sub').textContent = 'Make ' + (8 - flips.length) + ' more and I will guess.';
    }
    return;
  }
  if (g.human) {
    box.className = 'guess human';
    $('guess-icon').textContent = 'H';
    $('guess-title').textContent = 'My guess: a human made this';
    $('guess-sub').textContent = g.conf + '% sure. I can still change my mind if you get messy.';
  } else {
    box.className = 'guess machine';
    $('guess-icon').textContent = 'AI';
    $('guess-title').textContent = 'My guess: a computer made this';
    $('guess-sub').textContent = g.conf + '% sure. Keep going, prove me wrong.';
  }
}

function finishFlips() {
  const g = guess(flips);
  const s = flipStats(flips);
  const verdict = $('verdict');
  const box = $('reveal');

  if (g.human) {
    verdict.className = 'verdict human';
    verdict.textContent = 'Caught you. That is a human.';
    $('why').textContent = 'Your flips are too neat. You kept the streaks short and the sides nice and balanced. A real coin does not care about being neat.';
  } else {
    verdict.className = 'verdict machine';
    verdict.textContent = 'Hmm. That looks like a computer.';
    $('why').textContent = 'You let the streaks get long or the pattern got too clean. Either you are a great faker, or you cheated with a real coin or a computer.';
  }

  const facts = [];
  facts.push('<b>' + s.heads + ' heads, ' + s.tails + ' tails</b>');
  facts.push('Longest streak: <b>' + s.longest + ' in a row</b>');
  facts.push('Same side twice in a row: <b>' + s.same + ' out of ' + (s.n - 1) + ' pairs</b>');
  facts.push('Longest back-and-forth run: <b>' + s.alt + '</b>');
  if (s.p2 || s.p4) facts.push('Your flips repeat in a <b>perfect pattern</b>. Coins basically never do that.');
  $('facts').innerHTML = facts.map((x) => '<li>' + x + '</li>').join('');

  if (s.longest >= 4) {
    $('fact-note').textContent = 'Fun fact: in 20 real flips there is a streak of 4 or more about 3 times out of 4. Five in a row happens almost half the time.';
  } else {
    $('fact-note').textContent = 'Fun fact: in 20 real flips there is a streak of 4 or more about 3 times out of 4. Yours never went past ' + s.longest + '.';
  }

  box.hidden = false;
  $('heads-btn').disabled = true;
  $('tails-btn').disabled = true;
  $('again-btn').hidden = false;
  showRealFlips();
}

function addFlip(v) {
  if (flips.length >= TOTAL) return;
  flips.push(v);
  renderFlips();
  if (flips.length === TOTAL) {
    renderGuess();
    finishFlips();
  } else {
    renderGuess();
  }
}

// a real 20 flips from the computer, to compare with yours
const realSlots = [];
for (let i = 0; i < TOTAL; i++) {
  const d = document.createElement('div');
  d.className = 'slot';
  $('real-flips').appendChild(d);
  realSlots.push(d);
}

function showRealFlips() {
  const real = [];
  for (let i = 0; i < TOTAL; i++) real.push(Math.random() < 0.5 ? 0 : 1);
  const s = flipStats(real);

  // find the longest streak so we can put a green box around it
  let runStart = 0;
  let bestStart = 0;
  let bestLen = 1;
  for (let i = 1; i < TOTAL; i++) {
    if (real[i] !== real[i - 1]) runStart = i;
    const len = i - runStart + 1;
    if (len > bestLen) {
      bestLen = len;
      bestStart = runStart;
    }
  }
  for (let i = 0; i < TOTAL; i++) {
    const inStreak = i >= bestStart && i < bestStart + bestLen;
    realSlots[i].className = 'slot ' + (real[i] ? 'h' : 't') + (inStreak ? ' streak' : '');
    realSlots[i].textContent = real[i] ? 'H' : 'T';
  }

  const g = guess(real);
  const what = g.human
    ? 'my detector would even guess <b>human</b> here. Real coins fool it all the time.'
    : 'my detector would guess <b>computer</b>.';
  $('real-flips-info').innerHTML = 'Longest streak: <b>' + s.longest + ' in a row</b> (green box) · ' +
    s.heads + ' heads, ' + s.tails + ' tails · ' + what;
}
$('real-flips-btn').onclick = showRealFlips;

$('heads-btn').onclick = () => addFlip(1);
$('tails-btn').onclick = () => addFlip(0);
$('again-btn').onclick = () => {
  flips = [];
  $('reveal').hidden = true;
  $('heads-btn').disabled = false;
  $('tails-btn').disabled = false;
  $('again-btn').hidden = true;
  renderFlips();
  renderGuess();
};

// ================= part 2: real crits vs game crits =================

const CRIT_BASE = 0.2;
// PRD_C is picked so the average crit rate is still 20%.
// Games like Dota and Warcraft use this trick: hit chance = C * (misses in a row + 1)
const PRD_C = 0.0557;
const TRACK = 40;

function makeDice() {
  return { attacks: 0, crits: 0, dry: 0, maxDry: 0, log: [] };
}
const dice = { real: makeDice(), game: makeDice() };

function nextChance(mode, d) {
  if (mode === 'real') return CRIT_BASE;
  return Math.min(1, PRD_C * (d.dry + 1));
}

const trackCells = {};
for (const mode of ['real', 'game']) {
  trackCells[mode] = [];
  for (let i = 0; i < TRACK; i++) {
    const cell = document.createElement('i');
    $(mode + '-track').appendChild(cell);
    trackCells[mode].push(cell);
  }
}

function renderDice(mode, times, lastHit) {
  const d = dice[mode];
  const p = nextChance(mode, d);

  $(mode + '-attacks').textContent = d.attacks;
  $(mode + '-crits').textContent = d.crits;
  $(mode + '-rate').textContent = d.attacks ? Math.round(d.crits / d.attacks * 100) + '%' : '–';
  $(mode + '-dry').textContent = d.dry;
  $(mode + '-maxdry').textContent = d.maxDry;

  if (mode === 'real') {
    $(mode + '-chance').textContent = 'Next hit: 20% crit. Always.';
  } else {
    $(mode + '-chance').textContent = 'Next hit: ' + (p * 100).toFixed(1) + '% crit (20% on average)';
  }
  $(mode + '-chance-fill').style.width = Math.round(p * 100) + '%';

  // draw the last 40 attacks, newest on the right
  const cells = trackCells[mode];
  const start = TRACK - d.log.length;
  for (let i = 0; i < TRACK; i++) {
    const c = cells[i];
    const hit = i >= start ? d.log[i - start] : null;
    c.className = hit === null ? '' : hit ? 'crit' : 'miss';
  }

  let m;
  if (times > 1) {
    m = mode === 'real'
      ? 'Real dice do not remember your last hit.'
      : 'Game dice quietly raise your chance until you crit.';
  } else if (mode === 'real') {
    m = lastHit ? 'Crit!' : (d.dry >= 5 ? 'Miss. ' + d.dry + ' misses in a row now.' : 'Miss.');
  } else if (lastHit) {
    m = 'Crit! Crit chance drops back to the bottom.';
  } else {
    m = 'Miss. Your next crit chance just went up.';
  }
  $(mode + '-msg').textContent = m;
}

function attack(mode, times) {
  const d = dice[mode];
  let lastHit = false;
  for (let k = 0; k < times; k++) {
    const crit = Math.random() < nextChance(mode, d);
    d.attacks++;
    if (crit) {
      d.crits++;
      d.dry = 0;
    } else {
      d.dry++;
      if (d.dry > d.maxDry) d.maxDry = d.dry;
    }
    d.log.push(crit);
    if (d.log.length > TRACK) d.log.shift();
    lastHit = crit;
  }
  renderDice(mode, times, lastHit);
}

$('real-attack').onclick = () => attack('real', 1);
$('real-burst').onclick = () => attack('real', 30);
$('real-auto').onclick = () => attack('real', 200);
$('game-attack').onclick = () => attack('game', 1);
$('game-burst').onclick = () => attack('game', 30);
$('game-auto').onclick = () => attack('game', 200);

// ================= reset everything =================

$('reset-all').onclick = () => {
  flips = [];
  $('reveal').hidden = true;
  $('heads-btn').disabled = false;
  $('tails-btn').disabled = false;
  $('again-btn').hidden = true;
  renderFlips();
  renderGuess();

  for (const mode of ['real', 'game']) {
    dice[mode] = makeDice();
    renderDice(mode, 0, false);
    $(mode + '-msg').textContent = 'Hit Attack a bunch of times.';
  }
};

// ---------- start ----------
renderFlips();
renderGuess();
renderDice('real', 0, false);
renderDice('game', 0, false);
