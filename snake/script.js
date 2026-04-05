// Game variables
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const startMessage = document.getElementById('start-message');

const gridSize = 20; // Size of each grid cell
const tileCount = canvas.width / gridSize; // Number of tiles in each row/column

let snake = [];
let food = {};
let direction = { x: 0, y: 0 };
let nextDirection = { x: 0, y: 0 };
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameSpeed = 150; // milliseconds
let gameLoop = null;
let isPaused = false;
let isGameOver = false;
let isRunning = false;

// Initialize game
function init() {
    // Initialize snake with 3 segments in the middle
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    
    // Generate first food
    generateFood();
    
    // Reset direction
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    
    // Reset score
    score = 0;
    scoreElement.textContent = score;
    highScoreElement.textContent = highScore;
    
    isGameOver = false;
    isPaused = false;
    
    // Hide start message
    if (startMessage) {
        startMessage.style.display = 'none';
    }
    
    // Draw initial state
    draw();
}

// Generate food at random position
function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // Make sure food doesn't appear on snake
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            break;
        }
    }
}

// Draw everything on canvas
function draw() {
    // Clear canvas
    ctx.fillStyle = '#0f3460';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw snake
    snake.forEach((segment, index) => {
        // Snake head
        if (index === 0) {
            ctx.fillStyle = '#00ff88';
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
            
            // Draw eyes
            ctx.fillStyle = '#000';
            const eyeSize = 3;
            const offset = 5;
            
            // Determine eye positions based on direction
            let leftEyeX, leftEyeY, rightEyeX, rightEyeY;
            
            if (direction.x === 1) { // Moving right
                leftEyeX = segment.x * gridSize + gridSize - offset;
                leftEyeY = segment.y * gridSize + offset;
                rightEyeX = segment.x * gridSize + gridSize - offset;
                rightEyeY = segment.y * gridSize + gridSize - offset;
            } else if (direction.x === -1) { // Moving left
                leftEyeX = segment.x * gridSize + offset;
                leftEyeY = segment.y * gridSize + offset;
                rightEyeX = segment.x * gridSize + offset;
                rightEyeY = segment.y * gridSize + gridSize - offset;
            } else if (direction.y === 1) { // Moving down
                leftEyeX = segment.x * gridSize + offset;
                leftEyeY = segment.y * gridSize + gridSize - offset;
                rightEyeX = segment.x * gridSize + gridSize - offset;
                rightEyeY = segment.y * gridSize + gridSize - offset;
            } else { // Moving up
                leftEyeX = segment.x * gridSize + offset;
                leftEyeY = segment.y * gridSize + offset;
                rightEyeX = segment.x * gridSize + gridSize - offset;
                rightEyeY = segment.y * gridSize + offset;
            }
            
            ctx.fillRect(leftEyeX, leftEyeY, eyeSize, eyeSize);
            ctx.fillRect(rightEyeX, rightEyeY, eyeSize, eyeSize);
        } else {
            // Snake body
            ctx.fillStyle = '#00cc6a';
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
            
            // Add some pattern to body segments
            ctx.fillStyle = '#00994d';
            ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + 4, gridSize - 8, gridSize - 8);
        }
    });
    
    // Draw food
    ctx.fillStyle = '#ff3366';
    ctx.beginPath();
    const centerX = food.x * gridSize + gridSize / 2;
    const centerY = food.y * gridSize + gridSize / 2;
    const radius = gridSize / 2 - 2;
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw food shine
    ctx.fillStyle = '#ff6699';
    ctx.beginPath();
    ctx.arc(centerX - radius/3, centerY - radius/3, radius/4, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= tileCount; i++) {
        // Vertical lines
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
        
        // Horizontal lines
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
    
    // Draw game over message
    if (isGameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = 'bold 36px Arial';
        ctx.fillStyle = '#ff3366';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 30);
        
        ctx.font = '24px Arial';
        ctx.fillStyle = '#fff';
        ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
        
        if (score === highScore && score > 0) {
            ctx.fillStyle = '#ffcc00';
            ctx.fillText('New High Score!', canvas.width / 2, canvas.height / 2 + 60);
        }
    }
    
    // Draw pause message
    if (isPaused && !isGameOver && isRunning) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = 'bold 36px Arial';
        ctx.fillStyle = '#ff9900';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
    }
}

// Update game state
function update() {
    if (isPaused || isGameOver) return;
    
    // Update direction
    direction = { ...nextDirection };
    
    // Calculate new head position
    const head = { ...snake[0] };
    head.x += direction.x;
    head.y += direction.y;
    
    // Check wall collision
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    // Check self collision
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }
    
    // Add new head to snake
    snake.unshift(head);
    
    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        // Increase score
        score += 10;
        scoreElement.textContent = score;
        
        // Update high score
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        // Generate new food
        generateFood();
        
        // Increase speed slightly (up to a limit)
        if (gameSpeed > 70) {
            gameSpeed -= 2;
            clearInterval(gameLoop);
            gameLoop = setInterval(gameStep, gameSpeed);
        }
    } else {
        // Remove tail if no food eaten
        snake.pop();
    }
}

// Game over function
function gameOver() {
    isGameOver = true;
    isRunning = false;
    clearInterval(gameLoop);
    draw();
}

// Main game step
function gameStep() {
    update();
    draw();
}

// Start game
function startGame() {
    if (isRunning && !isPaused) return;
    
    if (!isRunning) {
        init();
        isRunning = true;
    }
    
    if (isPaused) {
        isPaused = false;
        pauseBtn.textContent = 'Pause';
    }
    
    clearInterval(gameLoop);
    gameLoop = setInterval(gameStep, gameSpeed);
    
    // Hide start message
    if (startMessage) {
        startMessage.style.display = 'none';
    }
}

// Pause game
function pauseGame() {
    if (!isRunning || isGameOver) return;
    
    isPaused = !isPaused;
    
    if (isPaused) {
        clearInterval(gameLoop);
        pauseBtn.textContent = 'Resume';
    } else {
        gameLoop = setInterval(gameStep, gameSpeed);
        pauseBtn.textContent = 'Pause';
    }
    
    draw();
}

// Reset game
function resetGame() {
    clearInterval(gameLoop);
    isRunning = false;
    isPaused = false;
    gameSpeed = 150;
    init();
    pauseBtn.textContent = 'Pause';
    
    // Show start message
    if (startMessage) {
        startMessage.style.display = 'block';
    }
}

// Handle keyboard input
function handleKeyDown(event) {
    if (!isRunning || isGameOver) return;
    
    // Prevent default behavior for arrow keys
    if ([37, 38, 39, 40].includes(event.keyCode)) {
        event.preventDefault();
    }
    
    // Update nextDirection based on key pressed
    switch (event.keyCode) {
        case 37: // Left arrow
            if (direction.x !== 1) nextDirection = { x: -1, y: 0 };
            break;
        case 38: // Up arrow
            if (direction.y !== 1) nextDirection = { x: 0, y: -1 };
            break;
        case 39: // Right arrow
            if (direction.x !== -1) nextDirection = { x: 1, y: 0 };
            break;
        case 40: // Down arrow
            if (direction.y !== -1) nextDirection = { x: 0, y: 1 };
            break;
    }
}

// Event listeners
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resetBtn.addEventListener('click', resetGame);
document.addEventListener('keydown', handleKeyDown);

// Initialize game on load
window.addEventListener('load', function() {
    // Show start message initially
    if (startMessage) {
        startMessage.style.display = 'block';
    }
    
    // Initialize game state (without starting)
    init();
    
    // Draw initial state
    draw();
});