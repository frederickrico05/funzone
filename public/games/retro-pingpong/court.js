const response = await fetch('/games/retro-pingpong/court.json');
const { width: WIDTH, height: HEIGHT, paddle: PADDLE, ballSize: BALL_SIZE } = await response.json();

const colors = ['#daff75', '#7deae0'];

export function drawCourt(canvas, { paddles, score, ball }) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#111813';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.strokeStyle = '#28372a';
  ctx.strokeRect(15.5, 15.5, WIDTH - 31, HEIGHT - 31);
  ctx.beginPath();
  ctx.arc(WIDTH / 2, HEIGHT / 2, 65, 0, 2 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = '#344638';
  for (let y = 17; y < HEIGHT - 17; y += 14) ctx.fillRect(WIDTH / 2 - 1, y, 2, 6);

  ctx.font = 'bold 64px monospace';
  ctx.textAlign = 'center';
  for (const player of [0, 1]) {
    ctx.fillStyle = colors[player];
    ctx.fillText(score[player], (player === 0 ? 0.37 : 0.63) * WIDTH, 100);
    ctx.fillRect(PADDLE.x[player], paddles[player] - PADDLE.height / 2, PADDLE.width, PADDLE.height);
    ctx.fillStyle = '#101613';
    ctx.fillRect(PADDLE.x[player] + 3, paddles[player] - 28, PADDLE.width - 6, 3);
  }

  ctx.fillStyle = '#f5f9e9';
  ctx.fillRect(ball[0] - BALL_SIZE / 2, ball[1] - BALL_SIZE / 2, BALL_SIZE, BALL_SIZE);
}
