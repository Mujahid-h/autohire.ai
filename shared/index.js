const db = require('./database');
const { authMiddleware, requireRole } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');
const { validate } = require('./utils/validators');

module.exports = {
  db,
  authMiddleware,
  requireRole,
  errorHandler,
  logger,
  validate
};
