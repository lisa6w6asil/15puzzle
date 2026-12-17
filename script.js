// ---------------------------------------------------------------
// 盤面の考え方は Java版と同じです。
// order[位置] = その位置に置いてあるタイル（0〜14が数字の1〜15、15が空白）
// Java版の buttonOrder（ArrayList<Integer>）にあたります。
// ---------------------------------------------------------------
const EMPTY = 15;
let order = [];
let moves = 0;
let locked = false;

const board = document.getElementById('board');
const tiles = []; // タイルの<button>。tiles[タイル番号] で取り出す

// 盤面の<button>を15個作る（Java版はXMLに16個並べていた部分）
function buildTiles(container, list, small) {
  for (let n = 0; n < 15; n++) {
    const el = document.createElement(small ? 'span' : 'button');
    el.className = 'tile';
    el.textContent = n + 1;
    if (!small) {
      el.type = 'button';
      el.addEventListener('click', () => moveTile(order.indexOf(n)));
    }
    container.appendChild(el);
    list.push(el);
  }
}

// 位置(0〜15)を、盤面の上での見た目の場所に変換する
function place(el, index) {
  const row = Math.floor(index / 4);
  const col = index % 4;
  el.style.transform = `translate(calc(${col} * (100% + var(--gap))), calc(${row} * (100% + var(--gap))))`;
}

// Java版の updateGrid()：今の order に合わせて見た目を更新
function updateGrid() {
  order.forEach((n, index) => {
    if (n === EMPTY) return;
    const el = tiles[n];
    place(el, index);
    el.classList.toggle('in-place', n === index);
    el.setAttribute('aria-label', `${n + 1}（${Math.floor(index / 4) + 1}行目 ${index % 4 + 1}列目）`);
  });
  document.getElementById('moveCount').textContent = moves;
}

// Java版の findEmptyTile()
function findEmptyTile() {
  return order.indexOf(EMPTY);
}

// Java版の isAdjacent()：上下左右に隣り合っているか
function isAdjacent(a, b) {
  const r1 = Math.floor(a / 4), c1 = a % 4;
  const r2 = Math.floor(b / 4), c2 = b % 4;
  return (Math.abs(r1 - r2) === 1 && c1 === c2) || (Math.abs(c1 - c2) === 1 && r1 === r2);
}

// Java版の moveTile()
function moveTile(index) {
  if (locked) return;
  const empty = findEmptyTile();
  if (!isAdjacent(index, empty)) return;
  [order[index], order[empty]] = [order[empty], order[index]]; // Collections.swap と同じ
  moves++;
  updateGrid();
  if (checkGoal()) showGameOverDialog();
}

// Java版の checkGoal()：0〜15が順番どおりならクリア
function checkGoal() {
  return order.every((n, index) => n === index);
}

// Java版の shuffleTiles()
// ※Java版は Collections.shuffle で完全にランダムに並べていましたが、
//   15パズルは「絶対に解けない並び」が半分あります。
//   そこで、完成形から「本当に動かせる手」をランダムにくり返して混ぜています。
//   こうすると、どんな並びになっても必ず解けます。
// ※混ぜる回数は毎回 150〜250 のどれかにしています。
//   回数を200に固定すると（偶数なので）、空白が盤面の半分のマスにしか
//   出てこなくなるためです。回数が奇数の回もあれば、16マスどこにでも出ます。
function shuffleTiles() {
  order = [...Array(16).keys()];
  let empty = EMPTY;
  let previous = -1;
  const steps = 150 + Math.floor(Math.random() * 101); // 150〜250回のどれか
  for (let i = 0; i < steps; i++) {
    const neighbors = [];
    for (let p = 0; p < 16; p++) {
      if (p !== previous && isAdjacent(p, empty)) neighbors.push(p);
    }
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [order[pick], order[empty]] = [order[empty], order[pick]];
    previous = empty;
    empty = pick;
  }
  if (checkGoal()) return shuffleTiles(); // 偶然そろってしまったらやり直し
  moves = 0;
  locked = false;
  tiles.forEach(t => t.classList.remove('locked'));
  updateGrid();
}

// Java版の showGameOverDialog()
function showGameOverDialog() {
  locked = true;
  tiles.forEach(t => t.classList.add('locked'));
  document.getElementById('clearMessage').textContent = `${moves}回でそろいました。おめでとうございます！`;
  setTimeout(() => {
    document.getElementById('clearDialog').hidden = false;
    document.getElementById('againButton').focus();
  }, 350);
}

// キーボードでも遊べるように：矢印キーで空白の隣のタイルを動かす
document.addEventListener('keydown', (e) => {
  if (document.getElementById('gameScreen').hidden || locked) return;
  const empty = findEmptyTile();
  const r = Math.floor(empty / 4), c = empty % 4;
  const from = { ArrowUp: r < 3 ? empty + 4 : -1, ArrowDown: r > 0 ? empty - 4 : -1,
                 ArrowLeft: c < 3 ? empty + 1 : -1, ArrowRight: c > 0 ? empty - 1 : -1 }[e.key];
  if (from === undefined) return;
  e.preventDefault();
  if (from >= 0) moveTile(from);
});

// 画面の切り替え（Java版の Intent での画面遷移にあたる部分）
function showScreen(name) {
  document.getElementById('startScreen').hidden = name !== 'start';
  document.getElementById('gameScreen').hidden = name !== 'game';
  document.getElementById('clearDialog').hidden = true;
}

document.getElementById('startButton').addEventListener('click', () => {
  showScreen('game');
  shuffleTiles();
});
document.getElementById('reshuffleButton').addEventListener('click', shuffleTiles);
document.getElementById('againButton').addEventListener('click', () => {
  document.getElementById('clearDialog').hidden = true;
  shuffleTiles();
});
document.getElementById('homeButton').addEventListener('click', () => showScreen('start'));

// 初期化
buildTiles(board, tiles, false);
const previewTiles = [];
buildTiles(document.getElementById('preview'), previewTiles, true);
previewTiles.forEach((el, n) => { place(el, n); el.classList.add('in-place'); });
