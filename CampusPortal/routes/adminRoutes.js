
const express = require('express');
const path = require('path');

const router = express.Router();
const folder = path.join(__dirname, '../public/admin');

router.get('/dashboard', (req, res) =>
    res.sendFile(path.join(folder, 'dashboard.html'))
);

router.get('/settings', (req, res) =>
    res.sendFile(path.join(folder, 'settings.html'))
);

router.get('/users', (req, res) =>
    res.sendFile(path.join(folder, 'users.html'))
);

router.get('/teachers', (req, res) =>
    res.sendFile(path.join(folder, 'teachers.html'))
);

module.exports = router;
