const errorHandler = (err, req, res, next) =>
{
    console.error("🚨 Global Error Caught:", err.stack);

    // Default to 500 server error if no status code is set
    const statusCode = err.statusCode || 500;
    const message = err.message || "An unexpected issue occurred on our end.";

    res.status(statusCode).json({
        success: false,
        error: message
    });
};

module.exports = errorHandler;
