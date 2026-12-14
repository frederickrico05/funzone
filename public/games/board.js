import { t } from '../language.js';

const pieces = {
  k: ['♚', 'king'], q: ['♛', 'queen'], r: ['♜', 'rook'],
  b: ['♝', 'bishop'], n: ['♞', 'knight'], p: ['♟︎', 'pawn'],
  m: ['', 'checker'], d: ['', 'disc'],
};

export function createBoard(container, game, player, onMove) {
  const grid = document.createElement('div');
  const promote = document.createElement('div');
  grid.className = 'board-grid';
  grid.dataset.game = game;
  promote.className = 'board-promotion';
  promote.hidden = true;
  container.replaceChildren(grid, promote);
  container.hidden = false;

  const cells = [];
  let state, canPlay = false, selected = null, active = null;
  let promotionMoves = [];
  const useColumns = game === 'four-in-a-row';

  if (onMove) {
    container.setAttribute('role', 'group');
    grid.addEventListener('focusin', ({ target }) => {
      if (active && target !== active) active.tabIndex = -1;
      active = target;
      active.tabIndex = 0;
    });
    grid.addEventListener('keydown', (event) => {
      const { columns } = state;
      const order = [...grid.children];
      const index = order.indexOf(event.target);
      const offsets = {
        ArrowLeft: index % columns ? -1 : 0,
        ArrowRight: index % columns < columns - 1 ? 1 : 0,
        ArrowUp: -columns, ArrowDown: columns,
      };
      if (Object.hasOwn(offsets, event.key)) {
        event.preventDefault();
        order[index + offsets[event.key]]?.focus();
      }
    });
    grid.addEventListener('click', (event) => {
      const square = event.target.closest('button[data-square]');
      if (square && canPlay) choose(Number(square.dataset.square));
    });
    promote.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      promotionMoves = [];
      paint();
      if (selected != null) cells[selected].focus();
    });
  } else {
    grid.setAttribute('aria-hidden', 'true');
  }

  function choose(square) {
    const moves = state.legal.map(([from, to], index) => ({ from, to, index }));
    const destinations = moves.filter(({ from, to }) =>
      from === selected && (useColumns ? to % state.columns === square % state.columns : to === square));
    if (destinations.length === 1) {
      onMove(destinations[0].index, state.revision);
      return;
    }
    const origin = moves.some(({ from }) => from === square);
    if (destinations.length > 1) promotionMoves = destinations.map(({ index }) => index);
    else {
      promotionMoves = [];
      selected = origin ? square : state.forced ?? null;
    }
    paint();
    if (promotionMoves.length) promote.querySelector('button').focus();
  }

  function paint() {
    if (!state) return;
    const { rows, columns, legal, last } = state;
    const sources = new Set(canPlay ? legal.map(([from]) => from) : []);
    const targets = new Set(canPlay ? legal.filter(([from]) => from === selected).map(([, to]) => to) : []);
    const legalColumns = new Set([...targets].map((square) => square % columns));

    for (let index = 0; index < cells.length; index++) {
      const cell = cells[index];
      const piece = state.cells[index];
      const [symbol, name] = pieces[piece.toLowerCase()] ?? ['', 'emptySquare'];
      const owner = piece === piece.toUpperCase() ? 1 : 2;
      const text = game === 'checkers' && piece.toLowerCase() === 'k' ? '♛' : symbol;
      const marker = cell.firstElementChild;
      if (marker.textContent !== text) marker.textContent = text;
      cell.dataset.piece = piece.toLowerCase();
      cell.dataset.owner = piece === '.' ? '' : owner;
      cell.classList.toggle('last-move', last.includes(index));
      cell.classList.toggle('board-selected', selected === index && canPlay);
      cell.classList.toggle('board-target', targets.has(index));
      if (onMove) {
        const square = String.fromCharCode(97 + index % columns) + (rows - Math.floor(index / columns));
        const description = piece === '.'
          ? t('emptySquare')
          : `${t('player', { n: owner })} · ${t(name)}`;
        const action = sources.has(index) || targets.has(index) || (useColumns && legalColumns.has(index % columns));
        cell.setAttribute('aria-label', `${square} · ${description}`);
        cell.setAttribute('aria-disabled', String(!action));
      }
    }

    if (!onMove) return;
    container.setAttribute('aria-label', t('board'));
    promote.hidden = !promotionMoves.length;
    promote.replaceChildren();
    if (promotionMoves.length) {
      const label = document.createElement('span');
      label.textContent = t('promote');
      promote.append(label);
      for (const index of promotionMoves) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button button-small button-outline';
        button.textContent = t(pieces[legal[index][2]][1]);
        button.addEventListener('click', () => {
          const destination = legal[index][1];
          onMove(index, state.revision);
          promotionMoves = [];
          paint();
          cells[destination].focus();
        });
        promote.append(button);
      }
    }
  }

  return (next, enabled = true) => {
    if (!next) return;
    if (!cells.length) {
      grid.style.setProperty('--columns', next.columns);
      const squares = Array.from({ length: next.cells.length }, (_, index) => index);
      if (player === 1 && !useColumns) squares.reverse();
      for (const index of squares) {
        const cell = document.createElement(onMove ? 'button' : 'div');
        cell.className = 'board-square';
        cell.classList.toggle('dark-square', (Math.floor(index / next.columns) + index % next.columns) % 2 === 1);
        cell.dataset.square = index;
        if (onMove) {
          cell.type = 'button';
          cell.tabIndex = active ? -1 : 0;
          active ??= cell;
        }
        const marker = document.createElement('span');
        marker.className = 'board-piece';
        marker.setAttribute('aria-hidden', 'true');
        cell.append(marker);
        cells[index] = cell;
        grid.append(cell);
      }
    }
    const allowed = enabled && next.phase === 'playing' && next.turn === player;
    if (!state || state.revision !== next.revision || canPlay !== allowed || state.phase !== next.phase) {
      selected = next.forced ?? null;
      promotionMoves = [];
    }
    state = next;
    canPlay = allowed;
    paint();
  };
}
