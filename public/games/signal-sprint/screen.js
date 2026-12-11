export function draw(canvas, { signal }, label) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const go = signal === 'go';
  ctx.fillStyle = go ? '#172819' : '#271b26';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = go ? '#384d39' : '#493349';
  for (let y = 15; y < height; y += 15) ctx.strokeRect(0, y, width, 0);
  ctx.fillStyle = go ? '#daff75' : '#ffd4ec';
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, width / 2, height / 2, width - 64);
}
