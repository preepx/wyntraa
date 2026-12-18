// JWT authentication middleware

const protect = (req, res, next) => {
  // TODO: Verify JWT token from Authorization header
  next();
};

module.exports = { protect };
