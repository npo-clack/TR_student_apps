const hitSound = new Audio("sounds/hit.mp3");
const startSound = new Audio("sounds/start.mp3");
const endSound = new Audio("sounds/end.mp3");

let hitCount = 0;    // 命中数
let shotCount = 0;   // 射撃数
const accuracyDisplay = document.getElementById("accuracy");

// 感度設定
let crosshairSpeed = Number(
  localStorage.getItem("crosshairSpeed") ?? 5
);

// 感度表示
const speedDisplay = document.getElementById("speedDisplay");
if (speedDisplay) {
  speedDisplay.textContent = crosshairSpeed;
}

// クロスヘア
const crosshair = document.getElementById("crosshair");

// クロスヘアの現在位置
let crosshairX = window.innerWidth / 2;
let crosshairY = window.innerHeight / 2;

// 感度の基準値
const baseSensitivity = 5;

// 初期位置
if (crosshair) {
  crosshair.style.left = crosshairX + "px";
  crosshair.style.top = crosshairY + "px";
}

// マウス移動に感度を反映
document.addEventListener("mousemove", (event) => {
  if (!crosshair) return;

  const speed = crosshairSpeed / baseSensitivity;

  crosshairX += event.movementX * speed;
  crosshairY += event.movementY * speed;

  crosshairX = Math.max(10, Math.min(window.innerWidth - 10, crosshairX));
  crosshairY = Math.max(10, Math.min(window.innerHeight - 10, crosshairY));

  crosshair.style.left = crosshairX + "px";
  crosshair.style.top = crosshairY + "px";
});


// タイマー・ゲームの要素
let seconds = 60;
let timerId = null;
let gameStarted = false;
let score = 0;

const timer = document.getElementById("timer");
const startButton = document.getElementById("startButton");
const game = document.getElementById("game");
const target = document.getElementById("target");
const scoreDisplay = document.getElementById("score");

// タイマー表示
function updateTimer() {
  if (!timer) return;

  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;

  timer.textContent =
    String(minutes).padStart(2, "0") + ":" +
    String(secs).padStart(2, "0");
}

// 的をランダムな位置に表示
function showTarget() {
  if (!game || !target || !gameStarted) return;

  const maxX = game.clientWidth - target.offsetWidth;
  const maxY = game.clientHeight - target.offsetHeight;

  const x = Math.random() * Math.max(0, maxX);
  const y = Math.random() * Math.max(0, maxY);

  target.style.left = x + "px";
  target.style.top = y + "px";
  target.style.display = "block";
}

// ゲーム終了
function endGame() {
  gameStarted = false;
  endSound.currentTime = 0;
  endSound.play();

  clearInterval(timerId);
  timerId = null;


  if (target) {
    target.style.display = "none";
  }
 // 命中率を計算して表示
  const accuracy = calculateAccuracy();

  if (accuracyDisplay) {
    accuracyDisplay.textContent = "命中率：" + accuracy + "%";
  }

  if (startButton) {
    startButton.disabled = true;
    startButton.textContent = "終了";
  }
  // ゲーム終了後に結果画面を表示
document.getElementById("resultScreen").style.display = "block";

// 結果を反映
document.getElementById("finalScore").textContent =
  "SCORE：" + score;

document.getElementById("finalAccuracy").textContent =
  "ACCURACY：" + calculateAccuracy() + "%";

document.getElementById("finalHits").textContent =
  "HITS：" + hitCount;

document.getElementById("finalShots").textContent =
  "SHOTS：" + shotCount;

// ゲーム画面全体を非表示
document.querySelector(".game-layout").style.display = "none";

// リザルト画面を表示
document.getElementById("resultScreen").style.display = "block";
}

// スタートボタン
function startGame() {
  if (gameStarted) return;
  startSound.currentTime = 0;
  startSound.play();

  hitCount = 0;
  shotCount = 0;

  gameStarted = true;
  seconds = 60;
  score = 0;

  if (startButton) {
    startButton.disabled = true;
  }

  if (scoreDisplay) {
    scoreDisplay.textContent = "スコア：0";
  }

  updateTimer();
  showTarget();

  timerId = setInterval(() => {
    seconds--;
    updateTimer();

    if (seconds <= 0) {
      endGame();
      

    }
  }, 1000);
}

if (startButton) {
  startButton.addEventListener("click", startGame);
  

}

// 的をクリックしたとき
if (target) {
  target.addEventListener("click", () => {
    if (!gameStarted) return;
     // 命中音
  hitSound.currentTime = 0;
  hitSound.play();

    score++;
    hitCount++;
    shotCount++;

    if (accuracyDisplay) {
  accuracyDisplay.textContent =
    "命中率：" + calculateAccuracy() + "%";
}


    if (scoreDisplay) {
      scoreDisplay.textContent = "スコア：" + score;
    }

    target.style.display = "none";

    setTimeout(() => {
      if (gameStarted) {
        showTarget();
      }
    }, 200);
  });
}

game.addEventListener("click", function(event) {

  if (!gameStarted) return;

  // 的以外をクリックした場合
  if (event.target !== target) {

    shotCount++;

    // 命中率をリアルタイム更新
    if (accuracyDisplay) {
      accuracyDisplay.textContent =
        "命中率：" + calculateAccuracy() + "%";
    }

  }

});

function calculateAccuracy() {

  if (shotCount === 0) {
    return 0;
  }

  return Math.round((hitCount / shotCount) * 100);

}

updateTimer();
