const board = document.querySelector(".board");
const blockHeight = 50;
const blockWidth = 50;

const startButton = document.querySelector(".start-button");
const modal = document.querySelector(".modal");
const gameOverModal = document.querySelector(".game-over-modal");
const restartButton = document.querySelector(".restart-button");

const highScoreElement = document.querySelector("#high-score");
const scoreElement = document.querySelector("#score");
const finalScoreElement = document.querySelector("#final-score");
const timeElement = document.querySelector("#time");

let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;
let score = 0;
let secondsElapsed = 0;

highScoreElement.innerText = highScore;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);
const blocks = {};

let intervalId = null;
let timerIntervalId = null;
let direction = "left";
let nextDirection = "left";

let snake = [
  { x: 1, y: 3 },
  { x: 1, y: 4 },
  { x: 1, y: 5 },
];

let food = generateFood();

// Build grid
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${row},${col}`] = block;
  }
}

function generateFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * rows),
      y: Math.floor(Math.random() * cols),
    };
  } while (snake.some((seg) => seg.x === newFood.x && seg.y === newFood.y));
  return newFood;
}

function formatTime(totalSeconds) {
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const secs = String(totalSeconds % 60).padStart(2, "0");
  return `${mins}-${secs}`;
}

function render() {
  blocks[`${food.x},${food.y}`]?.classList.add("food");
  snake.forEach((segment) => {
    blocks[`${segment.x},${segment.y}`]?.classList.add("fill");
  });
}

function endGame() {
  clearInterval(intervalId);
  clearInterval(timerIntervalId);
  finalScoreElement.innerText = score;
  gameOverModal.style.display = "flex";
}

function startGame() {
  clearInterval(intervalId);
  clearInterval(timerIntervalId);

  // Start timer
  timerIntervalId = setInterval(() => {
    secondsElapsed++;
    timeElement.innerText = formatTime(secondsElapsed);
  }, 1000);

  // Start game loop
  intervalId = setInterval(() => {
    direction = nextDirection;
    let head = null;

    if (direction === "left") {
      head = { x: snake[0].x, y: snake[0].y - 1 };
    } else if (direction === "right") {
      head = { x: snake[0].x, y: snake[0].y + 1 };
    } else if (direction === "up") {
      head = { x: snake[0].x - 1, y: snake[0].y };
    } else if (direction === "down") {
      head = { x: snake[0].x + 1, y: snake[0].y };
    }

    // Wall collision
    const hitWall =
      head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols;

    // Self collision (ignore tail since it moves away unless food is eaten)
    const hitSelf = snake
      .slice(0, -1)
      .some((segment) => segment.x === head.x && segment.y === head.y);

    if (hitWall || hitSelf) {
      endGame();
      return;
    }

    // Clear previous snake segments
    snake.forEach((segment) => {
      blocks[`${segment.x},${segment.y}`]?.classList.remove("fill");
    });

    snake.unshift(head);

    // Food collision
    if (head.x === food.x && head.y === food.y) {
      blocks[`${food.x},${food.y}`]?.classList.remove("food");
      score += 10;
      scoreElement.innerText = score;

      if (score > highScore) {
        highScore = score;
        highScoreElement.innerText = highScore;
        localStorage.setItem("snakeHighScore", highScore);
      }

      food = generateFood();
    } else {
      snake.pop();
    }

    render();
  }, 300);
}

function restartGame() {
  // Clear old snake & food from board
  snake.forEach((segment) => {
    blocks[`${segment.x},${segment.y}`]?.classList.remove("fill");
  });
  blocks[`${food.x},${food.y}`]?.classList.remove("food");

  // Reset state
  score = 0;
  secondsElapsed = 0;
  direction = "left";
  nextDirection = "left";

  scoreElement.innerText = score;
  timeElement.innerText = "00-00";

  snake = [
    { x: 1, y: 3 },
    { x: 1, y: 4 },
    { x: 1, y: 5 },
  ];
  food = generateFood();

  gameOverModal.style.display = "none";
  render();
  startGame();
}

startButton.addEventListener("click", () => {
  modal.style.display = "none";
  render();
  startGame();
});

restartButton.addEventListener("click", restartGame);

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" && direction !== "right") {
    nextDirection = "left";
  } else if (e.key === "ArrowRight" && direction !== "left") {
    nextDirection = "right";
  } else if (e.key === "ArrowUp" && direction !== "down") {
    nextDirection = "up";
  } else if (e.key === "ArrowDown" && direction !== "up") {
    nextDirection = "down";
  }
});
