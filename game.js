const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const player1ScoreEl = document.getElementById('player1Score');
const player2ScoreEl = document.getElementById('player2Score');

let gameRunning = false;
let animationId;

const paddleWidth = 10;
const paddleHeight = 80;
const ballSize = 10;

const player1 = {
    x: 20,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    speed: 5,
    score: 0
};

const player2 = {
    x: canvas.width - 20 - paddleWidth,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    speed: 5,
    score: 0
};

const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: ballSize,
    dx: 4,
    dy: 4,
    speed: 4
};

const keys = {
    w: false,
    s: false,
    ArrowUp: false,
    ArrowDown: false
};

document.addEventListener('keydown', (e) => {
    if (e.key in keys) {
        keys[e.key] = true;
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key in keys) {
        keys[e.key] = false;
        e.preventDefault();
    }
});

startBtn.addEventListener('click', () => {
    if (!gameRunning) {
        gameRunning = true;
        startBtn.textContent = 'Pause';
        gameLoop();
    } else {
        gameRunning = false;
        startBtn.textContent = 'Resume';
        cancelAnimationFrame(animationId);
    }
});

resetBtn.addEventListener('click', () => {
    resetGame();
});

function drawRect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

function drawCircle(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
}

function drawNet() {
    for (let i = 0; i < canvas.height; i += 20) {
        drawRect(canvas.width / 2 - 2, i, 4, 10, 'rgba(255, 255, 255, 0.3)');
    }
}

function drawPaddles() {
    drawRect(player1.x, player1.y, player1.width, player1.height, '#00ff41');
    drawRect(player2.x, player2.y, player2.width, player2.height, '#ff0080');
}

function drawBall() {
    drawCircle(ball.x, ball.y, ball.size, '#ffffff');
}

function updatePaddles() {
    if (keys.w && player1.y > 0) {
        player1.y -= player1.speed;
    }
    if (keys.s && player1.y < canvas.height - player1.height) {
        player1.y += player1.speed;
    }
    if (keys.ArrowUp && player2.y > 0) {
        player2.y -= player2.speed;
    }
    if (keys.ArrowDown && player2.y < canvas.height - player2.height) {
        player2.y += player2.speed;
    }
}

function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    if (ball.y - ball.size < 0 || ball.y + ball.size > canvas.height) {
        ball.dy *= -1;
    }

    let paddle = ball.dx < 0 ? player1 : player2;

    if (
        ball.x - ball.size < paddle.x + paddle.width &&
        ball.x + ball.size > paddle.x &&
        ball.y > paddle.y &&
        ball.y < paddle.y + paddle.height
    ) {
        ball.dx *= -1;

        let collidePoint = ball.y - (paddle.y + paddle.height / 2);
        collidePoint = collidePoint / (paddle.height / 2);

        let angleRad = (Math.PI / 4) * collidePoint;
        let direction = ball.dx > 0 ? 1 : -1;

        ball.dx = direction * ball.speed * Math.cos(angleRad);
        ball.dy = ball.speed * Math.sin(angleRad);

        ball.speed += 0.1;
    }

    if (ball.x - ball.size < 0) {
        player2.score++;
        updateScore();
        resetBall();
    } else if (ball.x + ball.size > canvas.width) {
        player1.score++;
        updateScore();
        resetBall();
    }
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speed = 4;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.dy = (Math.random() * 2 - 1) * ball.speed;
}

function updateScore() {
    player1ScoreEl.textContent = player1.score;
    player2ScoreEl.textContent = player2.score;
}

function resetGame() {
    gameRunning = false;
    cancelAnimationFrame(animationId);

    player1.score = 0;
    player2.score = 0;
    updateScore();

    player1.y = canvas.height / 2 - paddleHeight / 2;
    player2.y = canvas.height / 2 - paddleHeight / 2;

    resetBall();

    startBtn.textContent = 'Start Game';

    draw();
}

function draw() {
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawNet();
    drawPaddles();
    drawBall();
}

function gameLoop() {
    if (!gameRunning) return;

    updatePaddles();
    updateBall();
    draw();

    animationId = requestAnimationFrame(gameLoop);
}

draw();
