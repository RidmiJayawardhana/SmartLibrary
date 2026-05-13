const { AuditLog } = require('../models/OtherModels');

const audit = (action, module) => async (req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = (data) => {
    if (data.success !== false) {
      AuditLog.create({
        action,
        module,
        performedBy: req.user?._id,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        details: { body: req.body, params: req.params }
      }).catch(console.error);
    }
    return originalJson(data);
  };
  next();
};

module.exports = audit;
