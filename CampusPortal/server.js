
require('dotenv').config();

const express = require('express');
const path = require('node:path');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;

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

app.use(requestLogger);
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get('/health', (req, res) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({ status: 'unavailable', database: 'disconnected' });
    }

    res.json({ status: 'ok', database: 'connected' });
});

app.use(maintenanceMiddleware);
app.use('/assets', express.static(path.join(__dirname, 'public', 'assets')));

app.use(['/admin', '/api/students', '/api/teachers'], requireAdminAuth);
app.use('/admin', adminRoutes);
app.use('/student', studentRoutes);
app.use('/teacher', teacherRoutes);
app.use('/staff', staffRoutes);
app.use('/api/students', apiStudentRoutes);
app.use('/api/teachers', apiTeacherRoutes);

app.use('/api', (req, res) => {
    res.status(404).json({ message: 'API endpoint not found.' });
});


app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <meta name="theme-color" content="#102e3b">
            <title>ZSA Campus</title>
            <link rel="stylesheet" href="/assets/portal.css">
        </head>
        <body>
            <header class="portal-header">
                <a class="portal-brand" href="/"><span class="brand-mark">Z</span><span>ZSA <strong>CAMPUS</strong></span></a>
            </header>
            <main class="portal-main">
                <section class="page-heading">
                    <div>
                        <h1>Campus Portal</h1>
                        <p class="intro-copy">Welcome to the Campus Portal.</p>
                    </div>
                    <div class="hero-illustration" aria-hidden="true">
                        <span class="hero-orbit orbit-one"></span><span class="hero-orbit orbit-two"></span>
                        <span class="grade-sheet sheet-back"></span><span class="grade-sheet sheet-front"><i></i><i></i><i></i><i></i></span><span class="grade-seal">✓</span>
                    </div>
                </section>
                <section class="portal-card" aria-labelledby="dashboard-title">
                    <div class="section-heading"><h2 id="dashboard-title">Select Your Dashboard</h2></div>
                    <div class="portal-grid">
                        <article class="portal-card"><span class="card-icon" aria-hidden="true">A</span><a class="dashboard-link" href="/admin/dashboard">Admin Dashboard</a></article>
                        <article class="portal-card"><span class="card-icon" aria-hidden="true">S</span><a class="dashboard-link" href="/student/dashboard">Student Dashboard</a></article>
                        <article class="portal-card"><span class="card-icon" aria-hidden="true">T</span><a class="dashboard-link" href="/teacher/dashboard">Teacher Dashboard</a></article>
                        <article class="portal-card"><span class="card-icon" aria-hidden="true">ST</span><a class="dashboard-link" href="/staff/dashboard">Non-Teaching Staff Dashboard</a></article>
                    </div>
                </section>
            </main>
        </body>
        </html>
    `);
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
        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Campus Portal listening on port ${PORT}`);
        });
    } catch (error) {
        console.error('Could not connect to MongoDB:', error.message);
        process.exitCode = 1;
    }
}

startServer();
