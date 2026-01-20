const { STATUS_CODE } = require("../utils/utility");
const { sendAppError } = require("../utils/appError");

const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    // req.auth is populated by jwtAuth middleware
    if (!req.auth || !allowedRoles.includes(req.auth.role)) {
      return sendAppError(
        { req, res },
        "Access denied. You do not have permission to perform this action.",
        STATUS_CODE.FORBIDDEN
      );
    }
    next();
  };
};

module.exports = checkRole;
