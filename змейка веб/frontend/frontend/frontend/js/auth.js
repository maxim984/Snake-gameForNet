// frontend/js/auth.js
class AuthManager {
    constructor() {
        console.log('🔐 AuthManager initialized');
        this.users = JSON.parse(localStorage.getItem('snake_users') || '{}');
        this.currentUser = JSON.parse(localStorage.getItem('snake_current_user') || 'null');
        this.scores = JSON.parse(localStorage.getItem('snake_scores') || '[]');
        this.initEventListeners();
        this.checkAuth();
    }

    initEventListeners() {
        console.log('🎯 Setting up auth event listeners');

        // Обработчики для переключения между формами
        const showRegisterBtn = document.getElementById('show-register');
        const showLoginBtn = document.getElementById('show-login');

        if (showRegisterBtn) {
            showRegisterBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('📝 Switching to registration form');
                this.showForm('register');
            });
        }

        if (showLoginBtn) {
            showLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('🔐 Switching to login form');
                this.showForm('login');
            });
        }

        // Обработчики отправки форм
        const registerForm = document.getElementById('registerForm');
        const loginForm = document.getElementById('loginForm');

        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('📨 Register form submitted');
                this.register();
            });
        }

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('📨 Login form submitted');
                this.login();
            });
        }

        // Обработчик выхода
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                console.log('🚪 Logout requested');
                this.logout();
            });
        }

        // Валидация в реальном времени
        this.initRealTimeValidation();
    }

    initRealTimeValidation() {
        const nameInputs = ['reg-firstname', 'reg-lastname', 'reg-username'];
        nameInputs.forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('blur', () => this.validateNameInput(input));
                input.addEventListener('input', () => this.clearInputError(input));
            }
        });

        const emailInput = document.getElementById('reg-email');
        if (emailInput) {
            emailInput.addEventListener('blur', () => this.validateEmailInput(emailInput));
            emailInput.addEventListener('input', () => this.clearInputError(emailInput));
        }

        const passwordInput = document.getElementById('reg-password');
        if (passwordInput) {
            passwordInput.addEventListener('input', () => this.clearInputError(passwordInput));
        }
    }

    validateNameInput(input) {
        const value = input.value.trim();
        let isValid = true;
        let errorMessage = '';

        if (value.length < 2) {
            isValid = false;
            errorMessage = 'Минимум 2 символа';
        } else if (value.length > 50) {
            isValid = false;
            errorMessage = 'Максимум 50 символов';
        } else if (!/^[a-zA-Zа-яА-ЯёЁ\s\-]+$/.test(value)) {
            isValid = false;
            errorMessage = 'Только буквы, пробелы и дефисы';
        }

        if (!isValid) {
            this.showInputError(input, errorMessage);
        } else {
            this.clearInputError(input);
        }
        
        return isValid;
    }

    validateEmailInput(input) {
        const value = input.value.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (!emailRegex.test(value)) {
            this.showInputError(input, 'Некорректный формат email');
            return false;
        }
        
        this.clearInputError(input);
        return true;
    }

    showInputError(input, message) {
        input.classList.add('error');
        
        // Удаляем старое сообщение об ошибке
        const existingError = input.parentNode.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        // Добавляем новое сообщение об ошибке
        const errorElement = document.createElement('span');
        errorElement.className = 'error-message';
        errorElement.textContent = message;
        errorElement.style.cssText = 'color: #e53e3e; font-size: 0.8em; margin-top: 5px; display: block;';
        input.parentNode.appendChild(errorElement);
    }

    clearInputError(input) {
        input.classList.remove('error');
        const errorElement = input.parentNode.querySelector('.error-message');
        if (errorElement) {
            errorElement.remove();
        }
    }

    showForm(formType) {
        console.log('🔄 Switching to form:', formType);
        
        // Скрываем все формы
        const forms = document.querySelectorAll('.form-container');
        forms.forEach(form => {
            form.classList.remove('active');
        });
        
        // Показываем нужную форму
        if (formType === 'register') {
            const registerForm = document.getElementById('register-form');
            if (registerForm) {
                registerForm.classList.add('active');
            }
        } else if (formType === 'login') {
            const loginForm = document.getElementById('login-form');
            if (loginForm) {
                loginForm.classList.add('active');
            }
        }
        
        this.hideMessage();
        
        // Очищаем ошибки при переключении форм
        document.querySelectorAll('.error').forEach(input => {
            this.clearInputError(input);
        });
    }

    showMessage(text, type = 'error') {
        const messageEl = document.getElementById('message');
        if (messageEl) {
            messageEl.textContent = text;
            messageEl.className = `message ${type}`;
            messageEl.classList.remove('hidden');
            
            // Автоматически скрываем успешные сообщения через 3 секунды
            if (type === 'success') {
                setTimeout(() => {
                    this.hideMessage();
                }, 3000);
            }
        }
    }

    hideMessage() {
        const messageEl = document.getElementById('message');
        if (messageEl) {
            messageEl.classList.add('hidden');
        }
    }

    validateRegistrationForm() {
        const firstName = document.getElementById('reg-firstname');
        const lastName = document.getElementById('reg-lastname');
        const email = document.getElementById('reg-email');
        const username = document.getElementById('reg-username');
        const password = document.getElementById('reg-password');

        const isFirstNameValid = this.validateNameInput(firstName);
        const isLastNameValid = this.validateNameInput(lastName);
        const isEmailValid = this.validateEmailInput(email);
        const isUsernameValid = this.validateNameInput(username);
        
        let isPasswordValid = true;
        if (password.value.length < 6) {
            this.showInputError(password, 'Пароль должен быть не менее 6 символов');
            isPasswordValid = false;
        } else {
            this.clearInputError(password);
        }

        return isFirstNameValid && isLastNameValid && isEmailValid && 
               isUsernameValid && isPasswordValid;
    }

    async register() {
        console.log('🚀 Starting registration process');
        
        // Валидируем форму перед отправкой
        if (!this.validateRegistrationForm()) {
            this.showMessage('Пожалуйста, исправьте ошибки в форме');
            return;
        }

        const firstName = document.getElementById('reg-firstname').value;
        const lastName = document.getElementById('reg-lastname').value;
        const email = document.getElementById('reg-email').value;
        const username = document.getElementById('reg-username').value;
        const password = document.getElementById('reg-password').value;

        console.log('📝 Registration data:', { firstName, lastName, email, username });

        // Показываем индикатор загрузки
        const submitBtn = document.querySelector('#registerForm .btn-primary');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Регистрация...';
        submitBtn.disabled = true;

        try {
            const result = await this.registerUser({ firstName, lastName, email, username, password });
            
            this.showMessage('Регистрация успешна!', 'success');
            setTimeout(() => this.showGameScreen(), 1000);
            
        } catch (error) {
            console.error('❌ Registration failed:', error);
            this.showMessage(error);
        } finally {
            // Восстанавливаем кнопку
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }

    async registerUser(userData) {
        return new Promise((resolve, reject) => {
            // Проверяем, существует ли пользователь
            if (this.users[userData.email]) {
                reject('Пользователь с таким email уже существует');
                return;
            }

            // Проверяем уникальность username
            const existingUser = Object.values(this.users).find(user => 
                user.username.toLowerCase() === userData.username.toLowerCase()
            );
            if (existingUser) {
                reject('Пользователь с таким именем уже существует');
                return;
            }

            // Создаем нового пользователя
            const newUser = {
                id: Date.now().toString(),
                firstName: userData.firstName,
                lastName: userData.lastName,
                email: userData.email,
                username: userData.username,
                password: userData.password,
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString()
            };

            // Сохраняем пользователя
            this.users[userData.email] = newUser;
            localStorage.setItem('snake_users', JSON.stringify(this.users));
            
            // Автоматически логиним
            this.currentUser = newUser;
            localStorage.setItem('snake_current_user', JSON.stringify(this.currentUser));
            
            console.log('✅ User registered successfully:', newUser.username);
            
            resolve({
                user: {
                    id: newUser.id,
                    firstName: newUser.firstName,
                    lastName: newUser.lastName,
                    username: newUser.username,
                    email: newUser.email
                }
            });
        });
    }

    async login() {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            this.showMessage('Заполните все поля');
            return;
        }

        console.log('🔐 Login attempt for:', email);

        // Показываем индикатор загрузки
        const submitBtn = document.querySelector('#loginForm .btn-primary');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Вход...';
        submitBtn.disabled = true;

        try {
            const result = await this.loginUser(email, password);
            
            this.showMessage('Вход успешен!', 'success');
            setTimeout(() => this.showGameScreen(), 1000);
            
        } catch (error) {
            console.error('❌ Login failed:', error);
            this.showMessage(error);
        } finally {
            // Восстанавливаем кнопку
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }

    async loginUser(email, password) {
        return new Promise((resolve, reject) => {
            const user = this.users[email];
            
            if (!user) {
                reject('Пользователь не найден');
                return;
            }

            if (user.password !== password) {
                reject('Неверный пароль');
                return;
            }

            // Обновляем время последнего входа
            user.lastLogin = new Date().toISOString();
            this.users[email] = user;
            localStorage.setItem('snake_users', JSON.stringify(this.users));

            // Устанавливаем текущего пользователя
            this.currentUser = user;
            localStorage.setItem('snake_current_user', JSON.stringify(this.currentUser));
            
            console.log('✅ User logged in successfully:', user.username);
            
            resolve({
                user: {
                    id: user.id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    username: user.username,
                    email: user.email
                }
            });
        });
    }

    logout() {
        console.log('🚪 Logging out user:', this.currentUser?.username);
        
        this.currentUser = null;
        localStorage.removeItem('snake_current_user');
        
        this.showAuthScreen();
        this.showMessage('Вы вышли из системы', 'success');
    }

    checkAuth() {
        if (this.currentUser) {
            console.log('✅ User is authenticated:', this.currentUser.username);
            this.showGameScreen();
        } else {
            console.log('🔒 No authenticated user');
            this.showAuthScreen();
        }
    }

    showAuthScreen() {
        const authScreen = document.getElementById('auth-screen');
        const gameScreen = document.getElementById('game-screen');
        
        if (authScreen) authScreen.classList.add('active');
        if (gameScreen) gameScreen.classList.remove('active');
        
        this.showForm('login');
        this.hideMessage();
        
        // Очищаем формы
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        if (loginForm) loginForm.reset();
        if (registerForm) registerForm.reset();
        
        console.log('🔐 Auth screen shown');
    }

    showGameScreen() {
        const authScreen = document.getElementById('auth-screen');
        const gameScreen = document.getElementById('game-screen');
        
        if (authScreen) authScreen.classList.remove('active');
        if (gameScreen) gameScreen.classList.add('active');
        
        if (this.currentUser) {
            const userDisplay = `${this.currentUser.firstName} ${this.currentUser.lastName} (@${this.currentUser.username})`;
            const userDisplayElement = document.getElementById('user-display');
            if (userDisplayElement) {
                userDisplayElement.textContent = userDisplay;
            }
        }
        
        // Инициализируем игру если она существует
        if (window.game) {
            window.game.reinit();
        }
        
        // Загружаем таблицы лидеров
        this.loadLeaderboard();
        this.loadUserScores();
        
        console.log('🎮 Game screen shown for user:', this.currentUser?.username);
    }

    async saveScore(score, level) {
        return new Promise((resolve) => {
            if (!this.currentUser) {
                console.log('👤 No user logged in, score not saved');
                resolve();
                return;
            }

            console.log('💾 Saving score:', score, 'for user:', this.currentUser.username);

            const scoreData = {
                id: Date.now().toString(),
                userId: this.currentUser.id,
                username: this.currentUser.username,
                firstName: this.currentUser.firstName,
                lastName: this.currentUser.lastName,
                score: score,
                level: level,
                played_at: new Date().toISOString()
            };

            // Добавляем новый результат
            this.scores.push(scoreData);
            
            // Сортируем по убыванию очков и оставляем топ-100
            this.scores.sort((a, b) => b.score - a.score);
            this.scores = this.scores.slice(0, 100);
            
            // Сохраняем в localStorage
            localStorage.setItem('snake_scores', JSON.stringify(this.scores));
            
            console.log('✅ Score saved successfully. Total scores:', this.scores.length);
            resolve();
        });
    }

    async getLeaderboard(limit = 10) {
        return new Promise((resolve) => {
            const leaderboard = this.scores
                .slice(0, limit)
                .map((score, index) => ({
                    rank: index + 1,
                    first_name: score.firstName,
                    last_name: score.lastName,
                    username: score.username,
                    score: score.score,
                    level: score.level,
                    played_at: score.played_at
                }));
            
            console.log('📊 Leaderboard generated with', leaderboard.length, 'records');
            resolve(leaderboard);
        });
    }

    async getUserScores(userId, limit = 5) {
        return new Promise((resolve) => {
            const userScores = this.scores
                .filter(score => score.userId === userId)
                .sort((a, b) => b.score - a.score)
                .slice(0, limit)
                .map((score, index) => ({
                    rank: index + 1,
                    score: score.score,
                    level: score.level,
                    played_at: score.played_at
                }));
            
            console.log('📈 User scores loaded:', userScores.length, 'records for user', userId);
            resolve(userScores);
        });
    }

    async loadLeaderboard() {
        try {
            console.log('🔄 Loading leaderboard...');
            const leaderboard = await this.getLeaderboard(10);
            const list = document.getElementById('leaderboard-list');
            
            if (!list) {
                console.error('❌ Leaderboard list element not found');
                return;
            }
            
            list.innerHTML = '';
            
            if (leaderboard.length === 0) {
                list.innerHTML = '<div class="empty-scores">Пока нет рекордов</div>';
                console.log('📊 Leaderboard is empty');
                return;
            }
            
            leaderboard.forEach((item) => {
                const div = document.createElement('div');
                div.className = 'leaderboard-item';
                
                const displayName = item.first_name && item.last_name ? 
                    `${item.first_name} ${item.last_name}` : 
                    `@${item.username}`;
                
                div.innerHTML = `
                    <span class="leaderboard-rank">${item.rank}.</span>
                    <span class="leaderboard-name">${this.escapeHtml(displayName)}</span>
                    <span class="leaderboard-score">${item.score} очков</span>
                `;
                
                list.appendChild(div);
            });
            
            console.log('✅ Leaderboard updated with', leaderboard.length, 'records');
            
        } catch (error) {
            console.error('❌ Error loading leaderboard:', error);
            const list = document.getElementById('leaderboard-list');
            if (list) {
                list.innerHTML = '<div class="empty-scores">Ошибка загрузки</div>';
            }
        }
    }

    async loadUserScores() {
        if (!this.currentUser) {
            console.log('👤 No user logged in, skipping user scores load');
            return;
        }

        try {
            console.log('🔄 Loading user scores for:', this.currentUser.username);
            const userScores = await this.getUserScores(this.currentUser.id, 5);
            const list = document.getElementById('user-scores-list');
            
            if (!list) {
                console.error('❌ User scores list element not found');
                return;
            }
            
            list.innerHTML = '';
            
            if (userScores.length === 0) {
                list.innerHTML = '<div class="empty-scores">У вас пока нет результатов</div>';
                console.log('📈 User has no scores yet');
                return;
            }
            
            userScores.forEach((score) => {
                const div = document.createElement('div');
                div.className = 'score-item';
                const date = new Date(score.played_at).toLocaleDateString('ru-RU');
                
                div.innerHTML = `
                    <span class="score-rank">${score.rank}.</span>
                    <span class="score-value">${score.score} очков</span>
                    <span class="score-level">ур. ${score.level}</span>
                    <span class="score-date">${date}</span>
                `;
                
                list.appendChild(div);
            });
            
            console.log('✅ User scores updated with', userScores.length, 'records');
            
        } catch (error) {
            console.error('❌ Error loading user scores:', error);
            const list = document.getElementById('user-scores-list');
            if (list) {
                list.innerHTML = '<div class="empty-scores">Ошибка загрузки</div>';
            }
        }
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    getAuthHeaders() {
        return {
            'Content-Type': 'application/json'
        };
    }
}

// Инициализация после загрузки DOM
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM fully loaded, initializing AuthManager...');
    window.authManager = new AuthManager();
    
    // Дебаг функция
    window.debugAuth = function() {
        console.log('=== AUTH DEBUG ===');
        console.log('Current user:', window.authManager.currentUser);
        console.log('Total users:', Object.keys(window.authManager.users).length);
        console.log('Total scores:', window.authManager.scores.length);
        console.log('Top scores:', window.authManager.scores.slice(0, 3));
    };
});