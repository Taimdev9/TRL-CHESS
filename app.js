/* =========================================================
   TRLCHESS v13.1 — Complete app.js
   ✨ Features:
   - Web Worker engine (non-blocking AI)
   - Firebase global leaderboard
   - Cinematic capture animation (3D camera + fire)
   - Full FIDE rules + puzzles + clocks
   - Pass & Play with custom names
   ========================================================= */
'use strict';

/* ===== Constants ===== */
const FILES = 'abcdefgh';
const PIECE_VAL = { p:100, n:320, b:330, r:500, q:900, k:20000 };
const MATE = 100000;
const ABORT = {};
const KNIGHT_D = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const KING_D   = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const ROOK_D   = [[-1,0],[1,0],[0,-1],[0,1]];
const BISHOP_D = [[-1,-1],[-1,1],[1,-1],[1,1]];

const DIFFICULTY = {
  easy:   { depth: 2, time: 250,  qDepth: 2, random: 0.40, elo: 800  },
  medium: { depth: 4, time: 900,  qDepth: 4, random: 0.10, elo: 1400 },
  hard:   { depth: 6, time: 1700, qDepth: 6, random: 0.02, elo: 2000 }
};
const THEMES = {
  classic: { light: '#eeddc0', dark: '#b58863', border: '#3e2c1d' },
  green:   { light: '#eeeed2', dark: '#769656', border: '#3a4f2a' },
  blue:    { light: '#dee3e6', dark: '#8ca2ad', border: '#2a3a48' },
  wood:    { light: '#f0d9b5', dark: '#a67b5b', border: '#4a3728' }
};
const TIME_CONTROLS = {
  bullet:    { initial: 60,  increment: 0 },
  blitz:     { initial: 180, increment: 2 },
  rapid:     { initial: 600, increment: 0 },
  unlimited: { initial: 0,   increment: 0 }
};
const CLASSIFY_META = {
  brilliant: { badge: '!!', color: 'brilliant' },
  best:      { badge: '★',  color: 'best' },
  excellent: { badge: '✓',  color: 'excellent' },
  good:      { badge: '✓',  color: 'good' },
  book:      { badge: '📖', color: 'book' },
  inaccuracy:{ badge: '?!', color: 'inaccuracy' },
  mistake:   { badge: '?',  color: 'mistake' },
  blunder:   { badge: '??', color: 'blunder' }
};

const PST = {
  p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
  n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
  b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
  r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
  q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
  k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]
};

const OPENING_BOOK = {
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -': ['e2e4','d2d4','c2c4','g1f3'],
  'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3': ['e7e5','c7c5','e7e6','g8f6'],
  'rnbqkbnr/pppppppp/8/8/3P4/8/PPPPPPPP/RNBQKBNR b KQkq d3': ['d7d5','g8f6','e7e6'],
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6': ['g1f3','f1c4','b1c3'],
  'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6': ['g1f3','b1c3','d2d4'],
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -': ['b8c6','g8f6'],
  'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': ['f1b5','f1c4','d2d4'],
  'rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': ['e4e5','b1c3']
};

const PUZZLES = [
  { id: 1, title: 'ملكة على الخط الثامن', fen: '6k1/5ppp/8/8/8/8/5PPP/Q5K1 w - - 0 1', moves: 1, hint: 'الملكة تصل إلى a8' },
  { id: 2, title: 'رخ خلف الملك', fen: '6k1/8/6K1/8/8/8/8/R7 w - - 0 1', moves: 1, hint: 'الرخ في a8' },
  { id: 3, title: 'ملكة ضد ملك وحيد', fen: '5k2/8/5K2/8/8/8/8/Q7 w - - 0 1', moves: 1, hint: 'الخط الأخير' },
  { id: 4, title: 'وزير ورخ', fen: '6k1/8/8/8/8/8/8/5RQK w - - 0 1', moves: 1, hint: 'الملكة على h7 — الرخ يحمي f8' },
  { id: 5, title: 'كش مات بالرخ', fen: '6k1/8/6K1/8/8/8/8/7R w - - 0 1', moves: 1, hint: 'رخ يهاجم الخط الأخير من h8' }
];

/* ===== Utility ===== */
function other(c) { return c === 'w' ? 'b' : 'w'; }

/* ===== Worker ===== */
let engineWorker = null;
let workerMsgId = 0;
const workerCallbacks = new Map();
try {
  engineWorker = new Worker('engine.worker.js');
  engineWorker.onmessage = (e) => {
    const { id, mv } = e.data;
    const cb = workerCallbacks.get(id);
    if (cb) { workerCallbacks.delete(id); cb(mv); }
  };
  engineWorker.onerror = (err) => {
    console.warn('Worker error, using main-thread engine:', err);
    engineWorker = null;
  };
} catch (e) {
  console.warn('Worker unavailable, using main-thread engine:', e);
}

/* ===== Main-thread engine ===== */
function isAttacked(b, r, c, by) {
  const pr = by === 'w' ? r + 1 : r - 1;
  if (pr >= 0 && pr < 8) for (const dc of [-1, 1]) { const cc = c + dc; if (cc >= 0 && cc < 8) { const p = b[pr][cc]; if (p && p.c === by && p.t === 'p') return true; } }
  for (const [dr, dc] of KNIGHT_D) { const rr = r + dr, cc = c + dc; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue; const p = b[rr][cc]; if (p && p.c === by && p.t === 'n') return true; }
  for (const [dr, dc] of KING_D) { const rr = r + dr, cc = c + dc; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue; const p = b[rr][cc]; if (p && p.c === by && p.t === 'k') return true; }
  for (const [dr, dc] of ROOK_D) { let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const p = b[rr][cc]; if (p) { if (p.c === by && (p.t === 'r' || p.t === 'q')) return true; break; } rr += dr; cc += dc; } }
  for (const [dr, dc] of BISHOP_D) { let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const p = b[rr][cc]; if (p) { if (p.c === by && (p.t === 'b' || p.t === 'q')) return true; break; } rr += dr; cc += dc; } }
  return false;
}
function findKing(b, color) { for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = b[r][c]; if (p && p.t === 'k' && p.c === color) return [r, c]; } return null; }
function inCheck(b, color) { const k = findKing(b, color); return k ? isAttacked(b, k[0], k[1], other(color)) : false; }

function pseudoMovesFrom(b, cast, ep, r, c) {
  const p = b[r][c]; if (!p) return [];
  const color = p.c, enemy = other(color); const out = [];
  const push = (rr, cc, extra) => out.push(Object.assign({ r, c, rr, cc }, extra || {}));
  if (p.t === 'p') {
    const dir = color === 'w' ? -1 : 1; const startRow = color === 'w' ? 6 : 1; const promoRow = color === 'w' ? 0 : 7;
    const one = r + dir;
    if (one >= 0 && one < 8 && !b[one][c]) {
      if (one === promoRow) { for (const q of ['q','r','b','n']) push(one, c, { promo: q }); }
      else { push(one, c); const two = r + 2 * dir; if (r === startRow && !b[two][c]) push(two, c); }
    }
    for (const dc of [-1, 1]) { const rr = r + dir, cc = c + dc; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue; const q = b[rr][cc];
      if (q && q.c === enemy) { if (rr === promoRow) { for (const pr of ['q','r','b','n']) push(rr, cc, { promo: pr }); } else push(rr, cc); }
      else if (!q && ep && ep[0] === rr && ep[1] === cc) push(rr, cc, { epCapture: true }); }
    return out;
  }
  if (p.t === 'n') { for (const [dr, dc] of KNIGHT_D) { const rr = r + dr, cc = c + dc; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue; const q = b[rr][cc]; if (!q || q.c === enemy) push(rr, cc); } return out; }
  const slides = p.t === 'b' ? BISHOP_D : p.t === 'r' ? ROOK_D : p.t === 'q' ? ROOK_D.concat(BISHOP_D) : null;
  if (slides) { for (const [dr, dc] of slides) { let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const q = b[rr][cc]; if (q) { if (q.c === enemy) push(rr, cc); break; } push(rr, cc); rr += dr; cc += dc; } } return out; }
  if (p.t === 'k') {
    for (const [dr, dc] of KING_D) { const rr = r + dr, cc = c + dc; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue; const q = b[rr][cc]; if (!q || q.c === enemy) push(rr, cc); }
    const home = color === 'w' ? 7 : 0;
    if (r === home && c === 4 && !isAttacked(b, r, c, enemy)) {
      const kR = color === 'w' ? cast.wK : cast.bK; const qR = color === 'w' ? cast.wQ : cast.bQ;
      const rkK = b[home][7], rkQ = b[home][0];
      if (kR && rkK && rkK.t === 'r' && rkK.c === color && !b[home][5] && !b[home][6] && !isAttacked(b, home, 5, enemy) && !isAttacked(b, home, 6, enemy)) push(home, 6, { castle: 'K' });
      if (qR && rkQ && rkQ.t === 'r' && rkQ.c === color && !b[home][1] && !b[home][2] && !b[home][3] && !isAttacked(b, home, 3, enemy) && !isAttacked(b, home, 2, enemy)) push(home, 2, { castle: 'Q' });
    }
  }
  return out;
}
function applyMove(b, cast, ep, mv) {
  const nb = b.map(row => row.slice()); const p = nb[mv.r][mv.c]; const nc = Object.assign({}, cast); const captured = nb[mv.rr][mv.cc];
  nb[mv.rr][mv.cc] = mv.promo ? { t: mv.promo, c: p.c } : p; nb[mv.r][mv.c] = null;
  if (mv.epCapture) nb[mv.r][mv.cc] = null;
  if (mv.castle === 'K') { nb[mv.rr][5] = nb[mv.rr][7]; nb[mv.rr][7] = null; }
  if (mv.castle === 'Q') { nb[mv.rr][3] = nb[mv.rr][0]; nb[mv.rr][0] = null; }
  let nep = null; if (p.t === 'p' && Math.abs(mv.rr - mv.r) === 2) nep = [(mv.r + mv.rr) / 2, mv.c];
  if (p.t === 'k') { if (p.c === 'w') { nc.wK = nc.wQ = false; } else { nc.bK = nc.bQ = false; } }
  if (p.t === 'r') { if (p.c === 'w') { if (mv.r === 7 && mv.c === 0) nc.wQ = false; if (mv.r === 7 && mv.c === 7) nc.wK = false; } else { if (mv.r === 0 && mv.c === 0) nc.bQ = false; if (mv.r === 0 && mv.c === 7) nc.bK = false; } }
  if (captured && captured.t === 'r') { if (captured.c === 'w') { if (mv.rr === 7 && mv.cc === 0) nc.wQ = false; if (mv.rr === 7 && mv.cc === 7) nc.wK = false; } else { if (mv.rr === 0 && mv.cc === 0) nc.bQ = false; if (mv.rr === 0 && mv.cc === 7) nc.bK = false; } }
  return { board: nb, castling: nc, ep: nep };
}
function legalMovesFrom(b, cast, ep, r, c) {
  const p = b[r][c]; if (!p) return [];
  return pseudoMovesFrom(b, cast, ep, r, c).filter(mv => !inCheck(applyMove(b, cast, ep, mv).board, p.c));
}
function allLegalMoves(b, cast, ep, color, capturesOnly) {
  const res = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = b[r][c]; if (!p || p.c !== color) continue;
    for (const mv of pseudoMovesFrom(b, cast, ep, r, c)) {
      if (capturesOnly && !b[mv.rr][mv.cc] && !mv.epCapture && !mv.promo) continue;
      if (!inCheck(applyMove(b, cast, ep, mv).board, color)) res.push(mv);
    }
  }
  return res;
}
function evalBoard(b) {
  let score = 0, wB = 0, bB = 0;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = b[r][c]; if (!p) continue;
    const idx = p.c === 'w' ? r * 8 + c : (7 - r) * 8 + c;
    score += (p.c === 'w' ? 1 : -1) * (PIECE_VAL[p.t] + (PST[p.t] ? PST[p.t][idx] : 0));
    if (p.t === 'b') { if (p.c === 'w') wB++; else bB++; }
  }
  if (wB >= 2) score += 30; if (bB >= 2) score -= 30;
  return score;
}
let deadline = 0;
function orderMoves(b, moves) {
  for (const m of moves) { const cap = b[m.rr][m.cc]; m._s = cap ? 10 * PIECE_VAL[cap.t] - PIECE_VAL[b[m.r][m.c].t] : 0; if (m.promo) m._s += 800; if (m.epCapture) m._s += 100; }
  moves.sort((x, y) => y._s - x._s);
}
function quiesce(b, cast, ep, color, alpha, beta, ply, qdepth) {
  if ((ply & 3) === 0 && performance.now() > deadline) throw ABORT;
  const inChk = inCheck(b, color);
  if (!inChk) { const stand = color === 'w' ? evalBoard(b) : -evalBoard(b); if (stand >= beta) return beta; if (stand > alpha) alpha = stand; if (qdepth <= 0) return alpha; }
  const moves = allLegalMoves(b, cast, ep, color, !inChk);
  if (moves.length === 0) return inChk ? -MATE + ply : alpha;
  orderMoves(b, moves);
  for (const mv of moves) {
    const ns = applyMove(b, cast, ep, mv);
    const v = -quiesce(ns.board, ns.castling, ns.ep, other(color), -beta, -alpha, ply + 1, qdepth - 1);
    if (v >= beta) return beta; if (v > alpha) alpha = v;
  }
  return alpha;
}
function negamax(b, cast, ep, color, depth, alpha, beta, ply, qDepth) {
  if ((ply & 3) === 0 && performance.now() > deadline) throw ABORT;
  if (depth <= 0) return quiesce(b, cast, ep, color, alpha, beta, ply, qDepth);
  const moves = allLegalMoves(b, cast, ep, color);
  if (!moves.length) return inCheck(b, color) ? -MATE + ply : 0;
  orderMoves(b, moves);
  let best = -Infinity;
  for (const mv of moves) {
    const ns = applyMove(b, cast, ep, mv);
    const v = -negamax(ns.board, ns.castling, ns.ep, other(color), depth - 1, -beta, -alpha, ply + 1, qDepth);
    if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break;
  }
  return best;
}
function findBestMoveSync(b, cast, ep, color, opts) {
  const timeLimit = opts.time || 900;
  const maxDepth = opts.depth || 4;
  const qDepth = opts.qDepth || 4;
  const random = opts.noRandom ? 0 : (opts.random || 0);
  let moves = allLegalMoves(b, cast, ep, color);
  if (!moves.length) return null;
  if (Math.random() < random && moves.length > 1) return moves[Math.floor(Math.random() * moves.length)];
  orderMoves(b, moves);
  let best = moves[0];
  deadline = performance.now() + timeLimit;
  for (let d = 1; d <= maxDepth; d++) {
    try {
      let bestScore = -Infinity, bestList = [];
      for (const mv of moves) {
        const ns = applyMove(b, cast, ep, mv);
        const v = -negamax(ns.board, ns.castling, ns.ep, other(color), d - 1, -Infinity, Infinity, 1, qDepth);
        if (v > bestScore) { bestScore = v; bestList = [mv]; } else if (v === bestScore) bestList.push(mv);
      }
      best = bestList[Math.floor(Math.random() * bestList.length)];
      const i = moves.indexOf(best); if (i > 0) { moves.splice(i, 1); moves.unshift(best); }
      if (bestScore > MATE - 100) break;
    } catch (e) { if (e !== ABORT) throw e; break; }
  }
  return best;
}
function findBestMoveAsync(b, cast, ep, color, opts) {
  opts = opts || {};
  const cfg = DIFFICULTY[difficulty];
  const merged = Object.assign({}, cfg, opts);
  const timeoutMs = (merged.time || 2000) + 2000;
  if (!engineWorker) return Promise.resolve(findBestMoveSync(b, cast, ep, color, merged));
  return new Promise((resolve) => {
    const id = ++workerMsgId;
    workerCallbacks.set(id, resolve);
    engineWorker.postMessage({
      id,
      board: b.map(r => r.map(x => x ? { t: x.t, c: x.c } : null)),
      castling: Object.assign({}, cast),
      ep: ep ? [ep[0], ep[1]] : null,
      turn: color,
      difficulty,
      opts: merged
    });
    setTimeout(() => {
      if (workerCallbacks.has(id)) {
        workerCallbacks.delete(id);
        try { resolve(findBestMoveSync(b, cast, ep, color, merged)); } catch (e) { resolve(null); }
      }
    }, timeoutMs);
  });
}

/* ===== Sound & Toast ===== */
let audioCtx = null;
function playSound(type) {
  if (!soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
    o.type = type === 'capture' ? 'sawtooth' : 'sine';
    o.connect(g); g.connect(audioCtx.destination);
    let freq = 340, dur = 0.07, vol = 0.06;
    switch (type) {
      case 'move': freq = 340; dur = 0.06; vol = 0.06; break;
      case 'capture': freq = 170; dur = 0.13; vol = 0.10; break;
      case 'check': freq = 660; dur = 0.14; vol = 0.09; break;
      case 'castle': freq = 420; dur = 0.10; vol = 0.09; break;
      case 'promote': freq = 780; dur = 0.18; vol = 0.11; break;
      case 'illegal': freq = 120; dur = 0.15; vol = 0.08; break;
      case 'end': freq = 250; dur = 0.45; vol = 0.13; break;
    }
    o.frequency.setValueAtTime(freq, now);
    o.frequency.exponentialRampToValueAtTime(Math.max(80, freq * 0.72), now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.start(now); o.stop(now + dur + 0.02);
  } catch (e) {}
}
const toastEl = document.getElementById('toast');
let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
}

/* ===== DOM ===== */
const boardEl    = document.getElementById('board');
const boardWrapEl = document.getElementById('boardWrap');
const statusEl   = document.getElementById('status');
const movesEl    = document.getElementById('moves');
const capturesEl = document.getElementById('captures');
const overlay    = document.getElementById('overlay');
const bannerEl   = document.getElementById('banner');
const undoBtn    = document.getElementById('undo');
const evalFill   = document.getElementById('evalFill');
const evalLabel  = document.getElementById('evalLabel');
const evalBar    = document.getElementById('evalBar');
const clockWEl   = document.getElementById('clockW');
const clockBEl   = document.getElementById('clockB');

/* ===== State ===== */
let state;
let gameMode = 'vs-ai';
let playerColor = 'w';
let aiColor = 'b';
let flipped = false;
let difficulty = 'medium';
let theme = 'classic';
let soundOn = true;
let bookEnabled = true;
let classifyEnabled = true;
let captureAnimEnabled = true;

let history = [];
let moveLog = [];
let moveClassifications = [];
let capturedBy = { w: [], b: [] };
let halfmoveClock = 0;
let puzzleState = null;

let selected = null, hints = [], lastMove = null;
let hintSquares = null, hintTimer = null;
let gameOver = false, busy = false, finalMsg = '';
let viewIndex = 0;

let timeControlKey = 'blitz';
let clocks = { w: 0, b: 0 };
let clockRunning = false, clockLastTick = 0, clockActive = null, clockRAF = null;
let clockEnabled = true;

let dragState = null;
let gameSessionId = 0;

let playerNames = {
  w: localStorage.getItem('chessName_w') || 'لاعب 1',
  b: localStorage.getItem('chessName_b') || 'لاعب 2'
};
let playerName = localStorage.getItem('chessName_main') || 'أنت';

/* ===== Leaderboard ===== */
let leaderboard = JSON.parse(localStorage.getItem('chessLeaderboard_v11') || '{"players":[]}');
function getOrCreatePlayer(name) {
  let p = leaderboard.players.find(x => x.name === name);
  if (!p) { p = { name, rating: 1200, games: 0, wins: 0, losses: 0, draws: 0, peak: 1200 }; leaderboard.players.push(p); saveLeaderboard(); }
  return p;
}
function saveLeaderboard() { localStorage.setItem('chessLeaderboard_v11', JSON.stringify(leaderboard)); }
function updateElo(winner, loser, k) {
  k = k || 32;
  const exp = 1 / (1 + Math.pow(10, (loser.rating - winner.rating) / 400));
  winner.rating = Math.round(winner.rating + k * (1 - exp));
  loser.rating = Math.round(loser.rating + k * (0 - (1 - exp)));
  if (winner.rating > winner.peak) winner.peak = winner.rating;
  if (loser.rating > loser.peak) loser.peak = loser.rating;
}

/* ===== Firebase ===== */
const firebaseConfig = {
  apiKey: "AIzaSyAFDtv2rbtNKO39GumUMX8LiQCgmywzpoQ",
  authDomain: "trlchess.firebaseapp.com",
  projectId: "trlchess",
  storageBucket: "trlchess.firebasestorage.app",
  messagingSenderId: "389515805297",
  appId: "1:389515805297:web:d3f3482918a44f6d85d1d0",
  measurementId: "G-LCNPVLGT9X"
};
let firebaseReady = false;
let db = null;
let currentUid = null;
try {
  firebase.initializeApp(firebaseConfig);
  db = firebase.firestore();
  firebase.auth().signInAnonymously()
    .then((cred) => {
      currentUid = cred.user.uid;
      firebaseReady = true;
      console.log('✅ Firebase ready. UID:', currentUid);
    })
    .catch((err) => {
      console.warn('⚠️ Firebase auth failed (offline mode):', err.message);
      firebaseReady = false;
    });
} catch (e) {
  console.warn('⚠️ Firebase init failed (offline mode):', e);
  firebaseReady = false;
}

async function firebaseReportGame(payload) {
  if (!firebaseReady || !db || !currentUid) return;
  const { whiteName, blackName, winnerColor, reason } = payload;
  try {
    await db.collection('games').add({
      uid: currentUid,
      whiteName: whiteName || '',
      blackName: blackName || '',
      winnerColor: winnerColor,
      reason: reason || '',
      mode: gameMode,
      difficulty: gameMode === 'vs-ai' ? difficulty : null,
      movesCount: moveLog.length,
      pgn: (typeof generatePGN === 'function' ? generatePGN() : '').slice(0, 5000),
      ts: firebase.firestore.FieldValue.serverTimestamp()
    });
    const userRef = db.collection('players').doc(currentUid);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(userRef);
      const data = snap.exists ? snap.data() : { rating: 1200, peak: 1200, games: 0, wins: 0, losses: 0, draws: 0 };
      const aiElo = gameMode === 'vs-ai' ? DIFFICULTY[difficulty].elo : 1200;
      const humanIsWhite = playerColor === 'w';
      const humanWon = winnerColor !== null && (winnerColor === 'w') === humanIsWhite;
      const isDraw = winnerColor === null;
      let newRating = data.rating || 1200;
      if (isDraw) {
        const exp = 1 / (1 + Math.pow(10, (aiElo - newRating) / 400));
        newRating = Math.round(newRating + 32 * (0.5 - exp));
      } else if (gameMode === 'vs-ai') {
        const exp = 1 / (1 + Math.pow(10, (aiElo - newRating) / 400));
        newRating = Math.round(newRating + 32 * ((humanWon ? 1 : 0) - exp));
      }
      newRating = Math.max(100, newRating);
      tx.set(userRef, {
        name: playerName,
        rating: newRating,
        peak: Math.max(data.peak || newRating, newRating),
        games: (data.games || 0) + 1,
        wins: (data.wins || 0) + (humanWon && !isDraw ? 1 : 0),
        losses: (data.losses || 0) + (!humanWon && !isDraw && gameMode === 'vs-ai' ? 1 : 0),
        draws: (data.draws || 0) + (isDraw ? 1 : 0),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
    });
    console.log('✅ Game synced to Firestore');
  } catch (err) {
    console.warn('⚠️ Firestore write failed:', err.message);
  }
}
async function loadGlobalLeaderboard() {
  if (!firebaseReady || !db) return [];
  try {
    const snap = await db.collection('players').orderBy('rating', 'desc').limit(20).get();
    return snap.docs.map(d => Object.assign({ uid: d.id }, d.data()));
  } catch (e) {
    console.warn('Leaderboard load failed:', e.message);
    return [];
  }
}

/* ===== Record Result ===== */
function recordGameResult(winnerColor, reason) {
  if (gameMode === 'watch' || gameMode === 'puzzles') return;
  const whiteName = gameMode === 'vs-ai' ? (playerColor === 'w' ? playerName : 'AI ' + DIFFICULTY[difficulty].elo) : playerNames.w;
  const blackName = gameMode === 'vs-ai' ? (playerColor === 'b' ? playerName : 'AI ' + DIFFICULTY[difficulty].elo) : playerNames.b;

  if (winnerColor === null) {
    if (gameMode === 'vs-ai') {
      const human = getOrCreatePlayer(playerName);
      const ai = { rating: DIFFICULTY[difficulty].elo };
      updateElo(human, ai, 16);
      human.games++; human.draws++;
    } else {
      const w = getOrCreatePlayer(whiteName);
      const b = getOrCreatePlayer(blackName);
      const expW = 1 / (1 + Math.pow(10, (b.rating - w.rating) / 400));
      w.rating = Math.round(w.rating + 16 * (0.5 - expW));
      b.rating = Math.round(b.rating + 16 * (0.5 - (1 - expW)));
      if (w.rating > w.peak) w.peak = w.rating;
      if (b.rating > b.peak) b.peak = b.rating;
      w.games++; w.draws++; b.games++; b.draws++;
    }
  } else {
    if (gameMode === 'vs-ai') {
      const human = getOrCreatePlayer(playerName);
      const aiElo = DIFFICULTY[difficulty].elo;
      const humanIsWhite = playerColor === 'w';
      const humanWon = (winnerColor === 'w') === humanIsWhite;
      const ai = { rating: aiElo };
      if (humanWon) { updateElo(human, ai); human.wins++; }
      else { updateElo(ai, human); human.losses++; }
      human.games++;
    } else {
      const w = getOrCreatePlayer(whiteName);
      const b = getOrCreatePlayer(blackName);
      if (winnerColor === 'w') { updateElo(w, b); w.wins++; b.losses++; }
      else { updateElo(b, w); b.wins++; w.losses++; }
      w.games++; b.games++;
    }
  }
  saveLeaderboard();
  firebaseReportGame({ whiteName, blackName, winnerColor, reason });
}

/* ===== Init ===== */
function initGame() {
  if (pendingAnimCleanup) { const c = pendingAnimCleanup; pendingAnimCleanup = null; c(); }
  gameSessionId++;

  const back = ['r','n','b','q','k','b','n','r'];
  const b = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let c = 0; c < 8; c++) {
    b[0][c] = { t: back[c], c: 'b' }; b[1][c] = { t: 'p', c: 'b' };
    b[6][c] = { t: 'p', c: 'w' }; b[7][c] = { t: back[c], c: 'w' };
  }
  state = { board: b, turn: 'w', castling: { wK:true, wQ:true, bK:true, bQ:true }, ep: null };
  aiColor = other(playerColor);
  flipped = gameMode === 'vs-ai' && playerColor === 'b';
  history = [{ board: b.map(r => r.slice()), castling: { wK:true, wQ:true, bK:true, bQ:true }, ep: null, turn: 'w', lastMove: null, capturedBy: { w: [], b: [] }, halfmoveClock: 0, clocks: { w: 0, b: 0 }, moveThatLedHere: null }];
  moveLog = []; moveClassifications = []; capturedBy = { w: [], b: [] }; halfmoveClock = 0;
  selected = null; hints = []; lastMove = null;
  hintSquares = null; clearTimeout(hintTimer);
  gameOver = false; busy = false; finalMsg = ''; viewIndex = 0; puzzleState = null;
  overlay.classList.add('hidden'); bannerEl.classList.add('hidden');
  updatePlayerNames(); setupClock(); render(); updateEvalBar();
  if (gameMode === 'vs-ai' && state.turn === aiColor) { busy = true; updateStatus(); setTimeout(aiTurn, 400); }
  else if (gameMode === 'watch') { setTimeout(watchTick, 600); }
}

function updatePlayerNames() {
  if (gameMode === 'vs-ai') {
    document.getElementById('nameW').textContent = playerColor === 'w' ? playerName : 'AI';
    document.getElementById('nameB').textContent = playerColor === 'b' ? playerName : 'AI';
  } else if (gameMode === 'pass-play') {
    document.getElementById('nameW').textContent = playerNames.w;
    document.getElementById('nameB').textContent = playerNames.b;
  } else {
    document.getElementById('nameW').textContent = 'AI';
    document.getElementById('nameB').textContent = 'AI';
  }
}

/* ===== Clock ===== */
function setupClock() {
  stopClock();
  const tc = TIME_CONTROLS[timeControlKey];
  if (!tc || (tc.initial === 0 && tc.increment === 0)) { clockEnabled = false; clockWEl.classList.add('hidden'); clockBEl.classList.add('hidden'); return; }
  clockEnabled = true; clockWEl.classList.remove('hidden'); clockBEl.classList.remove('hidden');
  clocks.w = tc.initial * 1000; clocks.b = tc.initial * 1000; clockActive = null; updateClocks();
}
function startClock() { if (!clockEnabled || clockRunning || gameOver) return; clockRunning = true; clockActive = state.turn; clockLastTick = performance.now(); tickClock(); }
function stopClock() { clockRunning = false; clockActive = null; if (clockRAF) cancelAnimationFrame(clockRAF); clockRAF = null; updateClocks(); }
function tickClock() {
  if (!clockRunning || gameOver) return;
  const now = performance.now(); clocks[clockActive] -= (now - clockLastTick); clockLastTick = now;
  if (clocks[clockActive] <= 0) { clocks[clockActive] = 0; updateClocks(); handleTimeout(clockActive); return; }
  updateClocks(); clockRAF = requestAnimationFrame(tickClock);
}
function updateClocks() {
  if (!clockEnabled) return;
  const fmt = ms => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000); const m = Math.floor(s / 60);
    if (ms < 20000) return m + ':' + String(s % 60).padStart(2, '0') + '.' + Math.floor((ms % 1000) / 100);
    return m + ':' + String(s % 60).padStart(2, '0'); };
  document.getElementById('timeW').textContent = fmt(clocks.w);
  document.getElementById('timeB').textContent = fmt(clocks.b);
  clockWEl.classList.toggle('active', clockRunning && clockActive === 'w');
  clockBEl.classList.toggle('active', clockRunning && clockActive === 'b');
  clockWEl.classList.toggle('low', clocks.w > 0 && clocks.w < 20000);
  clockBEl.classList.toggle('low', clocks.b > 0 && clocks.b < 20000);
}
function handleTimeout(color) {
  stopClock(); gameOver = true;
  finalMsg = color === playerColor && gameMode === 'vs-ai' ? 'انتهى وقتك ⏰' : 'انتهى وقت الخصم ⏰';
  if (gameMode !== 'puzzles' && gameMode !== 'watch') recordGameResult(other(color), 'timeout');
  playSound('end'); render();
}

/* ===== Capture Cinematic ===== */
let pendingAnimCleanup = null;

function playCaptureCinematic(mv, capturedOnTarget, sessionId) {
  return new Promise((resolve) => {
    const wrap = document.getElementById('boardWrap');
    if (!wrap) { resolve(); return; }

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) { resolve(); return; }

    const boardRect = boardEl.getBoundingClientRect();
    const sqW = boardRect.width / 8;
    const sqH = boardRect.height / 8;

    const fromCol = flipped ? 7 - mv.c : mv.c;
    const fromRow = flipped ? 7 - mv.r : mv.r;
    const toCol   = flipped ? 7 - mv.cc : mv.cc;
    const toRow   = flipped ? 7 - mv.rr : mv.rr;
    const capRow  = mv.epCapture ? (flipped ? 7 - mv.r : mv.r) : toRow;
    const capCol  = flipped ? 7 - mv.cc : mv.cc;

    const focusX = ((fromCol + toCol) / 2 + 0.5) * sqW;
    const focusY = ((fromRow + toRow) / 2 + 0.5) * sqH;
    const zoomScale = boardRect.width < 400 ? 1.35 : 1.55;

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      wrap.style.transition = 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
      wrap.style.transformOrigin = '';
      wrap.style.transform = '';
      wrap.classList.remove('shaking');
      document.querySelectorAll('.attacker-clone, .fire-particle, .impact-flash, .impact-glow').forEach(el => el.remove());
      boardEl.querySelectorAll('.piece').forEach(el => { el.style.visibility = ''; });
      pendingAnimCleanup = null;
    };

    pendingAnimCleanup = cleanup;

    const aborted = () => {
      if (sessionId !== gameSessionId) { cleanup(); resolve(); return true; }
      return false;
    };

    // Phase 0: Zoom in
    wrap.style.transition = 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
    wrap.style.transformOrigin = focusX + 'px ' + focusY + 'px';
    wrap.style.transform = 'perspective(900px) rotateX(12deg) scale(' + zoomScale + ')';

    setTimeout(() => {
      if (aborted()) return;

      const fromSqEl = boardEl.children[fromRow * 8 + fromCol];
      const toSqEl = boardEl.children[toRow * 8 + toCol];
      const capSqEl = boardEl.children[capRow * 8 + capCol];
      if (!fromSqEl || !toSqEl) { cleanup(); resolve(); return; }

      const fromRect = fromSqEl.getBoundingClientRect();
      const toRect = toSqEl.getBoundingClientRect();
      const capRect = capSqEl ? capSqEl.getBoundingClientRect() : toRect;

      const fromCX = fromRect.left + fromRect.width / 2;
      const fromCY = fromRect.top + fromRect.height / 2;
      const toCX = toRect.left + toRect.width / 2;
      const toCY = toRect.top + toRect.height / 2;
      const capCX = capRect.left + capRect.width / 2;
      const capCY = capRect.top + capRect.height / 2;

      const fromPiece = fromSqEl.querySelector('.piece');
      const capPiece = capSqEl ? capSqEl.querySelector('.piece') : null;

      if (!fromPiece) { cleanup(); resolve(); return; }

      // Create clone at from position
      const clone = document.createElement('div');
      clone.className = 'attacker-clone';
      clone.innerHTML = fromPiece.outerHTML;
      const size = Math.min(fromRect.width, fromRect.height) * 0.9;
      clone.style.width = size + 'px';
      clone.style.height = size + 'px';
      clone.style.left = fromCX + 'px';
      clone.style.top = fromCY + 'px';
      clone.style.transform = 'translate(-50%, -50%)';
      document.body.appendChild(clone);

      fromPiece.style.visibility = 'hidden';
      if (capPiece) capPiece.style.visibility = 'hidden';

      // Phase 1: Lunge
      setTimeout(() => {
        if (aborted()) return;
        clone.style.transition = 'transform 0.22s cubic-bezier(0.5, 0, 0.7, 1)';
        const dx = (capCX - fromCX) * 0.85;
        const dy = (capCY - fromCY) * 0.85;
        clone.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(1.3) rotate(-5deg)';
        clone.style.filter = 'drop-shadow(0 8px 18px rgba(255, 100, 0, 0.8))';
      }, 40);

      // Phase 2: Impact
      setTimeout(() => {
        if (aborted()) return;

        wrap.classList.add('shaking');
        setTimeout(() => wrap.classList.remove('shaking'), 450);

        // Flash + glow
        const flash = document.createElement('div');
        flash.className = 'impact-flash';
        flash.style.cssText = 'position:fixed;left:' + capCX + 'px;top:' + capCY + 'px;width:' + (capRect.width * 1.5) + 'px;height:' + (capRect.height * 1.5) + 'px;transform:translate(-50%,-50%);pointer-events:none;z-index:9999;';
        document.body.appendChild(flash);

        const glow = document.createElement('div');
        glow.className = 'impact-glow';
        glow.style.cssText = 'position:fixed;left:' + capCX + 'px;top:' + capCY + 'px;width:' + (capRect.width * 1.7) + 'px;height:' + (capRect.height * 1.7) + 'px;transform:translate(-50%,-50%);pointer-events:none;z-index:9998;';
        document.body.appendChild(glow);

        // Fire particles
        for (let i = 0; i < 22; i++) {
          const p = document.createElement('div');
          p.className = 'fire-particle';
          const angle = (i / 22) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
          const dist = 40 + Math.random() * 70;
          p.style.setProperty('--tx', (Math.cos(angle) * dist) + 'px');
          p.style.setProperty('--ty', (Math.sin(angle) * dist) + 'px');
          p.style.left = capCX + 'px';
          p.style.top = capCY + 'px';
          p.style.width = (22 + Math.random() * 16) + 'px';
          p.style.height = p.style.width;
          p.style.position = 'fixed';
          p.style.animationDelay = (Math.random() * 0.1) + 's';
          p.style.zIndex = '9999';
          document.body.appendChild(p);
        }

        playSound('capture');
        statusEl.textContent = '💥!';
      }, 280);

      // Phase 3: Slide to destination
      setTimeout(() => {
        if (aborted()) return;
        clone.style.transition = 'transform 0.22s cubic-bezier(0.4, 0, 0.3, 1)';
        const dx = toCX - fromCX;
        const dy = toCY - fromCY;
        clone.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(1) rotate(0deg)';
        clone.style.filter = 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))';
      }, 520);

      // Phase 4: Un-zoom
      setTimeout(() => {
        if (aborted()) return;
        wrap.style.transition = 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        wrap.style.transform = '';
      }, 760);

      // Phase 5: Cleanup
      setTimeout(() => {
        if (aborted()) return;
        cleanup();
        resolve();
      }, 1080);
    }, 310);
  });
}

/* ===== Commit Move ===== */
async function commitMove(mv) {
  if (gameOver) return;
  const mySession = gameSessionId;

  const capturedOnTarget = state.board[mv.rr][mv.cc];
  const isCapture = !!capturedOnTarget || !!mv.epCapture;
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (isCapture && captureAnimEnabled && !prefersReducedMotion) {
    busy = true;
    statusEl.classList.add('thinking');
    statusEl.textContent = '⚔️ ضربة قاضية!';
    try {
      await playCaptureCinematic(mv, capturedOnTarget, mySession);
    } catch (e) {
      console.warn('Capture animation error:', e);
    }
    if (mySession !== gameSessionId) return;
    busy = false;
  }

  const san = baseSAN(state.board, state.castling, state.ep, mv);
  const moverColor = state.turn;
  const captured = state.board[mv.rr][mv.cc];
  const ns = applyMove(state.board, state.castling, state.ep, mv);

  let actualCap = captured;
  if (mv.epCapture) actualCap = { t: 'p', c: other(moverColor) };
  if (actualCap) capturedBy[moverColor].push(actualCap.t);

  const wasPromo = !!mv.promo;
  if (actualCap || state.board[mv.r][mv.c].t === 'p') halfmoveClock = 0;
  else halfmoveClock++;

  history.push({
    board: ns.board.map(r => r.slice()),
    castling: Object.assign({}, ns.castling), ep: ns.ep,
    turn: other(state.turn), lastMove: { r: mv.r, c: mv.c, rr: mv.rr, cc: mv.cc },
    capturedBy: { w: capturedBy.w.slice(), b: capturedBy.b.slice() },
    halfmoveClock, clocks: { w: clocks.w, b: clocks.b }, moveThatLedHere: Object.assign({}, mv)
  });

  state = { board: ns.board, castling: ns.castling, ep: ns.ep, turn: other(state.turn) };
  lastMove = history[history.length - 1].lastMove;
  selected = null; hints = []; hintSquares = null; clearTimeout(hintTimer);

  if (actualCap && (!captureAnimEnabled || prefersReducedMotion)) playSound('capture');
  else if (!actualCap) {
    if (mv.castle) playSound('castle');
    else if (wasPromo) playSound('promote');
    else playSound('move');
  }

  if (clockEnabled) {
    if (!clockRunning) startClock();
    else clocks[moverColor] += TIME_CONTROLS[timeControlKey].increment * 1000;
    clockActive = state.turn; clockLastTick = performance.now();
  }

  viewIndex = history.length - 1;
  afterMove(san);
}

/* ===== After Move ===== */
function afterMove(san) {
  const moves = allLegalMoves(state.board, state.castling, state.ep, state.turn);
  const isCheck = inCheck(state.board, state.turn);
  let s = san;

  /* Puzzles: single-shot for mate-in-1, continue for multi-move */
  if (gameMode === 'puzzles' && puzzleState) {
    const isMate = moves.length === 0 && isCheck;
    const playerWon = isMate && other(state.turn) === playerColor;
    const aiWon = isMate && other(state.turn) === aiColor;
    if (playerWon) {
      s += '#';
      puzzleState.solved = true;
      localStorage.setItem('puzzle_solved_' + puzzleState.id, '1');
      gameOver = true;
      finalMsg = '🎉 حللت اللغز!';
      playSound('end');
    } else if (aiWon) {
      s += '#';
      gameOver = true;
      finalMsg = '❌ الكمبيوتر فاز — حاول مرة أخرى';
      playSound('illegal');
    } else {
      if (isCheck) s += '+';
      if (puzzleState.moves <= 1) {
        gameOver = true;
        finalMsg = '❌ ليست كش مات — حاول مرة أخرى';
        playSound('illegal');
      } else {
        puzzleState.moveIndex = (puzzleState.moveIndex || 0) + 1;
      }
    }
    moveLog.push(s); render(); updateEvalBar(); classifyMoveAsync(moveLog.length);
    if (gameOver) { stopClock(); return; }
    if (state.turn === aiColor) { busy = true; updateStatus(); setTimeout(aiTurn, 220); }
    return;
  }

  if (moves.length === 0) {
    gameOver = true;
    if (isCheck) {
      s += '#'; const winner = other(state.turn);
      finalMsg = 'كش مات! ' + (state.turn === playerColor && gameMode === 'vs-ai' ? 'الكمبيوتر فاز 🤖' : 'أنت فزت! 🎉');
      if (gameMode === 'pass-play') finalMsg = 'كش مات — ' + (winner === 'w' ? playerNames.w : playerNames.b) + ' فاز! 🎉';
      if (gameMode === 'vs-ai' || gameMode === 'pass-play') recordGameResult(winner, 'mate');
    } else {
      finalMsg = 'ستيلميت — تعادل 🤝';
      if (gameMode === 'vs-ai' || gameMode === 'pass-play') recordGameResult(null, 'stalemate');
    }
    playSound('end'); stopClock();
  } else if (isCheck) { s += '+'; playSound('check'); }
  else if (halfmoveClock >= 100) { gameOver = true; finalMsg = 'تعادل بقاعدة الـ50 حركة 🤝'; if (gameMode !== 'watch') recordGameResult(null, '50-move'); playSound('end'); stopClock(); }
  else if (insufficientMaterial(state.board)) { gameOver = true; finalMsg = 'تعادل — قطع غير كافية 🤝'; if (gameMode !== 'watch') recordGameResult(null, 'insufficient'); playSound('end'); stopClock(); }
  else {
    const lastKey = positionKey(state); let count = 0;
    for (const h of history) if (positionKey(h) === lastKey) count++;
    if (count >= 3) { gameOver = true; finalMsg = 'تعادل بالتكرار الثلاثي 🤝'; if (gameMode !== 'watch') recordGameResult(null, '3-fold'); playSound('end'); stopClock(); }
  }

  moveLog.push(s); render(); updateEvalBar(); classifyMoveAsync(moveLog.length);
  if (gameOver) return;

  if (gameMode === 'vs-ai' && state.turn === aiColor) { busy = true; updateStatus(); setTimeout(aiTurn, 220); }
  else if (gameMode === 'watch') { setTimeout(watchTick, 500); }
}

/* ===== AI ===== */
async function aiTurn() {
  busy = false;
  const bookMv = getBookMove(state);
  if (bookMv) { setTimeout(() => commitMove(bookMv), 180); return; }
  let mv = null;
  try { mv = await findBestMoveAsync(state.board, state.castling, state.ep, aiColor, {}); } catch (e) { mv = null; }
  if (!mv) { try { mv = findBestMoveSync(state.board, state.castling, state.ep, aiColor, DIFFICULTY[difficulty]); } catch (e) {} }
  if (!mv) { render(); return; }
  commitMove(mv);
}
async function watchTick() {
  if (gameMode !== 'watch' || gameOver) return;
  busy = true; updateStatus();
  const bookMv = getBookMove(state);
  if (bookMv) { setTimeout(() => { busy = false; commitMove(bookMv); }, 350); return; }
  try {
    const mv = await findBestMoveAsync(state.board, state.castling, state.ep, state.turn, { depth: 3, time: 600 });
    busy = false;
    if (mv) commitMove(mv);
    else if (!gameOver) { gameOver = true; finalMsg = 'انتهت اللعبة'; render(); }
  } catch (e) { busy = false; }
}

/* ===== SAN & helpers ===== */
function baseSAN(b, cast, ep, mv) {
  const p = b[mv.r][mv.c];
  if (mv.castle === 'K') return 'O-O';
  if (mv.castle === 'Q') return 'O-O-O';
  const isCap = !!b[mv.rr][mv.cc] || !!mv.epCapture;
  const dest = FILES[mv.cc] + (8 - mv.rr);
  if (p.t === 'p') return (isCap ? FILES[mv.c] + 'x' : '') + dest + (mv.promo ? '=' + mv.promo.toUpperCase() : '');
  const others = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    if (r === mv.r && c === mv.c) continue;
    const q = b[r][c]; if (!q || q.c !== p.c || q.t !== p.t) continue;
    if (legalMovesFrom(b, cast, ep, r, c).some(m => m.rr === mv.rr && m.cc === mv.cc)) others.push([r, c]);
  }
  let dis = '';
  if (others.length) {
    const sameFile = others.some(([, c]) => c === mv.c);
    const sameRank = others.some(([r]) => r === mv.r);
    if (!sameFile) dis = FILES[mv.c]; else if (!sameRank) dis = String(8 - mv.r); else dis = FILES[mv.c] + (8 - mv.r);
  }
  return p.t.toUpperCase() + dis + (isCap ? 'x' : '') + dest;
}
function positionKey(s) {
  let k = '';
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = s.board[r][c]; k += p ? (p.c === 'w' ? p.t.toUpperCase() : p.t) : '.'; }
  k += '|' + s.turn + '|' + castlingStr(s.castling) + '|' + (s.ep ? s.ep.join(',') : '-');
  return k;
}
function insufficientMaterial(b) {
  const pieces = { w: [], b: [] };
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = b[r][c]; if (p && p.t !== 'k') pieces[p.c].push({ t: p.t, r, c }); }
  const w = pieces.w, bl = pieces.b;
  if (w.length === 0 && bl.length === 0) return true;
  if (w.length === 1 && bl.length === 0 && (w[0].t === 'b' || w[0].t === 'n')) return true;
  if (bl.length === 1 && w.length === 0 && (bl[0].t === 'b' || bl[0].t === 'n')) return true;
  if (w.length === 1 && bl.length === 1 && w[0].t === 'b' && bl[0].t === 'b' && (w[0].r + w[0].c) % 2 === (bl[0].r + bl[0].c) % 2) return true;
  return false;
}
function boardToFENPos(b) {
  let fen = '';
  for (let r = 0; r < 8; r++) {
    let empty = 0;
    for (let c = 0; c < 8; c++) { const p = b[r][c]; if (!p) empty++; else { if (empty) { fen += empty; empty = 0; } fen += p.c === 'w' ? p.t.toUpperCase() : p.t; } }
    if (empty) fen += empty; if (r < 7) fen += '/';
  }
  return fen;
}
function castlingStr(c) { const s = (c.wK?'K':'') + (c.wQ?'Q':'') + (c.bK?'k':'') + (c.bQ?'q':''); return s || '-'; }
function getBookMove(s) {
  if (!bookEnabled) return null;
  const key = boardToFENPos(s.board) + ' ' + s.turn + ' ' + castlingStr(s.castling) + ' ' + (s.ep ? FILES[s.ep[1]] + (8 - s.ep[0]) : '-');
  const uciList = OPENING_BOOK[key];
  if (!uciList) return null;
  const uci = uciList[Math.floor(Math.random() * uciList.length)];
  const c1 = FILES.indexOf(uci[0]), r1 = 8 - parseInt(uci[1]);
  const c2 = FILES.indexOf(uci[2]), r2 = 8 - parseInt(uci[3]);
  const promo = uci[4] || null;
  return legalMovesFrom(s.board, s.castling, s.ep, r1, c1).find(m => m.rr === r2 && m.cc === c2 && (!promo || m.promo === promo)) || null;
}

/* ===== Classification ===== */
function classifyMoveAsync(mvIdx) {
  if (!classifyEnabled) return;
  if (mvIdx < 1 || mvIdx >= history.length) return;
  const before = history[mvIdx - 1]; const after = history[mvIdx];
  const mv = after.moveThatLedHere; if (!mv) return;
  const color = before.turn;
  if (bookEnabled) {
    const key = boardToFENPos(before.board) + ' ' + before.turn + ' ' + castlingStr(before.castling) + ' ' + (before.ep ? FILES[before.ep[1]] + (8 - before.ep[0]) : '-');
    if (OPENING_BOOK[key]) { moveClassifications[mvIdx - 1] = 'book'; renderMoves(); return; }
  }
  setTimeout(() => {
    try {
      const afterMoves = allLegalMoves(after.board, after.castling, after.ep, after.turn);
      const isMateMove = afterMoves.length === 0 && inCheck(after.board, after.turn);
      if (isMateMove) {
        const movingVal = PIECE_VAL[before.board[mv.r][mv.c].t];
        const capturedVal = before.board[mv.rr][mv.cc] ? PIECE_VAL[before.board[mv.rr][mv.cc].t] : 0;
        const isSacrifice = movingVal >= 300 && capturedVal < movingVal - 150;
        moveClassifications[mvIdx - 1] = isSacrifice ? 'brilliant' : 'best';
        if (viewIndex === history.length - 1) renderMoves();
        return;
      }
      const evalBefore = evalBoard(before.board) * (color === 'w' ? 1 : -1);
      const evalAfter = evalBoard(after.board) * (color === 'w' ? -1 : 1);
      const loss = Math.max(0, evalBefore - evalAfter);
      const best = findBestMoveSync(before.board, before.castling, before.ep, color, { depth: 2, time: 180, qDepth: 1, noRandom: true });
      const isBest = best && best.r === mv.r && best.c === mv.c && best.rr === mv.rr && best.cc === mv.cc && best.promo === mv.promo;
      const movingVal = PIECE_VAL[before.board[mv.r][mv.c].t];
      const capturedVal = before.board[mv.rr][mv.cc] ? PIECE_VAL[before.board[mv.rr][mv.cc].t] : 0;
      const isSacrifice = movingVal >= 300 && capturedVal < movingVal - 150;
      const isWinning = evalAfter > 150;
      let cls;
      if (isBest && isSacrifice && isWinning) cls = 'brilliant';
      else if (isBest) cls = 'best';
      else if (loss < 20) cls = 'excellent';
      else if (loss < 60) cls = 'good';
      else if (loss < 150) cls = 'inaccuracy';
      else if (loss < 350) cls = 'mistake';
      else cls = 'blunder';
      moveClassifications[mvIdx - 1] = cls;
      if (viewIndex === history.length - 1) renderMoves();
    } catch (e) {}
  }, 60);
}

/* ===== SVG ===== */
function makePieceSVG(color, type) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 45 45'); svg.setAttribute('class', 'piece');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', '#' + color + type.toUpperCase());
  use.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', '#' + color + type.toUpperCase());
  svg.appendChild(use); return svg;
}

/* ===== Interaction ===== */
function getSquareFromPoint(x, y) {
  const rect = boardEl.getBoundingClientRect();
  if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return null;
  const col = Math.floor((x - rect.left) / (rect.width / 8));
  const row = Math.floor((y - rect.top) / (rect.height / 8));
  return [flipped ? 7 - row : row, flipped ? 7 - col : col];
}
function startDrag(e, r, c) {
  if (e.button !== undefined && e.button !== 0) return;
  if (gameOver || busy) return;
  if (gameMode === 'watch') return;
  if (gameMode === 'vs-ai' && state.turn !== playerColor) return;
  if (viewIndex !== history.length - 1) { viewIndex = history.length - 1; render(); return; }
  e.preventDefault();
  if (selected) {
    const hit = hints.filter(m => m.rr === r && m.cc === c);
    if (hit.length) {
      if (hit[0].promo) showPromotion(hit);
      else commitMove(hit[0]);
      return;
    }
  }
  const p = state.board[r][c];
  const activeColor = (gameMode === 'pass-play') ? state.turn : playerColor;
  if (p && p.c === activeColor) {
    selected = [r, c];
    hints = legalMovesFrom(state.board, state.castling, state.ep, r, c);
    render();
    const drag = document.createElement('div');
    drag.className = 'drag-piece';
    const svg = makePieceSVG(p.c, p.t);
    svg.style.width = '100%'; svg.style.height = '100%';
    drag.appendChild(svg);
    drag.style.left = e.clientX + 'px'; drag.style.top = e.clientY + 'px';
    document.body.appendChild(drag);
    dragState = { from: [r, c], el: drag, startX: e.clientX, startY: e.clientY };
    return;
  }
  selected = null; hints = []; render();
}
function moveDrag(e) {
  if (!dragState) return;
  dragState.el.style.left = e.clientX + 'px';
  dragState.el.style.top = e.clientY + 'px';
}
function endDrag(e) {
  if (!dragState) return;
  const ds = dragState; dragState = null; ds.el.remove();
  const dx = e.clientX - ds.startX, dy = e.clientY - ds.startY;
  if (Math.sqrt(dx * dx + dy * dy) < 10) return;
  const to = getSquareFromPoint(e.clientX, e.clientY);
  if (!to) { selected = null; hints = []; render(); return; }
  const rr = to[0], cc = to[1];
  if (rr === ds.from[0] && cc === ds.from[1]) return;
  const hit = hints.filter(m => m.rr === rr && m.cc === cc);
  if (hit.length) {
    if (hit[0].promo) showPromotion(hit);
    else commitMove(hit[0]);
  } else { selected = null; hints = []; render(); }
}
function showPromotion(moves) {
  overlay.innerHTML = '';
  const box = document.createElement('div'); box.className = 'promo-box';
  box.innerHTML = '<div class="promo-title">اختر الترقية</div>';
  const row = document.createElement('div'); row.className = 'promo-row';
  const promoColor = state.turn;
  for (const mv of moves) {
    const btn = document.createElement('button'); btn.className = 'promo-btn';
    btn.appendChild(makePieceSVG(promoColor, mv.promo));
    btn.onclick = () => { overlay.classList.add('hidden'); commitMove(mv); };
    row.appendChild(btn);
  }
  box.appendChild(row); overlay.appendChild(box);
  overlay.classList.remove('hidden');
}

/* ===== Undo / Hint / Nav ===== */
function undo() {
  if (busy || gameMode === 'watch' || gameMode === 'puzzles') return;
  if (history.length <= 1) return;
  const targetColor = gameMode === 'vs-ai' ? playerColor : other(state.turn);
  while (history.length > 1) { history.pop(); if (history[history.length - 1].turn === targetColor) break; }
  const h = history[history.length - 1];
  state = { board: h.board.map(r => r.slice()), castling: Object.assign({}, h.castling), ep: h.ep, turn: h.turn };
  lastMove = h.lastMove;
  capturedBy = { w: h.capturedBy.w.slice(), b: h.capturedBy.b.slice() };
  halfmoveClock = h.halfmoveClock;
  if (clockEnabled && h.clocks) { clocks.w = h.clocks.w; clocks.b = h.clocks.b; }
  moveLog.length = history.length - 1; moveClassifications.length = history.length - 1;
  viewIndex = history.length - 1; gameOver = false; finalMsg = '';
  selected = null; hints = []; hintSquares = null; clearTimeout(hintTimer);
  bannerEl.classList.add('hidden'); overlay.classList.add('hidden');
  render(); updateEvalBar();
  if (gameMode === 'vs-ai' && state.turn === aiColor) { busy = true; updateStatus(); setTimeout(aiTurn, 300); }
}
async function showHint() {
  if (gameOver || busy) return;
  if (viewIndex !== history.length - 1) return;
  selected = null; hints = [];
  const color = gameMode === 'pass-play' ? state.turn : playerColor;
  if (gameMode === 'vs-ai' && state.turn !== playerColor) return;
  let mv = null;
  try { mv = await findBestMoveAsync(state.board, state.castling, state.ep, color, { depth: 3, time: 500, qDepth: 2, noRandom: true }); } catch (e) {}
  if (!mv) mv = findBestMoveSync(state.board, state.castling, state.ep, color, { depth: 3, time: 500, qDepth: 2, noRandom: true });
  if (!mv) return;
  hintSquares = [[mv.r, mv.c], [mv.rr, mv.cc]];
  render();
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => { hintSquares = null; render(); }, 2600);
}
function goTo(idx) {
  idx = Math.max(0, Math.min(history.length - 1, idx));
  if (idx === viewIndex) return;
  viewIndex = idx; render(); updateEvalBar();
}

/* ===== Render ===== */
function render() {
  boardEl.innerHTML = '';
  const h = history[viewIndex];
  const vb = h.board;
  const checkSq = inCheck(vb, h.turn) ? findKing(vb, h.turn) : null;
  const isLive = viewIndex === history.length - 1;
  for (let dr = 0; dr < 8; dr++) for (let dc = 0; dc < 8; dc++) {
    const r = flipped ? 7 - dr : dr; const c = flipped ? 7 - dc : dc;
    const sq = document.createElement('div');
    sq.className = 'sq ' + ((r + c) % 2 ? 'dark' : 'light');
    if (selected && isLive && selected[0] === r && selected[1] === c) sq.classList.add('sel');
    if (h.lastMove && ((h.lastMove.r === r && h.lastMove.c === c) || (h.lastMove.rr === r && h.lastMove.cc === c))) sq.classList.add('last');
    if (checkSq && checkSq[0] === r && checkSq[1] === c) sq.classList.add('check');
    if (hintSquares && hintSquares.some(([hr, hc]) => hr === r && hc === c)) sq.style.outline = '3px solid rgba(80,180,255,.9)';
    if (isLive && hints.some(m => m.rr === r && m.cc === c)) { sq.classList.add('hint'); if (vb[r][c]) sq.classList.add('cap'); }
    if (dc === 0) { const el = document.createElement('span'); el.className = 'coord rank'; el.textContent = flipped ? (dr + 1) : (8 - dr); sq.appendChild(el); }
    if (dr === 7) { const el = document.createElement('span'); el.className = 'coord file'; el.textContent = flipped ? FILES[7 - dc] : FILES[dc]; sq.appendChild(el); }
    const p = vb[r][c];
    if (p) {
      const pEl = makePieceSVG(p.c, p.t);
      if (lastMove && isLive && lastMove.rr === r && lastMove.cc === c) pEl.classList.add('just-moved');
      sq.appendChild(pEl);
    }
    sq.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      startDrag(e, r, c);
    });
    boardEl.appendChild(sq);
  }
  renderCaptures(); renderMoves(); updateStatus(); updateBanner();
  undoBtn.disabled = busy || !isLive || history.length <= 1 || gameMode === 'watch' || gameMode === 'puzzles';
  document.getElementById('navStart').disabled = viewIndex === 0;
  document.getElementById('navPrev').disabled = viewIndex === 0;
  document.getElementById('navNext').disabled = viewIndex === history.length - 1;
  document.getElementById('navEnd').disabled = viewIndex === history.length - 1;
  updateClocks();
}
function renderCaptures() {
  capturesEl.innerHTML = '';
  const h = history[viewIndex]; const order = { q:0, r:1, b:2, n:3, p:4 };
  const mkRow = (arr, cls) => {
    const row = document.createElement('div'); row.className = 'cap-row';
    const sorted = arr.slice().sort((a, b) => order[a] - order[b]);
    if (!sorted.length) row.innerHTML = '<span style="opacity:.25;font-size:13px">—</span>';
    else for (const t of sorted) { const wrap = document.createElement('div'); wrap.className = 'cap-piece'; wrap.appendChild(makePieceSVG(cls, t)); row.appendChild(wrap); }
    return row;
  };
  capturesEl.appendChild(mkRow(h.capturedBy.w, 'b'));
  capturesEl.appendChild(mkRow(h.capturedBy.b, 'w'));
  let wM = 0, bM = 0;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = h.board[r][c]; if (!p) continue; if (p.c === 'w') wM += PIECE_VAL[p.t]; else bM += PIECE_VAL[p.t]; }
  const diff = Math.round((wM - bM) / 100);
  const d = document.createElement('span'); d.className = 'val'; d.textContent = diff > 0 ? '+' + diff : diff < 0 ? String(diff) : '=';
  capturesEl.appendChild(d);
}
function renderMoves() {
  movesEl.innerHTML = '';
  for (let i = 0; i < moveLog.length; i += 2) {
    const row = document.createElement('div'); row.className = 'mv-row';
    const n = document.createElement('span'); n.className = 'num'; n.textContent = (i / 2 + 1) + '.';
    row.appendChild(n);
    for (let k = 0; k < 2; k++) {
      const idx = i + k; const span = document.createElement('span'); span.className = 'mv';
      if (idx >= moveLog.length) { row.appendChild(span); continue; }
      if (viewIndex === idx + 1) span.classList.add('current');
      span.textContent = moveLog[idx];
      const cls = moveClassifications[idx];
      if (cls && CLASSIFY_META[cls]) { const b = document.createElement('span'); b.className = 'badge ' + CLASSIFY_META[cls].color; b.textContent = CLASSIFY_META[cls].badge; span.appendChild(b); }
      span.onclick = () => goTo(idx + 1);
      row.appendChild(span);
    }
    movesEl.appendChild(row);
  }
  const cur = movesEl.querySelector('.mv.current');
  if (cur) cur.scrollIntoView({ block: 'nearest' }); else movesEl.scrollTop = movesEl.scrollHeight;
}
function updateStatus() {
  const isLive = viewIndex === history.length - 1;
  statusEl.classList.toggle('thinking', isLive && busy && !gameOver);
  if (gameOver && isLive) { statusEl.textContent = finalMsg; return; }
  if (!isLive) { statusEl.textContent = '📜 عرض الحركة ' + viewIndex + ' / ' + (history.length - 1); return; }
  let msg;
  if (gameMode === 'watch') msg = '🎬 مشاهدة — الكمبيوتر يلعب';
  else if (busy) msg = 'الكمبيوتر يفكر…';
  else if (gameMode === 'pass-play') msg = 'دور ' + (state.turn === 'w' ? playerNames.w : playerNames.b);
  else if (state.turn === playerColor) msg = 'دورك' + (playerColor === 'w' ? ' (الأبيض)' : ' (الأسود)');
  else msg = 'دور الكمبيوتر…';
  if (inCheck(state.board, state.turn)) msg += ' — كش!';
  statusEl.textContent = msg;
}
function updateBanner() {
  const isLive = viewIndex === history.length - 1;
  if (gameOver && finalMsg && isLive) {
    bannerEl.textContent = finalMsg; bannerEl.classList.remove('hidden');
    if (gameMode === 'puzzles') { bannerEl.classList.add('clickable'); bannerEl.onclick = () => openPuzzlesDialog(); }
    else { bannerEl.classList.remove('clickable'); bannerEl.onclick = null; }
  } else { bannerEl.classList.add('hidden'); bannerEl.onclick = null; }
}
function updateEvalBar() {
  const h = history[viewIndex]; const e = evalBoard(h.board);
  const pct = 100 / (1 + Math.exp(-e / 400));
  evalFill.style.height = pct + '%';
  evalBar.classList.toggle('black-adv', e < 0);
  const pawns = (e / 100).toFixed(1);
  evalLabel.textContent = e >= 0 ? '+' + pawns : pawns;
}

/* ===== Modes ===== */
function setMode(mode) {
  gameMode = mode;
  document.querySelectorAll('#modeTabs button').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  if (mode === 'puzzles') { openPuzzlesDialog(); return; }
  initGame();
}
function openPuzzlesDialog() {
  const list = document.getElementById('puzzlesList'); list.innerHTML = '';
  PUZZLES.forEach(pz => {
    const solved = localStorage.getItem('puzzle_solved_' + pz.id) === '1';
    const card = document.createElement('div');
    card.className = 'puzzle-card' + (solved ? ' solved' : '');
    card.innerHTML = '<div class="title">' + (solved ? '✅ ' : '') + '#' + pz.id + ' — ' + pz.title + '</div><div class="desc">كش مات في ' + pz.moves + ' نقلة' + (solved ? ' · تم الحل' : '') + '</div>';
    card.onclick = () => startPuzzle(pz);
    list.appendChild(card);
  });
  document.getElementById('puzzlesDialog').showModal();
}
function startPuzzle(pz) {
  document.getElementById('puzzlesDialog').close();
  if (pendingAnimCleanup) { const c = pendingAnimCleanup; pendingAnimCleanup = null; c(); }
  gameSessionId++;
  gameMode = 'puzzles';
  puzzleState = Object.assign({ id: pz.id, moveIndex: 0 }, pz);
  stopClock(); clockEnabled = false; clockWEl.classList.add('hidden'); clockBEl.classList.add('hidden');
  const parts = pz.fen.trim().split(/\s+/);
  const pos = parts[0], turn = parts[1], castStr = parts[2], epStr = parts[3];
  const b = [];
  for (const row of pos.split('/')) { const arr = []; for (const ch of row) { if (/\d/.test(ch)) for (let i = 0; i < parseInt(ch); i++) arr.push(null); else arr.push({ t: ch.toLowerCase(), c: ch === ch.toUpperCase() ? 'w' : 'b' }); } b.push(arr); }
  const castling = { wK: castStr.includes('K'), wQ: castStr.includes('Q'), bK: castStr.includes('k'), bQ: castStr.includes('q') };
  let ep = null;
  if (epStr !== '-' && /^[a-h][1-8]$/.test(epStr)) ep = [8 - parseInt(epStr[1]), FILES.indexOf(epStr[0])];
  state = { board: b, turn, castling, ep };
  playerColor = turn; aiColor = other(turn); flipped = (playerColor === 'b');
  history = [{ board: b.map(r => r.slice()), castling: Object.assign({}, castling), ep, turn, lastMove: null, capturedBy: { w: [], b: [] }, halfmoveClock: 0, clocks: { w: 0, b: 0 }, moveThatLedHere: null }];
  moveLog = []; moveClassifications = []; capturedBy = { w: [], b: [] }; halfmoveClock = 0;
  selected = null; hints = []; lastMove = null;
  hintSquares = null; clearTimeout(hintTimer);
  gameOver = false; busy = false; finalMsg = ''; viewIndex = 0;
  overlay.classList.add('hidden'); bannerEl.classList.add('hidden');
  render(); updateEvalBar();
  toast('🧩 ' + pz.title + ' — ' + (pz.hint || ''));
}

/* ===== FEN/PGN/Share ===== */
function toFEN(s) {
  return boardToFENPos(s.board) + ' ' + s.turn + ' ' + castlingStr(s.castling) + ' ' + (s.ep ? FILES[s.ep[1]] + (8 - s.ep[0]) : '-') + ' ' + halfmoveClock + ' ' + (Math.floor(moveLog.length / 2) + 1);
}
function fromFEN(fen) {
  try {
    if (pendingAnimCleanup) { const c = pendingAnimCleanup; pendingAnimCleanup = null; c(); }
    gameSessionId++;
    const parts = fen.trim().split(/\s+/); if (parts.length < 4) throw new Error('FEN غير صحيح');
    const pos = parts[0], turn = parts[1], castStr = parts[2], epStr = parts[3];
    const rows = pos.split('/'); if (rows.length !== 8) throw new Error('8 صفوف مطلوبة');
    const b = [];
    for (const row of rows) {
      const arr = [];
      for (const ch of row) {
        if (/\d/.test(ch)) for (let i = 0; i < parseInt(ch); i++) arr.push(null);
        else if (/[prnbqkPRNBQK]/.test(ch)) arr.push({ t: ch.toLowerCase(), c: ch === ch.toUpperCase() ? 'w' : 'b' });
        else throw new Error('رمز غير صالح: ' + ch);
      }
      if (arr.length !== 8) throw new Error('صف غير صالح');
      b.push(arr);
    }
    const castling = { wK: castStr.includes('K'), wQ: castStr.includes('Q'), bK: castStr.includes('k'), bQ: castStr.includes('q') };
    let ep = null;
    if (epStr !== '-') { if (!/^[a-h][1-8]$/.test(epStr)) throw new Error('EP غير صالح'); ep = [8 - parseInt(epStr[1]), FILES.indexOf(epStr[0])]; }
    if (!/^[wb]$/.test(turn)) throw new Error('دور غير صالح');
    stopClock();
    state = { board: b, turn, castling, ep };
    history = [{ board: b.map(r => r.slice()), castling: Object.assign({}, castling), ep, turn, lastMove: null, capturedBy: { w: [], b: [] }, halfmoveClock: 0, clocks: { w: 0, b: 0 }, moveThatLedHere: null }];
    moveLog = []; moveClassifications = []; capturedBy = { w: [], b: [] }; halfmoveClock = 0;
    selected = null; hints = []; lastMove = null;
    hintSquares = null; clearTimeout(hintTimer);
    gameOver = false; busy = false; finalMsg = ''; viewIndex = 0;
    overlay.classList.add('hidden'); bannerEl.classList.add('hidden');
    setupClock(); render(); updateEvalBar();
    if (gameMode === 'vs-ai' && state.turn === aiColor) { busy = true; updateStatus(); setTimeout(aiTurn, 500); }
    return true;
  } catch (e) { toast('❌ ' + e.message); return false; }
}
function generatePGN() {
  let body = '';
  for (let i = 0; i < moveLog.length; i += 2) { body += (i / 2 + 1) + '. ' + moveLog[i] + ' '; if (moveLog[i + 1]) body += moveLog[i + 1] + ' '; }
  const result = gameOver ? (finalMsg.includes('فزت') || finalMsg.includes('فاز') ? (finalMsg.includes('أنت فزت') ? (playerColor === 'w' ? '1-0' : '0-1') : (playerColor === 'w' ? '0-1' : '1-0')) : '1/2-1/2') : '*';
  return '[Event "TRLCHESS"]\n[Site "TRLCHESS v13.1"]\n[Date "' + new Date().toISOString().slice(0, 10) + '"]\n[White "' + (playerNames.w || playerName) + '"]\n[Black "' + (playerNames.b || 'AI') + '"]\n[Result "' + result + '"]\n\n' + body + result;
}
function buildShareUrl() {
  const data = { f: toFEN(state), mode: gameMode, pc: playerColor, d: difficulty };
  try { return location.origin + location.pathname + '#game=' + btoa(unescape(encodeURIComponent(JSON.stringify(data)))); } catch (e) { return location.href; }
}
function loadFromUrl() {
  const hash = location.hash;
  if (!hash.startsWith('#game=')) return false;
  try {
    const data = JSON.parse(decodeURIComponent(escape(atob(hash.slice(6)))));
    if (data.f && fromFEN(data.f)) {
      if (data.pc === 'w' || data.pc === 'b') { playerColor = data.pc; aiColor = other(playerColor); }
      if (data.d && DIFFICULTY[data.d]) difficulty = data.d;
      toast('🔗 تم التحميل من الرابط');
      return true;
    }
  } catch (e) {}
  return false;
}

/* ===== UI Wiring ===== */
document.getElementById('modeTabs').addEventListener('click', e => { const btn = e.target.closest('button'); if (!btn) return; setMode(btn.dataset.mode); });
document.getElementById('reset').onclick = () => {
  if (gameMode === 'puzzles' && puzzleState) { const pz = PUZZLES.find(p => p.id === puzzleState.id); if (pz) { startPuzzle(pz); return; } }
  initGame();
};
undoBtn.onclick = undo;
document.getElementById('hint').onclick = showHint;
document.getElementById('flip').onclick = () => { flipped = !flipped; render(); };
document.getElementById('navStart').onclick = () => goTo(0);
document.getElementById('navPrev').onclick = () => goTo(viewIndex - 1);
document.getElementById('navNext').onclick = () => goTo(viewIndex + 1);
document.getElementById('navEnd').onclick = () => goTo(history.length - 1);

document.addEventListener('pointermove', moveDrag, { passive: true });
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', () => { if (dragState) { dragState.el.remove(); dragState = null; render(); } });

/* Settings */
const settingsDialog = document.getElementById('settingsDialog');
document.getElementById('settingsBtn').onclick = () => settingsDialog.showModal();
document.getElementById('settingsClose').onclick = () => settingsDialog.close();
document.getElementById('settingsNew').onclick = () => { settingsDialog.close(); initGame(); };
document.getElementById('diffSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; difficulty = b.dataset.diff; document.querySelectorAll('#diffSeg button').forEach(x => x.classList.toggle('active', x === b)); });
document.getElementById('colorSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const nc = b.dataset.color; if (nc === playerColor) return; playerColor = nc; document.querySelectorAll('#colorSeg button').forEach(x => x.classList.toggle('active', x === b)); initGame(); });
document.getElementById('timeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; timeControlKey = b.dataset.tc; document.querySelectorAll('#timeSeg button').forEach(x => x.classList.toggle('active', x === b)); setupClock(); });
document.getElementById('themeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; theme = b.dataset.theme; document.querySelectorAll('#themeSeg button').forEach(x => x.classList.toggle('active', x === b)); applyTheme(); });
document.getElementById('soundBtn').onclick = function() { soundOn = !soundOn; this.classList.toggle('active', soundOn); this.textContent = soundOn ? '🔊 صوت' : '🔇 صامت'; };
document.getElementById('bookBtn').onclick = function() { bookEnabled = !bookEnabled; this.classList.toggle('active', bookEnabled); };
document.getElementById('classifyBtn').onclick = function() { classifyEnabled = !classifyEnabled; this.classList.toggle('active', classifyEnabled); };
document.getElementById('animBtn').onclick = function() {
  captureAnimEnabled = !captureAnimEnabled;
  this.classList.toggle('active', captureAnimEnabled);
  toast(captureAnimEnabled ? '🔥 أنيميشن سينمائي مفعّل' : '⏸️ أنيميشن معطّل');
};

/* Names — committed pattern */
const nameInput = document.getElementById('playerNameInput');
let committedName = playerName;
nameInput.value = committedName;
nameInput.oninput = () => { const v = nameInput.value.trim(); if (v) { committedName = v; playerName = v; localStorage.setItem('chessName_main', v); updatePlayerNames(); render(); } };
nameInput.onblur = () => { if (!nameInput.value.trim()) nameInput.value = committedName; };

const whiteNameInput = document.getElementById('whiteNameInput');
let committedW = playerNames.w;
whiteNameInput.value = committedW;
whiteNameInput.oninput = () => { const v = whiteNameInput.value.trim(); if (v) { committedW = v; playerNames.w = v; localStorage.setItem('chessName_w', v); updatePlayerNames(); render(); } };
whiteNameInput.onblur = () => { if (!whiteNameInput.value.trim()) whiteNameInput.value = committedW; };

const blackNameInput = document.getElementById('blackNameInput');
let committedB = playerNames.b;
blackNameInput.value = committedB;
blackNameInput.oninput = () => { const v = blackNameInput.value.trim(); if (v) { committedB = v; playerNames.b = v; localStorage.setItem('chessName_b', v); updatePlayerNames(); render(); } };
blackNameInput.onblur = () => { if (!blackNameInput.value.trim()) blackNameInput.value = committedB; };

/* Leaderboard */
document.getElementById('leaderBtn').onclick = () => { renderLeaderboard(); document.getElementById('leaderDialog').showModal(); };
document.getElementById('leaderClose').onclick = () => document.getElementById('leaderDialog').close();
document.getElementById('leaderReset').onclick = () => { if (!confirm('تصفير لوحة المتصدرين المحلية؟')) return; leaderboard = { players: [] }; saveLeaderboard(); renderLeaderboard(); toast('✓ تم التصفير'); };
async function renderLeaderboard() {
  const c = document.getElementById('leaderContent');
  c.innerHTML = '<div class="lb-empty">⏳ جاري التحميل…</div>';
  let onlineHtml = '';
  if (firebaseReady) {
    try {
      const players = await loadGlobalLeaderboard();
      if (players.length) {
        onlineHtml = '<h4 style="margin:0 0 8px;font-size:13px;color:#8db8f5">🌍 عالمي</h4>' + '<table class="lb-table"><thead><tr><th>#</th><th>الاسم</th><th>التقييم</th><th>مباريات</th><th>فوز</th></tr></thead><tbody>';
        players.forEach((p, i) => {
          const isMe = p.uid === currentUid;
          onlineHtml += '<tr' + (isMe ? ' style="background:rgba(76,139,245,.15)"' : '') + '>' +
            '<td class="lb-rank">' + (i + 1) + '</td>' +
            '<td>' + escapeHtml(p.name || 'لاعب') + (isMe ? ' ⭐' : '') + '</td>' +
            '<td class="lb-rating">' + (p.rating || 1200) + '</td>' +
            '<td>' + (p.games || 0) + '</td>' +
            '<td>' + (p.wins || 0) + '</td></tr>';
        });
        onlineHtml += '</tbody></table>';
      } else {
        onlineHtml = '<div class="lb-empty" style="padding:12px">🌍 لا يوجد لاعبون عالميون بعد — كن الأول!</div>';
      }
    } catch (err) {
      onlineHtml = '<div class="lb-empty" style="padding:12px;color:#ff8888">تعذر التحميل: ' + err.message + '</div>';
    }
  } else {
    onlineHtml = '<div class="lb-empty" style="padding:12px">📡 غير متصل — عرض محلي فقط</div>';
  }
  let localHtml = '';
  if (leaderboard.players.length) {
    const sorted = leaderboard.players.slice().sort((a, b) => b.rating - a.rating);
    localHtml = '<h4 style="margin:14px 0 8px;font-size:13px;color:#9eb1c5">📱 محلي</h4>' + '<table class="lb-table"><thead><tr><th>#</th><th>الاسم</th><th>التقييم</th></tr></thead><tbody>';
    sorted.slice(0, 10).forEach((p, i) => {
      localHtml += '<tr><td class="lb-rank">' + (i + 1) + '</td><td>' + escapeHtml(p.name) + '</td><td class="lb-rating">' + p.rating + '</td></tr>';
    });
    localHtml += '</tbody></table>';
  }
  c.innerHTML = onlineHtml + localHtml;
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }

/* Share / FEN */
document.getElementById('shareBtn').onclick = () => { document.getElementById('shareUrl').value = buildShareUrl(); document.getElementById('pgnText').value = generatePGN(); document.getElementById('shareDialog').showModal(); };
document.getElementById('shareClose').onclick = () => document.getElementById('shareDialog').close();
document.getElementById('shareCopyUrl').onclick = async () => { const v = document.getElementById('shareUrl').value; try { await navigator.clipboard.writeText(v); toast('✓'); } catch (e) { document.getElementById('shareUrl').select(); document.execCommand('copy'); toast('✓'); } };
const fenDialog = document.getElementById('fenDialog');
document.getElementById('fenBtn').onclick = () => { document.getElementById('fenText').value = toFEN(state); fenDialog.showModal(); };
document.getElementById('fenClose').onclick = () => fenDialog.close();
document.getElementById('fenCopy').onclick = async () => { const v = document.getElementById('fenText').value; try { await navigator.clipboard.writeText(v); toast('✓'); } catch (e) { document.getElementById('fenText').select(); document.execCommand('copy'); toast('✓'); } };
document.getElementById('fenLoad').onclick = () => { if (fromFEN(document.getElementById('fenText').value)) { fenDialog.close(); toast('✓'); } };
document.getElementById('puzzlesClose').onclick = () => document.getElementById('puzzlesDialog').close();

/* Keyboard */
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.key === 'ArrowLeft') goTo(viewIndex - 1);
  if (e.key === 'ArrowRight') goTo(viewIndex + 1);
  if (e.key === 'Home') goTo(0);
  if (e.key === 'End') goTo(history.length - 1);
  if (e.key === 'u' && !e.ctrlKey && !e.metaKey) undo();
  if (e.key === 'f') { flipped = !flipped; render(); }
  if (e.key === 'n') initGame();
  if (e.key === 'h') showHint();
});

/* ===== Theme & Boot ===== */
function applyTheme() {
  const t = THEMES[theme];
  document.documentElement.style.setProperty('--sq-light', t.light);
  document.documentElement.style.setProperty('--sq-dark', t.dark);
  document.documentElement.style.setProperty('--board-border', t.border);
}
applyTheme();
if (!loadFromUrl()) initGame();
