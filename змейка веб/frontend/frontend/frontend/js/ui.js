// frontend/js/ui.js
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM loaded, initializing application...');
    
    // Инициализируем менеджер авторизации
    window.authManager = new AuthManager();
    
    // Инициализируем игру сразу
    window.game = new SnakeGame();
    
    // Принудительно инициализируем игру при переходе на игровой экран
    const originalShowGameScreen = window.authManager.showGameScreen;
    window.authManager.showGameScreen = function() {
        originalShowGameScreen.call(this);
        console.log('🔄 Initializing game for game screen');
        
        // Даем время на отрисовку DOM
        setTimeout(() => {
            if (window.game) {
                window.game.init();
                window.game.draw(); // Отрисовываем начальное состояние
            }
        }, 100);
    };
    
    console.log('✅ Application initialized successfully');
});