import { t } from './language.js';
import { drawCourt } from './games/retro-pingpong/court.js';

drawCourt(document.querySelector('#preview'), { paddles: [303, 139], score: [3, 2], ball: [510, 171] });

const list = document.querySelector('#game-list');
const games = await (await fetch('/catalog.json')).json();
for (const game of games) {
  const card = document.createElement('article');
  card.className = 'game-card';
  card.innerHTML = `
    <div class="cover cover-${game.id}" aria-hidden="true"></div>
    <div class="game-card-body">
      <div><h3></h3><p class="game-mode"></p></div>
      <a class="button button-small button-primary" href="/games/${game.id}/"><span class="play-text"></span> <span aria-hidden="true">↗</span></a>
    </div>
    <p class="game-rules"></p>`;
  const update = () => {
    const [min, max] = game.players;
    const title = t(game.title);
    card.querySelector('h3').textContent = title;
    card.querySelector('.game-mode').textContent = `${t('players', { n: min === max ? min : `${min}–${max}` })} · ${t(game.mode)}`;
    card.querySelector('.game-rules').textContent = t(game.rules);
    card.querySelector('.play-text').textContent = t('play');
    card.querySelector('.button').setAttribute('aria-label', t('playGame', { game: title }));
  };
  window.addEventListener('funzone-language', update);
  update();
  list.append(card);
}

function countGames() {
  document.querySelector('.cabinet').setAttribute('aria-label', t('playGame', { game: t('pong') }));
  document.querySelector('#game-count').textContent = t('gameCount', { n: games.length });
}
window.addEventListener('funzone-language', countGames);
countGames();
