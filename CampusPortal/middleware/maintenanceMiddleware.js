
const path = require('path');

const MAINTENANCE_MODE = false;

function maintenanceMiddleware(req, res, next) {
    if (!MAINTENANCE_MODE) {
        return next();
    }

    if (req.path === '/maintenance.html') {
        return next();
    }

    res.status(503).sendFile(
        path.join(__dirname, '../public/maintenance.html')
    );
}

module.exports = maintenanceMiddleware;
