const languages = { en: 'English', 'zh-CN': '简体中文', id: 'Bahasa Indonesia' };
const strings = {
  strategy: ['Board strategy', '棋盘策略', 'Strategi papan'],
  chess: ['Chess', '国际象棋', 'Catur'],
  chessRules: ['Move your pieces and checkmate the other king.', '移动棋子，将死对方的王。', 'Gerakkan bidak dan skakmat raja lawan.'],
  checkers: ['Checkers', '跳棋', 'Dam'],
  checkersRules: ['Jump to capture. Take all the other pieces or leave your opponent with no move.', '跳过并吃掉对方棋子。吃光对方棋子或使对方无棋可走。', 'Lompat untuk menangkap. Ambil semua keping lawan atau cegah lawan bergerak.'],
  reversi: ['Reversi', '黑白棋', 'Reversi'],
  reversiRules: ['Trap opposing discs between yours to flip them. Finish with the most discs.', '用己方棋子夹住并翻转对方棋子。结束时棋子最多者获胜。', 'Apit keping lawan untuk membaliknya. Akhiri permainan dengan keping terbanyak.'],
  fourInARow: ['Four in a Row', '四子连线', 'Empat Sejajar'],
  fourInARowRules: ['Tap any square in a column to drop a disc. Connect four across, down, or diagonally.', '点击一列中的任意格子落子。横、竖或斜向连成四子即可获胜。', 'Ketuk petak di kolom untuk menjatuhkan keping. Hubungkan empat secara mendatar, tegak, atau diagonal.'],
  board: ['Game board', '棋盘', 'Papan permainan'],
  turn: ['{player} to move', '轮到{player}', 'Giliran {player}'],
  yourTurn: ['Your turn', '轮到你了', 'Giliranmu'],
  otherTurn: ['Opponent’s turn', '轮到对方', 'Giliran lawan'],
  check: ['Check', '将军', 'Skak'],
  promote: ['Promote pawn to', '选择升变棋子', 'Promosikan pion menjadi'],
  emptySquare: ['Empty', '空格', 'Kosong'],
  king: ['King', '王', 'Raja'],
  queen: ['Queen', '后', 'Ratu'],
  rook: ['Rook', '车', 'Benteng'],
  bishop: ['Bishop', '象', 'Gajah'],
  knight: ['Knight', '马', 'Kuda'],
  pawn: ['Pawn', '兵', 'Pion'],
  checker: ['Checker', '棋子', 'Keping dam'],
  disc: ['Disc', '棋子', 'Keping'],

  aiming: ['Target arcade', '瞄准街机', 'Arkade sasaran'],
  shoot: ['Shoot', '发射', 'Tembak'],
  bullseye: ['Bullseye', '靶心', 'Tepat Sasaran'],
  bullseyeRules: ['Aim left or right and shoot the moving target. The center is worth two. Reach ten first or lead when time runs out.', '左右移动准星并射击移动靶。命中靶心得两分。先拿到十分或在时间结束时领先即获胜。', 'Bidik ke kiri atau kanan lalu tembak sasaran bergerak. Titik tengah bernilai dua. Raih sepuluh lebih dulu atau unggul saat waktu habis.'],

  survival: ['Survival arena', '生存竞技场', 'Arena bertahan'],
  territory: ['Territory race', '领地争夺', 'Perebutan wilayah'],
  collect: ['Gem race', '宝石竞速', 'Balap permata'],
  maze: ['Maze race', '迷宫竞速', 'Balap labirin'],
  trailClash: ['Trail Clash', '轨迹对决', 'Duel Jejak'],
  trailClashRules: ['Steer around walls and trails. Be the last rider moving to win a round. First to three rounds wins.', '转向躲避墙壁和轨迹。最后仍在移动的玩家赢得本轮。先赢三轮即获胜。', 'Hindari tembok dan jejak. Jadilah pemain terakhir yang masih bergerak. Menangkan tiga ronde.'],
  tileTakeover: ['Tile Takeover', '地格争夺', 'Rebut Petak'],
  tileTakeoverRules: ['Cross tiles to claim them, including tiles owned by others. Control the most tiles when time runs out.', '经过地格即可占领，也能夺取其他玩家的地格。时间结束时占领最多者获胜。', 'Lewati petak untuk merebutnya, termasuk petak pemain lain. Kuasai petak terbanyak saat waktu habis.'],
  gemHunt: ['Gem Hunt', '宝石寻宝', 'Berburu Permata'],
  gemHuntRules: ['Race to each gem. Reach seven first or lead when time runs out.', '抢先到达宝石的位置。先收集七颗或在时间结束时领先即获胜。', 'Berlomba menuju setiap permata. Kumpulkan tujuh lebih dulu atau unggul saat waktu habis.'],
  mazeRelay: ['Maze Relay', '迷宫接力', 'Estafet Labirin'],
  mazeRelayRules: ['Follow your colored markers through five checkpoints in order. Finish first or reach the most before time runs out.', '跟随自己颜色的标记，按顺序通过五个检查点。率先完成或在时间结束时通过最多者获胜。', 'Ikuti penanda warnamu melalui lima pos berurutan. Selesaikan dulu atau capai pos terbanyak sebelum waktu habis.'],

  draw: ['Draw!', '平局！', 'Seri!'],
  secondsLeft: ['{n}s left', '剩余 {n} 秒', '{n} dtk tersisa'],
  runner: ['Obstacle runner', '障碍跑酷', 'Lari rintangan'],
  rhythm: ['Rhythm', '节奏', 'Ritme'],
  stacking: ['Block stacking', '方块叠叠乐', 'Susun balok'],
  jump: ['Jump', '跳跃', 'Lompat'],
  beat: ['Hit the beat', '打节拍', 'Ikuti ketukan'],
  drop: ['Drop block', '放下方块', 'Jatuhkan balok'],
  meteorHop: ['Meteor Hop', '陨石跳跃', 'Lompat Meteor'],
  meteorHopRules: ['Jump over each meteor. Clear eight first or lead after twelve meteors.', '跳过每颗陨石。先跳过八颗或在十二颗过后得分领先即获胜。', 'Lompati setiap meteor. Lewati delapan lebih dulu atau unggul setelah dua belas meteor.'],
  beatCircuit: ['Beat Circuit', '节拍回路', 'Sirkuit Irama'],
  beatCircuitRules: ['Tap when the marker crosses the center line. Score the most points over sixteen beats.', '指针经过中线时点击。十六拍后得分最高者获胜。', 'Ketuk saat penanda melintasi garis tengah. Raih poin terbanyak dalam enam belas ketukan.'],
  stackShift: ['Stack Shift', '方块叠塔', 'Menara Geser'],
  stackShiftRules: ['Drop blocks over the stack. A miss resets your tower. Stack seven first or have the best height when time runs out.', '在塔顶放下方块。落空会重置塔。先叠七层或在时间结束时创下最高纪录即获胜。', 'Jatuhkan balok di atas tumpukan. Jika meleset, menara diulang. Susun tujuh balok lebih dulu atau raih rekor tertinggi saat waktu habis.'],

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
picker.innerHTML = '<summary class="button button-small button-outline"><span id="locale"></span><span class="chevron" aria-hidden="true"></span></summary><div class="language-options"></div>';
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
