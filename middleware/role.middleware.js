const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      res.status(401).send("Access Denied: Unauthorize");
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).send("Access Denied: Forbidden");
    }

    next();
  };
};

module.exports = authorizeRole;
