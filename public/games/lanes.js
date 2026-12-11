const colors = ['#daff75', '#7deae0', '#ffc492', '#f0b1ef'];

const painters = {
  bullseye: (ctx, state, player, height, width, ink) => {
    const padding = 64;
    const span = width - padding * 2;
    const targetX = padding + state.target * span;
    const aimX = padding + state.aim[player] * span;
    const targetY = height * 0.37;
    const aimY = height * 0.82;
    ctx.fillStyle = '#745344';
    ctx.fillRect(padding, targetY - 1, span, 2);
    ctx.fillStyle = '#ffba82';
    ctx.fillRect(targetX - span * .06, targetY - 13, span * .12, 26);
    ctx.fillStyle = '#882e34';
    ctx.fillRect(targetX - span * .024, targetY - 13, span * .048, 26);
    ctx.strokeStyle = '#ffe5b9';
    ctx.strokeRect(targetX - span * .06, targetY - 13, span * .12, 26);
    ctx.fillStyle = ink;
    ctx.fillRect(aimX - 8, aimY - 2, 16, 4);
    ctx.fillRect(aimX - 2, aimY - 8, 4, 16);
    const shot = state.shots[player];
    if (shot) {
      const shotX = padding + shot[0] * span;
      ctx.fillStyle = shot[1] ? ink : '#ff9393';
      ctx.fillRect(shotX - 1, targetY + 14, 2, aimY - targetY - 22);
      ctx.textAlign = 'right';
      ctx.fillText(shot[1] ? `+${shot[1]}` : '×', width - 20, 25);
    }
  },
  'meteor-hop': (ctx, state, player, height, width, ink) => {
    const ground = height * 0.83;
    const runnerX = 120;
    ctx.fillStyle = '#67434b';
    ctx.fillRect(10, ground + 2, width - 20, 2);
    ctx.fillStyle = ink;
    ctx.fillRect(runnerX - 10, ground - 19 - state.height[player] * ground, 20, 19);
    for (const rock of [state.rock, state.previousRock]) {
      if (rock == null || rock < -0.17 || rock > 1) continue;
      const x = runnerX + rock * (width - runnerX - 36);
      ctx.fillStyle = rock < 0 && state.hits[player] ? '#ff6b77' : '#fd9c82';
      ctx.fillRect(x - 10, ground - 17, 22, 17);
      ctx.fillRect(x - 5, ground - 23, 12, 6);
    }
  },
  'beat-circuit': (ctx, state, player, height, width, ink) => {
    const center = width / 2;
    const middle = height * 0.56;
    const span = width * 0.66;
    ctx.fillStyle = '#394168';
    ctx.fillRect(center - span / 2, middle - 2, span, 4);
    ctx.fillStyle = '#515b97';
    ctx.fillRect(center - span * .22, middle - 19, span * .44, 38);
    ctx.fillStyle = '#838dd0';
    ctx.fillRect(center - span * .10, middle - 19, span * .20, 38);
    ctx.fillStyle = '#dce0ff';
    ctx.fillRect(center - 1, middle - 23, 2, 46);
    ctx.fillStyle = state.results[player] < 0 ? '#ff8a9d' : ink;
    ctx.fillRect(center + state.offset * span - 6, middle - 12, 12, 24);
    ctx.textAlign = 'right';
    ctx.fillText(state.results[player] > 0 ? `+${state.results[player]}` : `${state.beat}/${state.beats}`, width - 20, 25);
  },
  'stack-shift': (ctx, state, player, height, width, ink) => {
    const span = width * .78;
    const start = (width - span) / 2;
    const floor = height - 8;
    const layer = (height - 29) / 9;
    const stack = state.stacks[player];
    ctx.fillStyle = ink;
    for (const [index, [left, right]] of stack.entries()) {
      ctx.fillRect(start + left * span, floor - (index + 1) * layer, (right - left) * span, layer - 2);
    }
    const [left, right] = state.blocks[player];
    ctx.strokeStyle = '#eeeaff';
    ctx.strokeRect(start + left * span, floor - (stack.length + 1) * layer, (right - left) * span, layer - 2);
  },
};

const backgrounds = { bullseye: '#362923', 'meteor-hop': '#291c26', 'beat-circuit': '#202541', 'stack-shift': '#272139' };

export function drawLanes(game, canvas, state) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const lane = height / state.score.length;
  ctx.fillStyle = backgrounds[game];
  ctx.fillRect(0, 0, width, height);
  for (const [player, ink] of colors.slice(0, state.score.length).entries()) {
    ctx.save();
    ctx.translate(0, player * lane);
    ctx.strokeStyle = '#74718b';
    ctx.strokeRect(0.5, 0.5, width - 1, lane - 1);
    ctx.fillStyle = ink;
    ctx.font = 'bold 17px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`P${player + 1}`, 15, 25);
    painters[game](ctx, state, player, lane, width, ink);
    ctx.restore();
  }
}
