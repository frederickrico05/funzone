import { t } from './language.js';

const id = location.pathname.split('/')[2];
const games = await (await fetch('/catalog.json')).json();
const game = games.find((entry) => entry.id === id);
const renderer = {
  'retro-pingpong': () => import('./games/retro-pingpong/court.js').then(({ drawCourt }) => drawCourt),
  galaxy: () => import('./games/galaxy/screen.js').then(({ draw }) => draw),
  'signal-sprint': () => import('./games/signal-sprint/screen.js').then(({ draw }) => draw),
};
const sharedRenderers = {
  lanes: () => import('./games/lanes.js').then(({ drawLanes }) => drawLanes.bind(null, id)),
  grid: () => import('./games/grid.js').then(({ drawGrid }) => drawGrid.bind(null, id)),
};
const isBoard = game.controls === 'board';
const draw = isBoard ? null : await (sharedRenderers[game.renderer] ?? renderer[id])();
const select = (selector) => document.querySelector(selector);
const court = select('#court');
const board = isBoard ? (await import('./games/board.js')).createBoard(select('#shared-board'), id) : null;
court.hidden = isBoard;
const scores = select('#scores');
const cue = select('#cue');
const overlay = select('#overlay');
const status = select('#match-status');
const start = select('#start');
const pause = select('#pause');
const setup = select('#setup');
const count = select('#player-count');
const seats = select('#seats');
const [min, max] = game.players;
let state, socket;
let currentMessage = 'choose';

function text(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

function render() {
  text(select('#game-title'), t(game.title));
  const title = `${t(game.title)} · Funzone`;
  if (document.title !== title) document.title = title;
  text(select('#game-rules'), t(game.rules));
  if (!state) {
    text(status, t(currentMessage));
    return;
  }

  const { phase, connected, serveTime, winner, roundWinner, signal } = state;
  const ready = connected.every(Boolean);
  for (const [index, seat] of [...seats.children].entries()) {
    text(seat.querySelector('strong'), t('player', { n: index + 1 }));
    const label = seat.querySelector('.seat-status');
    text(label, t(connected[index] ? 'connected' : 'waiting'));
    label.classList.toggle('connected', connected[index]);
  }

  const focused = document.activeElement;
  overlay.hidden = phase === 'playing' && !serveTime;
  overlay.classList.toggle('serving', phase === 'playing');
  start.hidden = !ready || phase === 'playing';
  pause.hidden = phase !== 'playing';
  if (focused === start && start.hidden && !pause.hidden) pause.focus();
  if (focused === pause && pause.hidden && !start.hidden) start.focus();

  if (phase === 'playing') text(status, t('ready'));
  if (phase === 'waiting') text(status, t(ready ? 'allReady' : 'waitControllers'));
  if (phase === 'paused') text(status, t(ready ? 'paused' : 'pausedWaiting'));
  if (phase === 'finished') {
    text(status, winner == null ? t('draw') : t('win', { player: t('player', { n: winner + 1 }) }));
  }

  text(start, t(phase === 'paused' ? 'resume' : phase === 'finished' ? 'rematch' : 'startMatch'));
  const nextScore = state.score.map((n, index) => t('scoreLine', { player: t('player', { n: index + 1 }), n })).join(' ');
  const clock = state.seconds == null ? '' : ` · ${t('secondsLeft', { n: Math.ceil(state.seconds) })}`;
  if (isBoard) {
    const turnText = phase === 'finished' ? '' : t('turn', { player: t('player', { n: state.turn + 1 }) });
    const check = state.check && phase === 'playing' ? ` · ${t('check')}` : '';
    text(scores, id === 'reversi' ? [turnText, nextScore].filter(Boolean).join(' · ') : turnText + check);
  } else text(scores, nextScore);
  text(select('#match-clock'), clock);
  const signalText = signal === 'roundEnd' && roundWinner != null
    ? t('scored', { player: t('player', { n: roundWinner + 1 }) })
    : t(signal ?? '');
  text(cue, phase === 'playing' ? signalText : '');
  if (board) board(state);
  else draw(court, state, signalText);
}

function send(type) {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type }));
}

function openRoom(players) {
  setup.hidden = true;
  select('#pairing-help').hidden = false;
  currentMessage = 'opening';
  render();
  const scheme = location.protocol === 'https:' ? 'wss' : 'ws';
  socket = new WebSocket(`${scheme}://${location.host}/arcade`);
  socket.onopen = () => socket.send(JSON.stringify({ type: 'host', game: id, players }));
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.type === 'error') currentMessage = message.reason;
    if (message.type === 'room') {
      for (const url of message.urls) {
        const address = document.createElement('a');
        address.href = url;
        const { origin, pathname } = new URL(url);
        address.append(origin, document.createElement('wbr'), pathname);
        address.className = 'controller-address';
        select('#addresses').append(address);
      }
      message.codes.forEach((code, index) => {
        const seat = document.createElement('div');
        seat.className = `seat color-${index}`;
        seat.innerHTML = '<div><strong></strong><span class="seat-status" role="status"></span></div><code></code>';
        seat.querySelector('code').textContent = code;
        seats.append(seat);
      });
    }
    if (message.type === 'state') state = message;
    render();
  };
  socket.onclose = () => {
    state = undefined;
    select('#pairing-help').hidden = true;
    overlay.hidden = false;
    overlay.classList.remove('serving');
    start.hidden = true;
    pause.hidden = true;
    currentMessage = 'hostLost';
    render();
  };
}

window.addEventListener('funzone-language', render);
start.addEventListener('click', () => send('start'));
pause.addEventListener('click', () => send('pause'));
setup.addEventListener('submit', (event) => {
  event.preventDefault();
  openRoom(Number(count.value));
});
for (let value = min; value <= max; value++) count.add(new Option(String(value), String(value)));
render();
if (min === max) openRoom(min);
else setup.hidden = false;
