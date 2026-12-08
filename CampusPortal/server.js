
require('dotenv').config();

const express = require('express');
const path = require('node:path');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;
const legacyPublicDirectory = path.join(__dirname, '..', 'public');
const requiresAdminAuth = process.env.NODE_ENV !== 'development';
const bindHost = requiresAdminAuth ? '0.0.0.0' : '127.0.0.1';

const adminRoutes = require('./routes/adminRoutes');
const studentRoutes = require('./routes/studentRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const staffRoutes = require('./routes/staffRoutes');
const apiStudentRoutes = require('./routes/apiStudentRoutes');
const apiTeacherRoutes = require('./routes/apiTeacherRoutes');
const connectToDatabase = require('./config/database');
const requireAdminAuth = require('./middleware/requireAdminAuth');
const maintenanceMiddleware = require('./middleware/maintenanceMiddleware');
const requestLogger = require('./middleware/requestLogger');

if (process.env.NODE_ENV === 'production') {
    app.use(requestLogger);
}
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get('/health', (req, res) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({ status: 'unavailable', database: 'disconnected' });
    }

    res.json({ status: 'ok', database: 'connected' });
});

app.get('/runtime-config', (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({
        demoMode: false,
        database: mongoose.connection.db?.databaseName || 'connected',
    });
});

app.use(maintenanceMiddleware);
app.use('/assets', express.static(path.join(__dirname, 'public', 'assets')));

const requireRecordAuth = requiresAdminAuth
    ? requireAdminAuth
    : (req, res, next) => next();

app.use(['/admin', '/students', '/teachers', '/api/students', '/api/teachers'], requireRecordAuth);
app.use('/admin', adminRoutes);
app.use('/student', studentRoutes);
app.use('/teacher', teacherRoutes);
app.use('/staff', staffRoutes);
app.use('/api/students', apiStudentRoutes);
app.use('/api/teachers', apiTeacherRoutes);

function sendLegacyPage(filename) {
    return (req, res, next) => {
        res.sendFile(path.join(legacyPublicDirectory, filename), (error) => {
            if (error) next(error);
        });
    };
}

app.get(['/', '/home'], sendLegacyPage('home.html'));
app.get('/contact', sendLegacyPage('contact.html'));
app.get('/dashboard', sendLegacyPage('dashboard.html'));
app.get('/students', sendLegacyPage('students.html'));
app.get('/teachers', sendLegacyPage('teachers.html'));

// Keep HTML behind named routes so direct .html URLs cannot bypass page access checks.
app.use((req, res, next) => {
    if (path.extname(req.path).toLowerCase() === '.html') {
        return res.sendStatus(404);
    }
    next();
});
app.use(express.static(legacyPublicDirectory, { index: false, dotfiles: 'deny' }));

app.use('/api', (req, res) => {
    res.status(404).json({ message: 'API endpoint not found.' });
});


// 404 page
app.use((req, res) => {
    res.status(404).send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>404 - Page Not Found | ZSA Campus</title>
            <link rel="stylesheet" href="/assets/portal.css">
        </head>
        <body class="maintenance-page">
            <main class="maintenance-card">
                <span class="maintenance-mark" aria-hidden="true">!</span>
                <h1>404 - Page Not Found</h1>
                <p>The requested page does not exist.</p>
                <p><a href="/">Return to Home</a></p>
            </main>
        </body>
        </html>
    `);
});

app.use((error, req, res, next) => {
    console.error(error);

    const isValidationError = error.name === 'ValidationError' || error.name === 'CastError';
    const isDuplicateEmail = error.code === 11000;
    const status = isValidationError ? 400 : isDuplicateEmail ? 409 : 500;
    const message = isValidationError
        ? error.message
        : isDuplicateEmail
            ? 'A record with that email address already exists.'
            : 'Internal server error.';

    if (req.originalUrl.startsWith('/api/')) {
        return res.status(status).json({ message });
    }

    res.status(status).send(message);
});


async function startServer() {
    try {
        await connectToDatabase();
        app.listen(PORT, bindHost, () => {
            console.log(`Campus Portal listening on port ${PORT}`);
        });
    } catch (error) {
        console.error('Could not connect to MongoDB:', error.message);
        process.exitCode = 1;
    }
}

startServer();
