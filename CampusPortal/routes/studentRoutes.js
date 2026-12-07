
const express = require('express');
const path = require('path');

const router = express.Router();
const folder = path.join(__dirname, '../public/student');

router.get('/dashboard', (req, res) =>
    res.sendFile(path.join(folder, 'dashboard.html'))
);

router.get('/enrollment', (req, res) =>
    res.sendFile(path.join(folder, 'enrollment.html'))
);

router.get('/grades', (req, res) =>
    res.sendFile(path.join(folder, 'grades.html'))
);

module.exports = router;
