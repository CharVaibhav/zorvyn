const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) =>
{
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token)
    {
        return res.status(401).json({ error: "Access token is missing" });
    }

    try
    {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch (error)
    {
        return res.status(403).json({ error: "Invalid or expired token" });
    }
};

const requireRole = (allowedRoles) =>
{
    return (req, res, next) =>
    {
        if (!req.user || !req.user.role)
        {
            return res.status(401).json({ error: "User role is not defined" });
        }

        if (!allowedRoles.includes(req.user.role.toLowerCase()))
        {
            return res.status(403).json({ error: "Forbidden: You do not have permission to perform this action" });
        }

        next();
    };
};

module.exports = { authenticateToken, requireRole };
