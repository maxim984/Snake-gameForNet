// frontend/js/game.js
class SnakeGame {
    constructor() {
        console.log('🎮 SnakeGame constructor called');
        this.canvas = null;
        this.ctx = null;
        this.gridSize = 20;
        this.tileCount = 20;
        
        this.initCanvas();
        this.reset();
        this.initEventListeners();
        this.createStartButton();
    }

    createStartButton() {
        // Удаляем старую кнопку если есть
        const oldBtn = document.getElementById('start-game-btn');
        if (oldBtn) oldBtn.remove();
        
        // Создаем новую кнопку начала игры
        const startBtn = document.createElement('button');
        startBtn.id = 'start-game-btn';
        startBtn.textContent = 'Начать игру';
        startBtn.className = 'btn-primary start-btn';
        
        startBtn.addEventListener('click', () => {
            this.startWithRandomDirection();
        });
        
        const canvasContainer = document.querySelector('.canvas-container');
        if (canvasContainer) {
            canvasContainer.appendChild(startBtn);
        }
    }

    startWithRandomDirection() {
        console.log('🎯 Start button clicked');
        
        // Скрываем кнопку начала игры
        this.hideStartButton();
        
        // Устанавливаем случайное направление
        const directions = [
            {dx: 1, dy: 0},  // вправо
            {dx: 0, dy: 1},  // вниз
            {dx: -1, dy: 0}, // влево
            {dx: 0, dy: -1}  // вверх
        ];
        
        const randomDir = directions[Math.floor(Math.random() * directions.length)];
        this.dx = randomDir.dx;
        this.dy = randomDir.dy;
        
        console.log('🎲 Random direction:', randomDir);
        
        // Запускаем игру
        this.start();
    }

    hideStartButton() {
        const startBtn = document.getElementById('start-game-btn');
        if (startBtn) {
            startBtn.style.display = 'none';
        }
    }

    showStartButton() {
        const startBtn = document.getElementById('start-game-btn');
        if (startBtn) {
            startBtn.style.display = 'block';
        }
    }

    initCanvas() {
        this.canvas = document.getElementById('game-canvas');
        if (!this.canvas) {
            console.error('❌ Canvas not found!');
            return;
        }
        
        this.ctx = this.canvas.getContext('2d');
        this.tileCount = this.canvas.width / this.gridSize;
        console.log('✅ Canvas initialized');
    }

    reset() {
        console.log('🔄 Resetting game state');
        this.snake = [{x: 10, y: 10}];
        this.food = this.generateFood();
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.level = 1;
        this.speed = 150;
        this.gameRunning = false;
        this.gameLoop = null;
        
        this.updateDisplay();
        this.draw();
        
        // Показываем кнопку начала игры при сбросе
        this.showStartButton();
    }

    initEventListeners() {
        console.log('🎹 Setting up event listeners');
        
        // Глобальный обработчик клавиш
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Обработчик кнопки перезапуска
        const restartBtn = document.getElementById('restart-btn');
        if (restartBtn) {
            restartBtn.addEventListener('click', () => {
                console.log('🔄 Restart button clicked');
                this.restartGame();
            });
        }
    }

    handleKeyPress(e) {
        // Работаем только на игровом экране
        const gameScreen = document.getElementById('game-screen');
        if (!gameScreen || !gameScreen.classList.contains('active')) {
            return;
        }

        const keyPressed = e.keyCode;
        console.log('⌨️ Key pressed:', e.key, 'Code:', keyPressed);

        const LEFT_KEY = 37;
        const RIGHT_KEY = 39;
        const UP_KEY = 38;
        const DOWN_KEY = 40;

        // Предотвращаем прокрутку страницы стрелками
        if ([LEFT_KEY, UP_KEY, RIGHT_KEY, DOWN_KEY].includes(keyPressed)) {
            e.preventDefault();
        }

        const goingUp = this.dy === -1;
        const goingDown = this.dy === 1;
        const goingRight = this.dx === 1;
        const goingLeft = this.dx === -1;

        let directionChanged = false;

        if (keyPressed === LEFT_KEY && !goingRight) {
            this.dx = -1;
            this.dy = 0;
            directionChanged = true;
            console.log('⬅️ Moving left');
        } else if (keyPressed === UP_KEY && !goingDown) {
            this.dx = 0;
            this.dy = -1;
            directionChanged = true;
            console.log('⬆️ Moving up');
        } else if (keyPressed === RIGHT_KEY && !goingLeft) {
            this.dx = 1;
            this.dy = 0;
            directionChanged = true;
            console.log('➡️ Moving right');
        } else if (keyPressed === DOWN_KEY && !goingUp) {
            this.dx = 0;
            this.dy = 1;
            directionChanged = true;
            console.log('⬇️ Moving down');
        }

        // Запускаем игру если изменили направление и игра не запущена
        if (directionChanged && !this.gameRunning) {
            this.hideStartButton();
            this.start();
        }
    }

    start() {
        console.log('🚀 Starting game...', {
            direction: { dx: this.dx, dy: this.dy },
            gameRunning: this.gameRunning
        });

        if (this.dx === 0 && this.dy === 0) {
            console.log('⚠️ No direction set');
            alert('Сначала нажмите стрелку для выбора направления!');
            return;
        }

        if (this.gameRunning) {
            console.log('⚠️ Game already running');
            return;
        }

        // УБЕДИТЕСЬ ЧТО ЭКРАН "ИГРА ОКОНЧЕНА!" СКРЫТ ПЕРЕД СТАРТОМ
        this.hideGameOver();
        
        this.gameRunning = true;
        
        console.log('🎮 Game loop started');

        // Очищаем предыдущий интервал
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
        }

        // Запускаем игровой цикл
        this.gameLoop = setInterval(() => {
            this.moveSnake();
            this.draw();
        }, this.speed);
    }

    restartGame() {
        console.log('🔄 Restarting game completely');
        
        // Останавливаем текущую игру
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
        }
        
        // УБЕДИТЕСЬ ЧТО ЭКРАН "ИГРА ОКОНЧЕНА!" СКРЫТ
        this.hideGameOver();
        
        // Сбрасываем состояние игры (ВАЖНО: обнуляем счет)
        this.reset();
        
        console.log('✅ Game restarted - press arrow keys or click start button');
    }

    moveSnake() {
        const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};

        // Проверка столкновения со стеной
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            console.log('💥 Wall collision at:', head);
            this.gameOver();
            return;
        }

        // Проверка столкновения с собой
        if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            console.log('💥 Self collision');
            this.gameOver();
            return;
        }

        this.snake.unshift(head);

        // Проверка поедания еды
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10 * this.level;
            this.food = this.generateFood();
            
            // Увеличение уровня каждые 50 очков
            if (this.score >= this.level * 50) {
                this.level++;
                this.speed = Math.max(50, this.speed - 10);
                console.log('🎯 Level up! New level:', this.level, 'Speed:', this.speed);
            }
            
            this.updateDisplay();
        } else {
            this.snake.pop();
        }
    }

    draw() {
        if (!this.ctx || !this.canvas) {
            console.error('❌ Cannot draw - canvas not initialized');
            return;
        }

        // Очистка canvas
        this.ctx.fillStyle = 'black';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Отрисовка змейки
        this.ctx.fillStyle = 'lime';
        this.snake.forEach(segment => {
            this.ctx.fillRect(
                segment.x * this.gridSize, 
                segment.y * this.gridSize, 
                this.gridSize - 2, 
                this.gridSize - 2
            );
        });

        // Отрисовка еды
        this.ctx.fillStyle = 'red';
        this.ctx.fillRect(
            this.food.x * this.gridSize, 
            this.food.y * this.gridSize, 
            this.gridSize - 2, 
            this.gridSize - 2
        );
    }

    generateFood() {
        let newFood;
        let attempts = 0;
        do {
            newFood = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
            attempts++;
            if (attempts > 100) {
                console.warn('⚠️ Food generation taking too long');
                break;
            }
        } while (this.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
        
        return newFood;
    }

    updateDisplay() {
        const scoreElement = document.getElementById('current-score');
        const levelElement = document.getElementById('current-level');
        
        if (scoreElement) scoreElement.textContent = this.score;
        if (levelElement) levelElement.textContent = this.level;
    }

    gameOver() {
        console.log('💀 Game Over! Final score:', this.score);
        
        this.gameRunning = false;
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
        }
        
        // ОБНОВЛЯЕМ ДИСПЛЕЙ ПЕРЕД ПОКАЗОМ GAME OVER (чтобы счет был 0)
        this.score = 0;
        this.level = 1;
        this.updateDisplay();
        
        const finalScoreElement = document.getElementById('final-score');
        if (finalScoreElement) {
            finalScoreElement.textContent = this.score;
        }
        
        this.showGameOver();
        this.saveScore();
    }

    hideGameOver() {
        const gameOverElement = document.getElementById('game-over');
        if (gameOverElement) {
            gameOverElement.classList.add('hidden');
            gameOverElement.style.display = 'none';
            console.log('✅ Game over screen hidden');
        }
    }

    showGameOver() {
        const gameOverElement = document.getElementById('game-over');
        if (gameOverElement) {
            gameOverElement.classList.remove('hidden');
            gameOverElement.style.display = 'block';
            console.log('📋 Game over screen shown');
        }
    }

    async saveScore() {
        if (!window.authManager || !window.authManager.currentUser) {
            console.log('👤 No user logged in, score not saved');
            return;
        }

        try {
            console.log('💾 Saving score:', this.score, 'Level:', this.level);
            await window.authManager.saveScore(this.score, this.level);
            
            // Обновляем таблицы лидеров
            setTimeout(() => {
                if (window.authManager.loadLeaderboard) window.authManager.loadLeaderboard();
                if (window.authManager.loadUserScores) window.authManager.loadUserScores();
            }, 100);
            
        } catch (error) {
            console.error('❌ Error saving score:', error);
        }
    }

    // Метод для принудительной инициализации при смене экранов
    reinit() {
        console.log('🔄 Reinitializing game');
        this.initCanvas();
        this.reset();
        this.createStartButton();
    }
}