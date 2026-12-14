import { t } from '../language.js';

const catalog = await (await fetch('/catalog.json')).json();
const $ = (selector) => document.querySelector(selector);
const joinPanel = $('#join-panel');
const form = $('#join-form');
const codeInput = $('#code');
const joinButton = $('#join');
const joinStatus = $('#join-status');
const controller = $('#controller');
const player = $('#player');
const controllerStatus = $('#controller-status');
const controlsPanel = $('.controls');
const controls = [...document.querySelectorAll('[data-direction]')];
const tap = $('.tap-control');
const held = new Map();

let socket, code, game, seat, board, boardState;
let joined = false;
let retryUntil = 0;
let retryTimer;
let direction = 0;
let phase;
let locked = false;
let joinMessage = '';
let liveMessage = '';

function send(data) {
  if (joined && socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(data));
}

function updateInput() {
  direction = [...held.values()].at(-1)?.direction ?? 0;
  for (const button of controls) button.classList.toggle('held', Number(button.dataset.direction) === direction);
  send({ type: 'input', direction });
}

function releaseAll() {
  held.clear();
  updateInput();
}

function release(key) {
  if (held.delete(key)) updateInput();
}

function paint() {
  document.title = `${t('phone')} · Funzone`;
  joinStatus.textContent = t(joinMessage);
  if (!game) return;
  player.textContent = t('player', { n: seat });
  $('#current-game').textContent = t(game.title);
  const notices = { paused: 'paused', waiting: 'waitHost', finished: 'matchFinished' };
  controllerStatus.textContent = t(liveMessage || notices[phase] || (locked ? 'locked' : 'connected'));
  const isBoard = game.controls === 'board';
  controlsPanel.hidden = isBoard;
  $('#phone-board').hidden = !isBoard || !boardState;
  if (isBoard) {
    if (!liveMessage && boardState && phase === 'playing') {
      const yourTurn = boardState.turn === seat - 1;
      controllerStatus.textContent = t(yourTurn ? 'yourTurn' : 'otherTurn')
        + (boardState.check ? ` · ${t('check')}` : '');
    } else if (!liveMessage && boardState?.phase === 'finished') {
      controllerStatus.textContent = boardState.winner == null ? t('draw')
        : t('win', { player: t('player', { n: boardState.winner + 1 }) });
    }
    board?.(boardState, joined);
    $('#control-help').textContent = t(game.rules);
    return;
  }
  const tapping = game.controls === 'tap';
  const aiming = game.controls === 'aim';
  const grid = game.controls === 'grid';
  const vertical = game.controls === 'vertical';
  const labels = vertical ? { '-1': ['▲', 'up'], 1: ['▼', 'down'] }
    : { '-2': ['▲', 'up'], '-1': ['◀', 'left'], 1: ['▶', 'right'], 2: ['▼', 'down'] };
  controlsPanel.dataset.layout = game.controls;
  for (const button of controls) {
    const value = Number(button.dataset.direction);
    button.hidden = tapping || (!grid && Math.abs(value) === 2);
    button.disabled = button.hidden || !joined || phase !== 'playing';
    if (button.hidden) continue;
    button.querySelector('span').textContent = labels[value][0];
    button.querySelector('b').textContent = t(labels[value][1]);
  }
  tap.hidden = !tapping && !aiming;
  tap.textContent = t(game.action ?? 'tap');
  tap.disabled = tap.hidden || !joined || phase !== 'playing' || locked;
  $('#control-help').textContent = t(game.action ? game.rules : tapping ? 'tapHelp' : 'holdHelp');
}

function showJoin(message) {
  clearTimeout(retryTimer);
  releaseAll();
  joined = false;
  retryUntil = 0;
  socket?.close();
  socket = undefined;
  controller.hidden = true;
  joinPanel.hidden = false;
  joinButton.disabled = false;
  joinMessage = message;
  paint();
  codeInput.focus();
}

function connect() {
  const scheme = location.protocol === 'https:' ? 'wss' : 'ws';
  const connection = new WebSocket(`${scheme}://${location.host}/arcade`);
  socket = connection;
  connection.onopen = () => connection.send(JSON.stringify({ type: 'join', code }));
  connection.onmessage = async ({ data }) => {
    if (socket !== connection) return;
    const message = JSON.parse(data);
    if (message.type === 'error') {
      if (message.reason === 'occupied' && Date.now() < retryUntil) connection.close();
      else showJoin(message.reason);
    }
    if (message.type === 'joined') {
      joined = true;
      retryUntil = 0;
      const firstJoin = controller.hidden;
      phase = message.phase;
      locked = false;
      liveMessage = '';
      seat = message.player;
      game = catalog.find(({ id }) => id === message.game);
      board = undefined;
      boardState = undefined;
      controller.className = `color-${seat - 1}`;
      joinPanel.hidden = true;
      controller.hidden = false;
      paint();
      if (firstJoin) player.focus();
    }
    if (message.type === 'board') {
      boardState = message;
      phase = message.phase;
      if (!board) {
        const { createBoard } = await import('../games/board.js');
        if (socket !== connection) return;
        board ??= createBoard($('#phone-board'), game.id, seat - 1,
          (index, revision) => send({ type: 'move', index, revision }));
      }
      paint();
    }
    if (message.type === 'phase') {
      if (phase !== message.phase) releaseAll();
      phase = message.phase;
      locked = message.locked;
      paint();
    }
  };
  connection.onclose = ({ code: closeCode }) => {
    if (socket !== connection) return;
    if (closeCode === 4000) {
      showJoin('roomClosed');
      return;
    }
    if (joined) retryUntil = Date.now() + 15000;
    joined = false;
    releaseAll();
    if (Date.now() >= retryUntil) {
      showJoin('connectionFailed');
      return;
    }
    liveMessage = 'connectingAgain';
    paint();
    retryTimer = setTimeout(connect, 1000);
  };
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  code = codeInput.value;
  joinButton.disabled = true;
  joinMessage = 'connecting';
  paint();
  connect();
});

for (const button of controls) {
  const value = Number(button.dataset.direction);
  button.addEventListener('pointerdown', (event) => {
    if (button.disabled || event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    held.set(event.pointerId, { direction: value });
    updateInput();
  });
  button.addEventListener('pointermove', (event) => {
    if (!held.has(event.pointerId)) return;
    const { left, right, top, bottom } = button.getBoundingClientRect();
    const outside = event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
    if (outside || !event.buttons) release(event.pointerId);
  });
  button.addEventListener('lostpointercapture', ({ pointerId }) => release(pointerId));
  button.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    releaseAll();
  });
  button.addEventListener('click', (event) => {
    if (button.disabled || event.detail !== 0) return;
    const token = Symbol('activation');
    held.set(token, { direction: value });
    updateInput();
    setTimeout(() => release(token), 140);
  });
}

window.addEventListener('pointerup', ({ pointerId }) => release(pointerId), true);
window.addEventListener('pointercancel', ({ pointerId }) => release(pointerId), true);
window.addEventListener('keydown', (event) => {
  if (!joined || phase !== 'playing' || ['tap', 'board'].includes(game.controls) || event.altKey || event.ctrlKey || event.metaKey) return;
  if (!(event.target instanceof Element)) return;
  if (event.target.closest('summary, input, select, a') || event.target.closest('button:not([data-direction])')) return;
  if (game.controls === 'aim' && event.code === 'Space' && !controls.includes(event.target)) {
    event.preventDefault();
    if (!event.repeat) send({ type: 'tap' });
    return;
  }
  const keys = {
    vertical: { ArrowUp: -1, ArrowDown: 1 },
    grid: { ArrowUp: -2, ArrowDown: 2, ArrowLeft: -1, ArrowRight: 1 },
    horizontal: { ArrowLeft: -1, ArrowRight: 1 },
    aim: { ArrowLeft: -1, ArrowRight: 1 },
  };
  const value = keys[game.controls][event.key]
    ?? ([' ', 'Enter'].includes(event.key) ? Number(event.target.dataset.direction) : 0);
  if (!value) return;
  event.preventDefault();
  if (event.repeat) return;
  held.set(event.code, { direction: value });
  updateInput();
});
window.addEventListener('keyup', (event) => release(event.code));
window.addEventListener('blur', releaseAll);
window.addEventListener('pagehide', releaseAll);
window.addEventListener('funzone-language', paint);
paint();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) releaseAll();
});
tap.addEventListener('click', () => send({ type: 'tap' }));
$('#leave').addEventListener('click', () => showJoin('disconnected'));
setInterval(() => {
  if (direction && !document.hidden) send({ type: 'input', direction });
}, 120);
