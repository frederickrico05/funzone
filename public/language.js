const languages = { en: 'English', 'zh-CN': '简体中文', id: 'Bahasa Indonesia' };
const strings = {
  nav: ['Main navigation', '主导航', 'Navigasi utama'],
  sharedScreen: ['Shared game screen', '共享游戏屏幕', 'Layar game bersama'],
  language: ['Language', '语言', 'Bahasa'],
  games: ['Games', '游戏', 'Game'],
  joinPhone: ['Join on phone', '用手机加入', 'Gabung lewat ponsel'],
  tagline: ['The local multiplayer arcade', '本地多人街机', 'Arkade multipemain lokal'],
  hero1: ['One screen.', '同屏竞技。', 'Satu layar.'],
  hero2: ['Game on.', '开玩！', 'Ayo main!'],
  intro: ['Play retro arcade games together. Put the game on the big screen and use your phones as controllers.', '一起玩经典街机游戏。大屏显示游戏，手机用作控制器。', 'Main game arkade retro bersama. Tampilkan game di layar besar dan gunakan ponsel sebagai kontroler.'],
  browse: ['Browse games', '浏览游戏', 'Lihat game'],
  library: ['Game library', '游戏库', 'Koleksi game'],
  gameCount: ['{n} available', '{n} 款可玩', '{n} tersedia'],
  how: ['How to play', '玩法指南', 'Cara bermain'],
  choose: ['Pick a game', '选择游戏', 'Pilih game'],
  chooseDetail: ['Open it on the screen everyone can see.', '在大家都能看到的屏幕上打开游戏。', 'Buka di layar yang bisa dilihat semua pemain.'],
  pair: ['Pair your phones', '连接手机', 'Hubungkan ponsel'],
  pairDetail: ['Join the same Wi-Fi, open the address on screen and enter your player code.', '连接同一 Wi-Fi，打开屏幕上的地址并输入玩家代码。', 'Sambungkan ke Wi-Fi yang sama, buka alamat di layar, lalu masukkan kode pemain.'],
  startMatch: ['Start match', '开始比赛', 'Mulai pertandingan'],
  startDetail: ['Use your phone to control your player.', '用手机控制你的角色。', 'Gunakan ponsel untuk mengendalikan pemainmu.'],
  pong: ['Retro Ping Pong', '复古乒乓球', 'Ping Pong Retro'],
  galaxy: ['Galaxy', '银河', 'Galaksi'],
  signal: ['Signal Sprint', '信号冲刺', 'Sprint Sinyal'],
  versus: ['Head-to-head', '双人对战', 'Duel'],
  space: ['Space arcade', '太空街机', 'Arkade luar angkasa'],
  reaction: ['Reaction duel', '反应对决', 'Duel refleks'],
  pongRules: ['Move your paddle and return the ball. First to seven wins.', '移动球拍并回击来球，先得七分获胜。', 'Gerakkan pemukul dan kembalikan bola. Raih tujuh poin untuk menang.'],
  galaxyRules: ['Catch stars and dodge rocks. First to eight points wins.', '收集星星并躲避陨石，先得八分获胜。', 'Tangkap bintang dan hindari batu. Raih delapan poin untuk menang.'],
  signalRules: ['Tap as soon as you see GO. Tapping early locks you out for that round. First to five wins.', '看到“行动！”就点击。抢按会失去本轮资格。先得五分获胜。', 'Ketuk saat muncul AYO! Jika terlalu cepat, kamu gugur di ronde itu. Raih lima poin untuk menang.'],
  gameFiles: ['Game files', '游戏文件', 'File game'],
  play: ['Play', '开始', 'Main'],
  playGame: ['Play {game}', '开始{game}', 'Main {game}'],
  players: ['{n} players', '{n} 名玩家', '{n} pemain'],
  player: ['Player {n}', '玩家 {n}', 'Pemain {n}'],
  playerCount: ['Number of players', '玩家人数', 'Jumlah pemain'],
  openRoom: ['Open room', '创建房间', 'Buka ruang'],
  opening: ['Opening the room…', '正在创建房间…', 'Membuka ruang…'],
  back: ['Back to arcade', '返回街机大厅', 'Kembali ke arkade'],
  pairing: ['Join the same Wi-Fi as this screen. Open this address in each phone’s browser and enter that player’s code.', '连接与此屏幕相同的 Wi-Fi。在各自手机的浏览器中打开此地址，并输入对应的玩家代码。', 'Sambungkan ke Wi-Fi yang sama dengan layar ini. Buka alamat ini di browser setiap ponsel dan masukkan kode pemainnya.'],
  waiting: ['Waiting', '等待连接', 'Menunggu'],
  waitHost: ['Connected. Waiting for the host to start.', '已连接，等待主持人开始。', 'Terhubung. Menunggu host memulai.'],
  matchFinished: ['Match finished', '比赛结束', 'Pertandingan selesai'],
  connected: ['Connected', '已连接', 'Terhubung'],
  waitControllers: ['Waiting for controllers', '等待控制器连接', 'Menunggu kontroler'],
  allReady: ['All players are connected', '所有玩家已连接', 'Semua pemain terhubung'],
  ready: ['Ready…', '准备…', 'Siap…'],
  pause: ['Pause match', '暂停比赛', 'Jeda pertandingan'],
  paused: ['Match paused', '比赛已暂停', 'Pertandingan dijeda'],
  pausedWaiting: ['Match paused. Waiting for a controller.', '比赛已暂停。等待控制器连接。', 'Pertandingan dijeda. Menunggu kontroler.'],
  resume: ['Resume match', '继续比赛', 'Lanjutkan pertandingan'],
  rematch: ['Play again', '再玩一次', 'Main lagi'],
  win: ['{player} wins!', '{player}获胜！', '{player} menang!'],
  scoreLine: ['{player} has {n}.', '{player}得 {n} 分。', '{player} mendapat {n} poin.'],
  hostLost: ['Connection lost. Reload to open a new room.', '连接已断开。重新加载以创建新房间。', 'Koneksi terputus. Muat ulang untuk membuka ruang baru.'],
  unavailable: ['This game is unavailable.', '此游戏不可用。', 'Game ini tidak tersedia.'],
  arcadeFull: ['The arcade is full. Try again shortly.', '大厅已满，请稍后重试。', 'Arkade penuh. Coba lagi nanti.'],
  badPlayerCount: ['Choose a supported player count.', '请选择支持的玩家人数。', 'Pilih jumlah pemain yang didukung.'],
  phone: ['Phone controller', '手机控制器', 'Kontroler ponsel'],
  join: ['Join a game', '加入游戏', 'Gabung ke game'],
  enter: ['Enter your six-digit player code from the shared screen.', '输入共享屏幕上显示的六位玩家代码。', 'Masukkan kode pemain enam digit dari layar bersama.'],
  playerCode: ['Player code', '玩家代码', 'Kode pemain'],
  connect: ['Connect controller', '连接控制器', 'Hubungkan kontroler'],
  connecting: ['Connecting…', '正在连接…', 'Menghubungkan…'],
  connectingAgain: ['Connection lost. Reconnecting…', '连接已断开。正在重连…', 'Koneksi terputus. Menghubungkan kembali…'],
  codeMissing: ['Code not found. Check the six digits on the shared screen.', '未找到该代码，请核对共享屏幕上的六位数字。', 'Kode tidak ditemukan. Periksa enam digit di layar bersama.'],
  occupied: ['That player already has a controller.', '该玩家已有控制器。', 'Pemain itu sudah memiliki kontroler.'],
  roomClosed: ['The host closed the room. Enter a new code to play again.', '主持人已关闭房间。输入新代码即可再玩。', 'Host menutup ruang. Masukkan kode baru untuk main lagi.'],
  connectionFailed: ['Could not connect. Check your Wi-Fi and try again.', '连接失败。请检查 Wi-Fi 后重试。', 'Gagal terhubung. Periksa Wi-Fi lalu coba lagi.'],
  disconnected: ['Controller disconnected.', '控制器已断开。', 'Kontroler terputus.'],
  leave: ['Leave game', '退出游戏', 'Keluar dari game'],
  holdHelp: ['Hold a button to move.', '按住按钮移动。', 'Tahan tombol untuk bergerak.'],
  tapHelp: ['Watch the shared screen. Tap when you see GO.', '注意共享屏幕，看到“行动！”时点击。', 'Lihat layar bersama. Ketuk saat muncul AYO!'],
  up: ['Up', '上', 'Atas'],
  down: ['Down', '下', 'Bawah'],
  left: ['Left', '左', 'Kiri'],
  right: ['Right', '右', 'Kanan'],
  tap: ['Tap', '点击', 'Ketuk'],
  hold: ['WAIT', '等待', 'TUNGGU'],
  go: ['GO!', '行动！', 'AYO!'],
  roundEnd: ['Next round soon', '即将开始下一轮', 'Ronde berikutnya segera'],
  scored: ['{player} scores', '{player}得分', '{player} mendapat poin'],
  locked: ['Too early. Wait for the next round.', '抢按了，请等待下一轮。', 'Terlalu cepat. Tunggu ronde berikutnya.'],
};

let locale = 'en';
try {
  const saved = localStorage.getItem('funzone-language');
  if (Object.hasOwn(languages, saved)) locale = saved;
} catch {
  // A controller can still switch language when browser storage is blocked.
}

export function t(key, values = {}) {
  const index = Object.keys(languages).indexOf(locale);
  return (strings[key]?.[index] ?? key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
}

function updateLanguage() {
  document.documentElement.lang = locale;
  for (const element of document.querySelectorAll('[data-t]')) element.textContent = t(element.dataset.t);
  for (const element of document.querySelectorAll('[data-label]')) element.setAttribute('aria-label', t(element.dataset.label));
  window.dispatchEvent(new Event('funzone-language'));
}

const picker = document.createElement('details');
picker.className = 'language-picker';
picker.innerHTML = '<summary class="button button-small button-outline"><span id="locale"></span><span class="chevron" aria-hidden="true">⌄</span></summary><div class="language-options"></div>';
document.querySelector('.nav-links').append(picker);
for (const [code, name] of Object.entries(languages)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.lang = code;
  button.textContent = name;
  button.addEventListener('click', () => {
    locale = code;
    try { localStorage.setItem('funzone-language', code); } catch {}
    updateLanguage();
    picker.open = false;
    picker.querySelector('summary').focus();
  });
  picker.querySelector('.language-options').append(button);
}

function updatePicker() {
  picker.querySelector('#locale').textContent = languages[locale];
  picker.querySelector('summary').setAttribute('aria-label', `${t('language')} · ${languages[locale]}`);
  for (const button of picker.querySelectorAll('button')) button.setAttribute('aria-pressed', button.lang === locale);
}

window.addEventListener('funzone-language', updatePicker);
document.addEventListener('pointerdown', (event) => {
  if (!picker.contains(event.target)) picker.open = false;
});
picker.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && picker.open) {
    picker.open = false;
    picker.querySelector('summary').focus();
  }
});
updateLanguage();
