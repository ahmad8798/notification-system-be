// src/utils/errorHandler.js
/**
 * Generic basic error handler middleware
 */
function errorHandler(err, req, res, next) {
    console.error(err.stack);

    // Differentiate simple 400 from 500
    if (err.statusCode) {
        return res.status(err.statusCode).json({ error: err.message });
    }

    res.status(500).json({ error: 'Internal Server Error', details: err.message });
}

export default errorHandler;
