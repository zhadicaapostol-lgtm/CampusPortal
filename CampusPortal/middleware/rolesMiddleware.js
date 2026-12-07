
function requireRole(role) {
    return function (req, res, next) {
        if (!req.session || !req.session.user) {
            return res.redirect('/login');
        }

        if (req.session.user.role !== role) {
            return res.status(403).send(
                '<h1>403 - Access Denied</h1><p>You cannot access this user group.</p><a href="/login">Login</a>'
            );
        }

        next();
    };
}

module.exports = requireRole;
