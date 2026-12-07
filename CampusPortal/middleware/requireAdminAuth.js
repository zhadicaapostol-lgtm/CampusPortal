const { timingSafeEqual } = require('node:crypto');

function safeEqual(value, expected) {
    const valueBuffer = Buffer.from(value);
    const expectedBuffer = Buffer.from(expected);

    return valueBuffer.length === expectedBuffer.length &&
        timingSafeEqual(valueBuffer, expectedBuffer);
}

function requireAdminAuth(req, res, next) {
    const expectedUsername = process.env.ADMIN_USERNAME;
    const expectedPassword = process.env.ADMIN_PASSWORD;

    if (!expectedUsername || !expectedPassword) {
        return res.status(503).json({
            message: 'Admin access is not configured on this server.'
        });
    }

    const authorization = req.get('authorization') || '';
    const match = authorization.match(/^Basic\s+([A-Za-z0-9+/]+=*)$/i);
    if (!match) {
        return requestCredentials(res);
    }

    const credentials = Buffer.from(match[1], 'base64').toString('utf8');
    const separator = credentials.indexOf(':');
    if (separator < 0) {
        return requestCredentials(res);
    }

    const username = credentials.slice(0, separator);
    const password = credentials.slice(separator + 1);
    const credentialsMatch =
        safeEqual(username, expectedUsername) & safeEqual(password, expectedPassword);
    if (!credentialsMatch) {
        return requestCredentials(res);
    }

    res.set('Cache-Control', 'no-store');
    next();
}

function requestCredentials(res) {
    res.set('WWW-Authenticate', 'Basic realm="Campus Portal Admin", charset="UTF-8"');
    return res.status(401).json({ message: 'Admin credentials are required.' });
}

module.exports = requireAdminAuth;
