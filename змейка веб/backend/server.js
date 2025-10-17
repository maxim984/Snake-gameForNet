const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Главная страница
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Простой тестовый endpoint
app.get('/api/test', (req, res) => {
    res.json({ 
        message: '✅ Сервер работает!',
        timestamp: new Date().toISOString()
    });
});

// Упрощенная регистрация БЕЗ базы данных
app.post('/api/register', async (req, res) => {
    try {
        console.log('📝 Получены данные регистрации:', req.body);
        
        const { firstName, lastName, email, username, password } = req.body;
        
        // Базовая валидация
        if (!firstName || !lastName || !email || !username || !password) {
            return res.status(400).json({ 
                error: 'Все поля обязательны для заполнения',
                received: req.body
            });
        }

        if (password.length < 6) {
            return res.status(400).json({ 
                error: 'Пароль должен быть не менее 6 символов' 
            });
        }

        // Имитируем успешную регистрацию
        const mockUser = {
            id: Date.now(),
            firstName: firstName,
            lastName: lastName,
            email: email,
            username: username,
            createdAt: new Date().toISOString()
        };

        console.log('✅ Успешная регистрация:', mockUser);

        res.json({
            message: 'Регистрация успешна!',
            user: mockUser,
            token: 'mock-jwt-token-' + Date.now()
        });

    } catch (error) {
        console.error('❌ Ошибка регистрации:', error);
        res.status(500).json({ 
            error: 'Внутренняя ошибка сервера',
            details: error.message 
        });
    }
});

// Упрощенный вход
app.post('/api/login', async (req, res) => {
    try {
        console.log('🔐 Попытка входа:', req.body);
        
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ 
                error: 'Email и пароль обязательны' 
            });
        }

        // Имитируем успешный вход
        const mockUser = {
            id: 1,
            firstName: 'Тестовый',
            lastName: 'Пользователь',
            email: email,
            username: 'testuser',
            createdAt: new Date().toISOString()
        };

        console.log('✅ Успешный вход:', email);

        res.json({
            message: 'Вход выполнен успешно!',
            user: mockUser,
            token: 'mock-jwt-token-' + Date.now()
        });

    } catch (error) {
        console.error('❌ Ошибка входа:', error);
        res.status(500).json({ 
            error: 'Внутренняя ошибка сервера',
            details: error.message 
        });
    }
});

// Запуск сервера
app.listen(PORT, () => {
    console.log('🎮 Сервер запущен!');
    console.log(`📍 Фронтенд: http://localhost:${PORT}`);
    console.log(`📍 API тест: http://localhost:${PORT}/api/test`);
    console.log('🔧 Режим: Упрощенный (без базы данных)');
});