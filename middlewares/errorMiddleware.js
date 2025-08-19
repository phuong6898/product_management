module.exports = {
  errorHandler: (err, req, res, next) => {
    console.error('🔥 Error middleware caught:', err);
    res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Internal Server Error'
    });
  }
};