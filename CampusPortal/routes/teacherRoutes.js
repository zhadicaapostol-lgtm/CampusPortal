
const express = require('express');
const path = require('path');

const router = express.Router();
const folder = path.join(__dirname, '../public/teacher');

router.get('/dashboard', (req, res) =>
    res.sendFile(path.join(folder, 'dashoard.html'))
);

router.get('/classes', (req, res) =>
    res.sendFile(path.join(folder, 'classes.html'))
);

router.get('/grades', (req, res) =>
    res.sendFile(path.join(folder, 'grades.html'))
);

module.exports = router;
