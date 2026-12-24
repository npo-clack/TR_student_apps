const symbolPool = [
  '7',
  '🍒', '🍒',
  '🍇', '🍇', '🍇',
  '🍊', '🍊', '🍊',
  '🍌', '🍌', '🍌', '🍌',
  '🍎', '🍎', '🍎', '🍎'
];

const payouts = {
  '7': 50,
  '🍒': 15,
  '🍇': 10,
  '🍊': 8,
  '🍌': 5,
  '🍎': 5
};

const MAX_BET = 100;
const MAX_COINS = 999;

const reelsEl = document.getElementById('reels');
const stopBtnsEl = document.getElementById('stopButtons');
const msgEl = document.getElementById('resultMsg');
const container = document.getElementById('slotContainer');
const coinEl = document.getElementById('coinCount');
const betEl = document.getElementById('betCount');
const betUpBtn = document.getElementById('betUpBtn');
const betDownBtn = document.getElementById('betDownBtn');
const betUp10Btn = document.getElementById('betUp10Btn');
const betDown10Btn = document.getElementById('betDown10Btn');
const betMaxBtn = document.getElementById('betMaxBtn');
const betMinBtn = document.getElementById('betMinBtn');
const startBtn = document.getElementById('startBtn');
const payoutTableEl = document.getElementById('payoutTable');

let coins = 100;
let bet = 1;
let spinning = [false, false, false];
let animId = null;
let lastTime = 0;
const speed = 120;

let board = [
  ['🍒', '🍒', '🍒'],
  ['🍒', '🍒', '🍒'],
  ['🍒', '🍒', '🍒']
];
let cells = [[], [], []];
let stopButtons = [];

// Web Audio API 効果音システム
let audioCtx = null;

function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, type, duration, delay = 0, vol = 0.1) {
  initAudio();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(audioCtx.currentTime + delay);
  osc.stop(audioCtx.currentTime + delay + duration);
}

function soundBet() { playTone(880, 'sine', 0.06, 0, 0.08); }
function soundStart() {
  playTone(523.25, 'square', 0.08, 0, 0.08);
  playTone(659.25, 'square', 0.08, 0.06, 0.08);
  playTone(783.99, 'square', 0.12, 0.12, 0.08);
}
function soundTick() { playTone(220, 'triangle', 0.03, 0, 0.03); }
function soundStop() { playTone(150, 'square', 0.1, 0, 0.12); }

function soundWinNormal() {
  [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
    playTone(freq, 'triangle', 0.2, i * 0.08, 0.12);
  });
}

function soundWinSeven() {
  const melody = [
    { f: 523.25, d: 0.12, t: 0.00 },
    { f: 523.25, d: 0.12, t: 0.14 },
    { f: 523.25, d: 0.12, t: 0.28 },
    { f: 659.25, d: 0.25, t: 0.42 },
    { f: 587.33, d: 0.15, t: 0.70 },
    { f: 659.25, d: 0.15, t: 0.88 },
    { f: 783.99, d: 0.25, t: 1.06 },
    { f: 1046.50, d: 0.60, t: 1.35 }
  ];
  melody.forEach(n => {
    playTone(n.f, 'sawtooth', n.d, n.t, 0.1);
    playTone(n.f * 1.5, 'triangle', n.d, n.t, 0.06);
  });
}

// コイン・ベット・配当表管理
function renderPayoutTable() {
  payoutTableEl.innerHTML = '';
  Object.entries(payouts).forEach(([sym, baseRate]) => {
    const item = document.createElement('div');
    item.className = sym === '7' ? 'payout-item seven' : 'payout-item';
    item.textContent = `${sym}×3 : ${baseRate * bet}枚`;
    payoutTableEl.appendChild(item);
  });
}

function updateDisplay() {
  coinEl.textContent = coins;
  betEl.textContent = bet;
  renderPayoutTable();
}

function changeBet(delta) {
  if (spinning.some(s => s)) return;
  const maxAllowed = Math.max(1, Math.min(MAX_BET, coins));
  const nextBet = Math.min(maxAllowed, Math.max(1, bet + delta));
  if (nextBet !== bet) {
    bet = nextBet;
    soundBet();
    updateDisplay();
  }
}

betUpBtn.onclick = () => changeBet(1);
betDownBtn.onclick = () => changeBet(-1);
betUp10Btn.onclick = () => changeBet(10);
betDown10Btn.onclick = () => changeBet(-10);

betMaxBtn.onclick = () => {
  if (spinning.some(s => s)) return;
  const targetBet = Math.min(MAX_BET, coins);
  if (targetBet >= 1 && bet !== targetBet) {
    bet = targetBet;
    soundBet();
    updateDisplay();
  }
};

betMinBtn.onclick = () => {
  if (spinning.some(s => s)) return;
  if (bet !== 1) {
    bet = 1;
    soundBet();
    updateDisplay();
  }
};

function setBetButtonsDisabled(disabled) {
  betUpBtn.disabled = disabled;
  betDownBtn.disabled = disabled;
  betUp10Btn.disabled = disabled;
  betDown10Btn.disabled = disabled;
  betMaxBtn.disabled = disabled;
  betMinBtn.disabled = disabled;
}

// スロット本体ロジック
for (let c = 0; c < 3; c++) {
  const col = document.createElement('div');
  col.className = 'reel-col';
  for (let r = 0; r < 3; r++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.textContent = board[c][r];
    col.appendChild(cell);
    cells[c][r] = cell;
  }
  reelsEl.appendChild(col);

  const btn = document.createElement('button');
  btn.textContent = `止める${c + 1}`;
  btn.disabled = true;
  btn.onclick = () => stopReel(c);
  stopBtnsEl.appendChild(btn);
  stopButtons.push(btn);
}

renderPayoutTable();

function getRandomSymbol() {
  return symbolPool[Math.floor(Math.random() * symbolPool.length)];
}

function loop(timestamp) {
  if (timestamp - lastTime >= speed) {
    lastTime = timestamp;
    soundTick();
    for (let c = 0; c < 3; c++) {
      if (!spinning[c]) continue;
      const next = getRandomSymbol();
      board[c] = [next, ...board[c].slice(0, 2)];
      for (let r = 0; r < 3; r++) {
        cells[c][r].textContent = board[c][r];
      }
    }
  }
  if (spinning.some(s => s)) {
    animId = requestAnimationFrame(loop);
  }
}

startBtn.onclick = () => {
  if (spinning.some(s => s)) return;

  if (coins <= 0) {
    coins = 100;
    bet = 1;
    updateDisplay();
    msgEl.textContent = '🪙 コインを100枚補充しました！';
    msgEl.style.color = '#2ecc71';
    return;
  }

  if (coins < bet) bet = coins;

  coins -= bet;
  updateDisplay();
  soundStart();

  msgEl.textContent = '';
  container.classList.remove('win-normal', 'win-seven');
  reelsEl.classList.add('spinning');
  cells.flat().forEach(cell => cell.classList.remove('win', 'win-seven-cell'));

  startBtn.disabled = true;
  setBetButtonsDisabled(true);
  stopButtons.forEach(btn => btn.disabled = false);

  spinning = [true, true, true];
  lastTime = performance.now();
  animId = requestAnimationFrame(loop);
};

function stopReel(c) {
  if (!spinning[c]) return;
  spinning[c] = false;
  stopButtons[c].disabled = true;
  soundStop();

  if (spinning.every(s => !s)) {
    cancelAnimationFrame(animId);
    reelsEl.classList.remove('spinning');
    startBtn.disabled = false;
    setBetButtonsDisabled(false);
    checkResult();
  }
}

function checkResult() {
  const lines = [
    [{ col: 0, row: 0 }, { col: 1, row: 0 }, { col: 2, row: 0 }], // 上段（横）
    [{ col: 0, row: 1 }, { col: 1, row: 1 }, { col: 2, row: 1 }], // 中段（横）
    [{ col: 0, row: 2 }, { col: 1, row: 2 }, { col: 2, row: 2 }], // 下段（横）
    [{ col: 0, row: 0 }, { col: 1, row: 1 }, { col: 2, row: 2 }], // 左上→右下（斜め）
    [{ col: 0, row: 2 }, { col: 1, row: 1 }, { col: 2, row: 0 }]  // 左下→右上（斜め）
  ];

  let wins = 0;
  let totalReward = 0;
  let isSevenWin = false;

  lines.forEach(line => {
    const p0 = line[0];
    const p1 = line[1];
    const p2 = line[2];
    const s0 = board[p0.col][p0.row];
    const s1 = board[p1.col][p1.row];
    const s2 = board[p2.col][p2.row];

    if (s0 === s1 && s1 === s2) {
      wins++;
      totalReward += payouts[s0] * bet;
      if (s0 === '7') {
        isSevenWin = true;
        line.forEach(pos => cells[pos.col][pos.row].classList.add('win-seven-cell'));
      } else {
        line.forEach(pos => cells[pos.col][pos.row].classList.add('win'));
      }
    }
  });

  if (wins > 0) {
    const prevCoins = coins;
    coins = Math.min(MAX_COINS, coins + totalReward);
    const actualGained = coins - prevCoins;
    const isMaxed = coins === MAX_COINS;

    if (coins < bet) bet = Math.max(1, coins);
    updateDisplay();

    const maxNotice = isMaxed ? '【MAX999枚到達!】' : '';

    if (isSevenWin) {
      msgEl.textContent = `👑 FEVER!! +${actualGained}枚獲得！${maxNotice}`;
      msgEl.style.color = '#ff4757';
      container.classList.add('win-seven');
      launchConfetti(100 * wins, ['#ffd700', '#ffea00', '#ffffff', '#ff4757']);
      soundWinSeven();
    } else {
      msgEl.textContent = `🎉 当たり！ +${actualGained}枚獲得！${maxNotice}`;
      msgEl.style.color = '#e67e22';
      container.classList.add('win-normal');
      launchConfetti(30 * wins, ['#ff9ff3', '#feca57', '#48dbfb', '#1dd1a1']);
      soundWinNormal();
    }
  } else {
    if (coins <= 0) {
      msgEl.textContent = '💸 コイン切れ！スタートで100枚補充';
      msgEl.style.color = '#e74c3c';
    } else {
      if (coins < bet) {
        bet = coins;
        updateDisplay();
      }
      msgEl.textContent = '😢 残念！';
      msgEl.style.color = '#333';
    }
  }
}

function launchConfetti(count, colors) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'confetti';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.backgroundColor = colors[i % colors.length];
    el.style.animationDuration = (Math.random() * 1.5 + 1.5) + 's';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }
}
