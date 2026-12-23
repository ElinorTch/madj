/* ============================================================
   MADJ GAME
   ============================================================ */

const NAME  = { black: 'Noir', white: 'Blanc' };
const DIRS  = [[1,0],[0,1],[1,1],[1,-1]];
const other = p => p === 'black' ? 'white' : 'black';

// ── State ─────────────────────────────────────────────────────
let S = fresh(6, 'black', 'home');

function fresh(size, turn, screen) {
  const board = Array.from({ length: size }, () => Array(size).fill(null));
  const c = Math.floor(size / 2);
  board[c-1][c-1] = 'black'; board[c][c]   = 'black';
  board[c-1][c]   = 'white'; board[c][c-1] = 'white';
  return {
    screen, size, board, turn,
    first: true, last: null, confirm: false,
    winner: null, byQuit: false,
    scores: { black: 0, white: 0 },
    lines:  { black: [], white: [] },
  };
}

function near(s, r, c) {
  for (let i = r-1; i <= r+1; i++)
    for (let j = c-1; j <= c+1; j++)
      if (s.board[i] && s.board[i][j]) return true;
  return false;
}

function applyMove(s, r, c) {
  if (s.screen !== 'play' || s.board[r][c] || !near(s, r, c)) return s;
  const p = s.turn;
  const board = s.board.map(row => row.slice());
  board[r][c] = p;

  // Find best consecutive line
  let best = [];
  DIRS.forEach(([dr, dc]) => {
    const line = [[r,c]];
    [1,-1].forEach(k => {
      let i = r + dr*k, j = c + dc*k;
      while (board[i] && board[i][j] === p) { line.push([i,j]); i += dr*k; j += dc*k; }
    });
    if (line.length > best.length) best = line;
  });

  const n = { ...s, board, last: [r,c], first: false, confirm: false,
    scores: { ...s.scores }, lines: { ...s.lines } };

  if (best.length > n.scores[p]) { n.scores[p] = best.length; n.lines[p] = best; }

  const full = board.every(row => row.every(Boolean));
  if (n.scores[p] >= s.size) {
    n.screen = 'over'; n.winner = p;
  } else if (full) {
    const { black, white } = n.scores;
    n.screen = 'over';
    n.winner = black === white ? 'draw' : black > white ? 'black' : 'white';
  } else {
    n.turn = other(p);
  }
  return n;
}

function setState(next) {
  S = typeof next === 'function' ? next(S) : next;
  render();
}

// ── DOM refs ──────────────────────────────────────────────────
const $night       = document.getElementById('night');
const $mark        = document.getElementById('mark');
const $board       = document.getElementById('board');
const $sizeOutput  = document.getElementById('size-output');
const $sizeRow     = document.getElementById('size-row');
const $msg         = document.getElementById('plate-message');
const $homeBlack   = document.getElementById('home-black');
const $homeWhite   = document.getElementById('home-white');
const $playBlack   = document.getElementById('play-black');
const $playWhite   = document.getElementById('play-white');
const $scoreBlack  = document.getElementById('score-black');
const $scoreWhite  = document.getElementById('score-white');
const $pipsBlack   = document.getElementById('pips-black');
const $pipsWhite   = document.getElementById('pips-white');
const $tagBlack    = document.getElementById('tag-black');
const $tagWhite    = document.getElementById('tag-white');
const $subtitleW   = document.getElementById('subtitle-white');
const $sideBlack   = document.getElementById('side-black');
const $sideWhite   = document.getElementById('side-white');
const $plate       = document.getElementById('plate');
const $btnStart    = document.getElementById('btn-start');
const $btnAbandon  = document.getElementById('btn-abandon');
const $btnStay     = document.getElementById('btn-stay');
const $btnQuit     = document.getElementById('btn-quit');
const $btnToHome   = document.getElementById('btn-to-home');
const $btnReplay   = document.getElementById('btn-replay');
const $btnSmaller  = document.getElementById('btn-smaller');
const $btnBigger   = document.getElementById('btn-bigger');

// ── Render ────────────────────────────────────────────────────
function render() {
  const s = S, n = s.size;
  const home    = s.screen === 'home';
  const play    = s.screen === 'play';
  const over    = s.screen === 'over';
  const calm    = play && !s.confirm;
  const confirm = play && s.confirm;
  const won     = over && s.winner !== 'draw' ? s.winner : null;
  const lead    = play ? s.turn : null;

  // ── Night split ─────────────────────────────
  let split, nightH;
  if (won === 'black')       { split = '100%'; nightH = '100%'; }
  else if (won === 'white')  { split = '0%';   nightH = '0%';   }
  else if (lead === 'black') { split = 'calc(50% + 130px)'; nightH = 'calc(50% + 60px)'; }
  else if (lead === 'white') { split = 'calc(50% - 130px)'; nightH = 'calc(50% - 60px)'; }
  else                       { split = '50%'; nightH = '50%'; }

  $night.style.width  = split;
  $night.style.setProperty('--night-h', nightH);

  // ── inkL / inkR (text colors) ───────────────
  const inkL = won === 'white' ? '#101613' : '#F4F7F4';
  const inkR = won === 'black' ? '#F4F7F4' : '#101613';
  $sideBlack.style.color = inkL;
  $sideWhite.style.color = inkR;

  // ── Turn color (for hover hint) ─────────────
  const turnColor = s.turn === 'black' ? '#101613' : '#FFFFFF';
  $plate.style.setProperty('--turn', turnColor);

  // ── Mark (logo during play) ─────────────────
  $mark.style.display = home ? 'none' : 'block';
  $mark.style.color   = inkL;

  // ── Home / Play sides ───────────────────────
  show($homeBlack,  home,  'flex');
  show($homeWhite,  home,  'flex');
  show($playBlack, !home, 'flex');
  show($playWhite, !home, 'flex');

  // Update subtitle with size
  $subtitleW.textContent = `Le premier qui aligne ${n} pions, dans n'importe quel sens, gagne.`;

  // ── Size output ─────────────────────────────
  $sizeOutput.textContent = `${n} × ${n}`;

  // ── Plate header ────────────────────────────
  show($sizeRow,  home);
  show($msg,     !home);

  if (!home) {
    let message = `Alignez ${n} pions pour gagner`;
    if (play && s.first) message = `Le sort a choisi : ${NAME[s.turn]} commence`;
    if (confirm)         message = `${NAME[s.turn]}, abandonner la partie ?`;
    if (over)            message = won ? `${NAME[won]} gagne !` : 'Match nul';
    $msg.textContent  = message;
    $msg.className    = over ? 'big' : '';
    $msg.style.display = 'flex';
  }

  // ── Scores & pips ───────────────────────────
  $scoreBlack.textContent = s.scores.black;
  $scoreWhite.textContent = s.scores.white;
  renderPips($pipsBlack, s.scores.black, n, inkL);
  renderPips($pipsWhite, s.scores.white, n, inkR);
  $pipsBlack.setAttribute('aria-label', `Meilleur alignement : ${s.scores.black} sur ${n}`);
  $pipsWhite.setAttribute('aria-label', `Meilleur alignement : ${s.scores.white} sur ${n}`);

  // ── Tags ────────────────────────────────────
  const tagFor = p => {
    if (lead === p) return 'À toi de jouer';
    if (won  === p) return s.byQuit ? 'Victoire par abandon' : 'Victoire';
    return '';
  };
  renderTag($tagBlack, tagFor('black'));
  renderTag($tagWhite, tagFor('white'));

  // ── Footer buttons ───────────────────────────
  show($btnStart,   home);
  show($btnAbandon, calm);
  show($btnStay,    confirm);
  show($btnQuit,    confirm);
  show($btnToHome,  over);
  show($btnReplay,  over);

  // ── Board ────────────────────────────────────
  const winLine = won && !s.byQuit ? s.lines[won] : [];
  const has = (r, c) => winLine.some(q => q[0] === r && q[1] === c);

  $board.style.gridTemplateColumns = `repeat(${n}, minmax(0,1fr))`;
  $board.style.gridTemplateRows    = `repeat(${n}, minmax(0,1fr))`;
  $board.style.gap                 = n > 7 ? '5px' : '8px';

  // Rebuild only on structural changes (size), otherwise update cells
  const existing = $board.querySelectorAll('.cell');
  if (existing.length !== n * n) {
    $board.innerHTML = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const btn = document.createElement('button');
        btn.className   = 'cell';
        btn.type        = 'button';
        btn.dataset.row = r;
        btn.dataset.col = c;
        btn.addEventListener('click', onCellClick);
        $board.appendChild(btn);
      }
    }
  }

  const cells = $board.querySelectorAll('.cell');
  let idx = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const btn = cells[idx++];
      const v   = s.board[r][c];
      const can = play && !v && near(s, r, c);
      const last = s.last && s.last[0] === r && s.last[1] === c && play;

      btn.disabled = !can;
      btn.setAttribute('aria-label',
        `Ligne ${r+1}, colonne ${c+1} : ${v ? NAME[v] : can ? 'jouer ici' : 'vide'}`);

      btn.innerHTML = '';

      if (v) {
        const stone = document.createElement('span');
        stone.className = `stone ${v}-stone${last ? ' new' : ''}${has(r,c) ? ' win-ring' : ''}`;
        if (last) {
          const dot = document.createElement('span');
          dot.className = 'stone-dot';
          stone.appendChild(dot);
        }
        btn.appendChild(stone);
      } else if (can) {
        const hint = document.createElement('span');
        hint.className = 'hint';
        btn.appendChild(hint);
      }
    }
  }
}

function renderPips(container, score, size, color) {
  container.innerHTML = '';
  for (let i = 0; i < size; i++) {
    const pip = document.createElement('span');
    pip.className = 'pip' + (i < score ? ' filled' : '');
    container.appendChild(pip);
  }
}

function renderTag(el, text) {
  el.textContent   = text;
  el.style.display = text ? 'inline-block' : 'none';
}

function show(el, visible, displayVal = '') {
  el.style.display = visible ? displayVal : 'none';
}

// ── Event handlers ────────────────────────────────────────────
function onCellClick(e) {
  const r = parseInt(e.currentTarget.dataset.row);
  const c = parseInt(e.currentTarget.dataset.col);
  setState(s => applyMove(s, r, c));
}

$btnSmaller.addEventListener('click', () =>
  setState(s => fresh(Math.max(3, s.size - 1), 'black', 'home')));

$btnBigger.addEventListener('click', () =>
  setState(s => fresh(Math.min(10, s.size + 1), 'black', 'home')));

$btnStart.addEventListener('click', () =>
  setState(s => fresh(s.size, Math.random() < .5 ? 'black' : 'white', 'play')));

$btnAbandon.addEventListener('click', () =>
  setState(s => ({ ...s, confirm: true })));

$btnStay.addEventListener('click', () =>
  setState(s => ({ ...s, confirm: false })));

$btnQuit.addEventListener('click', () =>
  setState(s => ({ ...s, screen: 'over', winner: other(s.turn), byQuit: true, confirm: false })));

$btnToHome.addEventListener('click', () =>
  setState(s => fresh(s.size, 'black', 'home')));

$btnReplay.addEventListener('click', () =>
  setState(s => fresh(s.size, Math.random() < .5 ? 'black' : 'white', 'play')));

// Space = abandon shortcut
document.addEventListener('keydown', e => {
  if (e.key === ' ' && S.screen === 'play' && !S.confirm) {
    e.preventDefault();
    setState(s => ({ ...s, confirm: true }));
  }
});

// ── First render ──────────────────────────────────────────────
render();
