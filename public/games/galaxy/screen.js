const colors = ['#daff75', '#7deae0', '#ffc492', '#f0b1ef'];

export function draw(canvas, { ships, drops }) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  ctx.fillStyle = '#131529';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#565875';
  for (let i = 0; i < 65; i++) ctx.fillRect((i * 137) % width, (i * 83) % height, 2, 2);

  const laneHeight = height / ships.length;
  for (const [index, ship] of ships.entries()) {
    const top = index * laneHeight;
    ctx.strokeStyle = '#464c68';
    ctx.strokeRect(0, top, width, laneHeight);
    ctx.fillStyle = colors[index];
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`P${index + 1}`, 13, top + 23);
    const x = ship * width;
    const y = top + laneHeight * 0.82;
    ctx.beginPath();
    ctx.moveTo(x, y - 13);
    ctx.lineTo(x - 14, y + 9);
    ctx.lineTo(x, y + 5);
    ctx.lineTo(x + 14, y + 9);
    ctx.fill();
    for (const [dropX, dropY, kind, claimed] of drops) {
      if (claimed.includes(index)) continue;
      ctx.fillStyle = kind === 'star' ? '#ffe58a' : '#fb90a2';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(kind === 'star' ? '✦' : '■', dropX * width, top + dropY * (laneHeight - 24) + 11);
    }
  }
}
