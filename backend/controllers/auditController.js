const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');

/** GET /api/audit-logs?action=&resourceType=&from=&to=&page=&limit= (RF-018) */
const listAuditLogs = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.action) filter.action = req.query.action;
  if (req.query.resourceType) filter.resourceType = req.query.resourceType;
  if (req.query.from || req.query.to) {
    filter.timestamp = {};
    if (req.query.from) filter.timestamp.$gte = new Date(req.query.from);
    if (req.query.to) filter.timestamp.$lte = new Date(`${req.query.to}T23:59:59.999Z`);
  }
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

  const [items, total] = await Promise.all([
    AuditLog.find(filter).populate('userId', 'username fullName email').sort({ timestamp: -1 }).skip((page - 1) * limit).limit(limit),
    AuditLog.countDocuments(filter),
  ]);

  res.json({
    page,
    pages: Math.max(Math.ceil(total / limit), 1),
    total,
    items: items.map((a) => ({
      id: a._id,
      action: a.action,
      resourceType: a.resourceType,
      resourceId: a.resourceId,
      details: a.details || {},
      user: a.userId ? { username: a.userId.username, fullName: a.userId.fullName || '', email: a.userId.email } : null,
      ip: a.ip,
      timestamp: a.timestamp,
    })),
  });
});

module.exports = { listAuditLogs };
