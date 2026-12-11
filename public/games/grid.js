const playerColors = ['#daff75', '#7deae0', '#ffc492', '#f0b1ef'];
const backgrounds = {
  'trail-clash': '#15272e',
  'tile-takeover': '#273124',
  'gem-hunt': '#2e2038',
  'maze-relay': '#272d3b',
};

export function drawGrid(game, canvas, state) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const { columns, rows, board, positions, targets = [], personalTargets } = state;
  const size = Math.floor(Math.min((width - 36) / columns, (height - 26) / rows));
  ctx.fillStyle = backgrounds[game];
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(Math.floor((width - columns * size) / 2), Math.floor((height - rows * size) / 2));
  for (let index = 0; index < board.length; index++) {
    const x = (index % columns) * size;
    const y = Math.floor(index / columns) * size;
    const tile = board[index];
    ctx.fillStyle = tile === '#' ? '#586781' : tile === '.' ? '#161c25' : playerColors[Number(tile) - 1];
    ctx.globalAlpha = tile === '.' || tile === '#' ? 1 : 0.52;
    ctx.fillRect(x, y, size - 1, size - 1);
  }
  ctx.globalAlpha = 1;

  for (const [player, point] of targets.entries()) {
    if (!point) continue;
    const [x, y] = point;
    ctx.fillStyle = personalTargets ? playerColors[player] : '#fff3ad';
    ctx.beginPath();
    if (personalTargets) {
      const start = x * size + player * size / 4;
      ctx.fillRect(start + 1, y * size + 2, size / 4 - 1, size - 4);
    } else {
      ctx.moveTo(x * size + size / 2, y * size + 3);
      ctx.lineTo((x + 1) * size - 3, y * size + size / 2);
      ctx.lineTo(x * size + size / 2, (y + 1) * size - 3);
      ctx.lineTo(x * size + 3, y * size + size / 2);
      ctx.fill();
    }
  }

  for (const [player, point] of positions.entries()) {
    if (!point) continue;
    const [x, y] = point;
    const shared = positions.filter((other) => other?.[0] === x && other[1] === y).length > 1;
    const inset = shared ? 1 : 3;
    const edge = shared ? Math.floor(size / 2) - 2 : size - inset * 2;
    const playerX = x * size + inset + (shared ? (player % 2) * Math.floor(size / 2) : 0);
    const playerY = y * size + inset + (shared ? Math.floor(player / 2) * Math.floor(size / 2) : 0);
    ctx.fillStyle = playerColors[player];
    ctx.fillRect(playerX, playerY, edge, edge);
    ctx.fillStyle = '#121622';
    ctx.font = `bold ${Math.max(8, edge - 4)}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(player + 1, playerX + edge / 2, playerY + edge / 2);
  }
  ctx.restore();
}
