export function premiumOnly(req, res, next) {
  if (!req.user || (req.user.plan !== 'monthly' && req.user.plan !== 'yearly')) {
    return res.status(403).json({ error: 'Premium plan required' });
  }
  next();
}