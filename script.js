// 游戏常量
const GRID_SIZE = 20; // 网格大小
const BASE_SPEED = 150; // 基础游戏速度（毫秒）

// 游戏变量
let canvas, ctx;
let snake = [];
let direction = 'right';
let nextDirection = 'right';
let food = {};
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameInterval;
let isPaused = false;
let isGameOver = false;
let currentSpeed = BASE_SPEED; // 当前游戏速度
let speedLevel = 3; // 默认速度级别（1-5）

// DOM 元素
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const restartBtn = document.getElementById('restart-btn');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const speedSlider = document.getElementById('speed-slider');
const speedValueText = document.getElementById('speed-value');

// 初始化游戏
function initGame() {
    canvas = document.getElementById('game-board');
    ctx = canvas.getContext('2d');
    
    // 设置画布大小为网格的整数倍
    const gridCount = canvas.width / GRID_SIZE;
    
    // 初始化蛇
    snake = [
        {x: 6 * GRID_SIZE, y: 10 * GRID_SIZE},
        {x: 5 * GRID_SIZE, y: 10 * GRID_SIZE},
        {x: 4 * GRID_SIZE, y: 10 * GRID_SIZE}
    ];
    
    direction = 'right';
    nextDirection = 'right';
    score = 0;
    scoreElement.textContent = score;
    highScoreElement.textContent = highScore;
    isPaused = false;
    isGameOver = false;
    
    // 生成第一个食物
    generateFood();
    
    // 绘制初始状态
    draw();
    
    // 设置按钮状态
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    restartBtn.disabled = true;
}

// 开始游戏
function startGame() {
    if (isGameOver) {
        initGame();
    }
    
    gameInterval = setInterval(gameLoop, currentSpeed);
    
    // 设置按钮状态
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    restartBtn.disabled = false;
}

// 暂停游戏
function pauseGame() {
    if (isPaused) {
        gameInterval = setInterval(gameLoop, currentSpeed);
        pauseBtn.textContent = '暂停';
        isPaused = false;
    } else {
        clearInterval(gameInterval);
        pauseBtn.textContent = '继续';
        isPaused = true;
    }
}

// 重新开始游戏
function restartGame() {
    clearInterval(gameInterval);
    initGame();
    startGame();
}

// 游戏主循环
function gameLoop() {
    moveSnake();
    checkCollision();
    draw();
}

// 移动蛇
function moveSnake() {
    // 更新方向
    direction = nextDirection;
    
    // 计算新的头部位置
    const head = {x: snake[0].x, y: snake[0].y};
    
    switch(direction) {
        case 'up':
            head.y -= GRID_SIZE;
            break;
        case 'down':
            head.y += GRID_SIZE;
            break;
        case 'left':
            head.x -= GRID_SIZE;
            break;
        case 'right':
            head.x += GRID_SIZE;
            break;
    }
    
    // 将新头部添加到蛇的前面
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        // 吃到食物，增加分数
        score++;
        scoreElement.textContent = score;
        
        // 更新最高分
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        // 生成新的食物
        generateFood();
    } else {
        // 没吃到食物，移除尾部
        snake.pop();
    }
}

// 检查碰撞
function checkCollision() {
    const head = snake[0];
    
    // 检查是否撞墙
    if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) {
        gameOver();
        return;
    }
    
    // 检查是否撞到自己（从第二个身体部分开始检查）
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }
}

// 游戏结束
function gameOver() {
    clearInterval(gameInterval);
    isGameOver = true;
    
    // 绘制游戏结束信息
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.font = '30px Arial';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 30);
    
    ctx.font = '20px Arial';
    ctx.fillText(`最终得分: ${score}`, canvas.width / 2, canvas.height / 2 + 10);
    
    // 设置按钮状态
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    restartBtn.disabled = false;
}

// 生成食物
function generateFood() {
    // 计算网格数量
    const gridCountX = canvas.width / GRID_SIZE;
    const gridCountY = canvas.height / GRID_SIZE;
    
    // 随机生成食物位置
    let newFood;
    let foodOnSnake;
    
    do {
        foodOnSnake = false;
        newFood = {
            x: Math.floor(Math.random() * gridCountX) * GRID_SIZE,
            y: Math.floor(Math.random() * gridCountY) * GRID_SIZE
        };
        
        // 检查食物是否在蛇身上
        for (let i = 0; i < snake.length; i++) {
            if (newFood.x === snake[i].x && newFood.y === snake[i].y) {
                foodOnSnake = true;
                break;
            }
        }
    } while (foodOnSnake);
    
    food = newFood;
}

// 绘制游戏
function draw() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制背景网格
    drawGrid();
    
    // 绘制蛇
    drawSnake();
    
    // 绘制食物
    drawFood();
}

// 绘制网格
function drawGrid() {
    ctx.strokeStyle = '#E0E0E0';
    ctx.lineWidth = 0.5;
    
    // 绘制垂直线
    for (let x = 0; x <= canvas.width; x += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    // 绘制水平线
    for (let y = 0; y <= canvas.height; y += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

// 绘制蛇
function drawSnake() {
    snake.forEach((segment, index) => {
        // 蛇头和身体使用不同颜色
        if (index === 0) {
            ctx.fillStyle = '#388E3C'; // 深绿色蛇头
        } else {
            ctx.fillStyle = '#4CAF50'; // 绿色蛇身
        }
        
        ctx.fillRect(segment.x, segment.y, GRID_SIZE, GRID_SIZE);
        
        // 添加边框
        ctx.strokeStyle = '#E8F5E9';
        ctx.lineWidth = 1;
        ctx.strokeRect(segment.x, segment.y, GRID_SIZE, GRID_SIZE);
        
        // 为蛇头添加眼睛
        if (index === 0) {
            drawSnakeEyes(segment);
        }
    });
}

// 绘制蛇眼睛
function drawSnakeEyes(head) {
    ctx.fillStyle = 'white';
    
    // 根据方向绘制眼睛
    switch(direction) {
        case 'up':
            ctx.fillRect(head.x + 4, head.y + 4, 4, 4);
            ctx.fillRect(head.x + GRID_SIZE - 8, head.y + 4, 4, 4);
            break;
        case 'down':
            ctx.fillRect(head.x + 4, head.y + GRID_SIZE - 8, 4, 4);
            ctx.fillRect(head.x + GRID_SIZE - 8, head.y + GRID_SIZE - 8, 4, 4);
            break;
        case 'left':
            ctx.fillRect(head.x + 4, head.y + 4, 4, 4);
            ctx.fillRect(head.x + 4, head.y + GRID_SIZE - 8, 4, 4);
            break;
        case 'right':
            ctx.fillRect(head.x + GRID_SIZE - 8, head.y + 4, 4, 4);
            ctx.fillRect(head.x + GRID_SIZE - 8, head.y + GRID_SIZE - 8, 4, 4);
            break;
    }
    
    // 添加黑色瞳孔
    ctx.fillStyle = 'black';
    switch(direction) {
        case 'up':
            ctx.fillRect(head.x + 5, head.y + 5, 2, 2);
            ctx.fillRect(head.x + GRID_SIZE - 7, head.y + 5, 2, 2);
            break;
        case 'down':
            ctx.fillRect(head.x + 5, head.y + GRID_SIZE - 7, 2, 2);
            ctx.fillRect(head.x + GRID_SIZE - 7, head.y + GRID_SIZE - 7, 2, 2);
            break;
        case 'left':
            ctx.fillRect(head.x + 5, head.y + 5, 2, 2);
            ctx.fillRect(head.x + 5, head.y + GRID_SIZE - 7, 2, 2);
            break;
        case 'right':
            ctx.fillRect(head.x + GRID_SIZE - 7, head.y + 5, 2, 2);
            ctx.fillRect(head.x + GRID_SIZE - 7, head.y + GRID_SIZE - 7, 2, 2);
            break;
    }
}

// 绘制食物
function drawFood() {
    ctx.fillStyle = '#F44336'; // 红色食物
    
    // 绘制圆形食物
    ctx.beginPath();
    ctx.arc(
        food.x + GRID_SIZE / 2,
        food.y + GRID_SIZE / 2,
        GRID_SIZE / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    // 添加高光效果
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(
        food.x + GRID_SIZE / 3,
        food.y + GRID_SIZE / 3,
        GRID_SIZE / 6,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

// 键盘控制
function handleKeyDown(e) {
    // 防止方向键滚动页面
    if ([37, 38, 39, 40, 65, 87, 68, 83].includes(e.keyCode)) {
        e.preventDefault();
    }
    
    // 只有在游戏运行时才处理按键
    if (isGameOver || isPaused) return;
    
    // 根据按键设置下一个方向
    switch(e.keyCode) {
        // 上: 箭头上 或 W
        case 38:
        case 87:
            if (direction !== 'down') nextDirection = 'up';
            break;
        // 下: 箭头下 或 S
        case 40:
        case 83:
            if (direction !== 'up') nextDirection = 'down';
            break;
        // 左: 箭头左 或 A
        case 37:
        case 65:
            if (direction !== 'right') nextDirection = 'left';
            break;
        // 右: 箭头右 或 D
        case 39:
        case 68:
            if (direction !== 'left') nextDirection = 'right';
            break;
    }
}

// 更新速度显示文本
function updateSpeedText(value) {
    let speedText = '';
    switch(parseInt(value)) {
        case 1:
            speedText = '非常慢';
            break;
        case 2:
            speedText = '慢';
            break;
        case 3:
            speedText = '正常';
            break;
        case 4:
            speedText = '快';
            break;
        case 5:
            speedText = '非常快';
            break;
    }
    speedValueText.textContent = speedText;
}

// 更新游戏速度
function updateGameSpeed(value) {
    speedLevel = parseInt(value);
    
    // 根据滑块值计算游戏速度（值越大，速度越快，间隔越短）
    switch(speedLevel) {
        case 1: // 非常慢
            currentSpeed = BASE_SPEED * 1.5;
            break;
        case 2: // 慢
            currentSpeed = BASE_SPEED * 1.25;
            break;
        case 3: // 正常
            currentSpeed = BASE_SPEED;
            break;
        case 4: // 快
            currentSpeed = BASE_SPEED * 0.75;
            break;
        case 5: // 非常快
            currentSpeed = BASE_SPEED * 0.5;
            break;
    }
    
    // 如果游戏正在运行，重新设置间隔
    if (!isPaused && !isGameOver && gameInterval) {
        clearInterval(gameInterval);
        gameInterval = setInterval(gameLoop, currentSpeed);
    }
}

// 速度滑块事件处理
speedSlider.addEventListener('input', function() {
    updateSpeedText(this.value);
});

speedSlider.addEventListener('change', function() {
    updateGameSpeed(this.value);
});

// 添加事件监听器
document.addEventListener('keydown', handleKeyDown);
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
restartBtn.addEventListener('click', restartGame);

// 初始化游戏
window.onload = function() {
    initGame();
    updateSpeedText(speedSlider.value);
    updateGameSpeed(speedSlider.value);
};