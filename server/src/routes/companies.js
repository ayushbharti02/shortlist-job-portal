import { Router } from 'express';
import { Company } from '../models/index.js';
import { protect, requireRole } from '../middleware/auth.js';
import { wrap, httpError } from '../utils/helpers.js';

const router = Router();
router.use(protect, requireRole('recruiter'));

router.get('/mine', wrap(async (req, res) => {
  const company = await Company.findById(req.user.company);
  if (!company) throw httpError(404, 'Company not found.');
  res.json({ company });
}));

router.put('/mine', wrap(async (req, res) => {
  const company = await Company.findById(req.user.company);
  if (!company) throw httpError(404, 'Company not found.');
  for (const k of ['name', 'website', 'location', 'industry', 'size', 'about']) {
    if (req.body[k] !== undefined) company[k] = req.body[k];
  }
  await company.save();
  res.json({ company });
}));

export default router;
