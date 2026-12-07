
const express = require('express');
const path = require('path');

const router = express.Router();
const folder = path.join(__dirname, '../public/staff');

router.get('/dashboard', (req, res) =>
    res.sendFile(path.join(folder, 'dashboard.html'))
);

router.get('/records', (req, res) =>
    res.sendFile(path.join(folder, 'records.html'))
);

router.get('/services', (req, res) =>
    res.sendFile(path.join(folder, 'services.html'))
);

module.exports = router;
