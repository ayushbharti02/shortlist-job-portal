import { Router } from 'express';
import { Job, Company, Application, User } from '../models/index.js';
import { protect, optionalAuth, requireRole } from '../middleware/auth.js';
import { wrap, httpError, esc, cleanList } from '../utils/helpers.js';

const router = Router();

const pickJob = (b) => ({
  title: b.title,
  description: b.description,
  requirements: cleanList(b.requirements),
  salaryMin: Number(b.salaryMin) || 0,
  salaryMax: Number(b.salaryMax) || 0,
  location: b.location,
  type: b.type,
  mode: b.mode,
  experience: Number(b.experience) || 0,
  vacancies: Math.max(1, Number(b.vacancies) || 1),
  ...(b.status ? { status: b.status } : {}),
});

function checkSalary(d) {
  if (d.salaryMax && d.salaryMin > d.salaryMax) throw httpError(400, 'Minimum salary cannot be higher than maximum salary.');
}

// Public search with filters
router.get('/', wrap(async (req, res) => {
  const { q, location, type, mode, minSalary, exp, sort = 'new' } = req.query;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 10));
  const filter = { status: 'open' };

  if (q) {
    const r = new RegExp(esc(q), 'i');
    const companyIds = await Company.find({ name: r }).distinct('_id');
    filter.$or = [{ title: r }, { description: r }, { requirements: r }, { company: { $in: companyIds } }];
  }
  if (location) filter.location = new RegExp(esc(location), 'i');
  if (type) filter.type = { $in: String(type).split(',') };
  if (mode) filter.mode = { $in: String(mode).split(',') };
  if (minSalary) filter.salaryMax = { $gte: Number(minSalary) };
  if (exp !== undefined && exp !== '') filter.experience = { $lte: Number(exp) };

  const order = sort === 'salary' ? { salaryMax: -1, createdAt: -1 } : { createdAt: -1 };
  const [jobs, total] = await Promise.all([
    Job.find(filter).populate('company', 'name industry location').sort(order).skip((page - 1) * limit).limit(limit),
    Job.countDocuments(filter),
  ]);
  res.json({ jobs, total, page, pages: Math.ceil(total / limit) });
}));

// Recruiter: my jobs with applicant counts (must be before /:id)
router.get('/mine/list', protect, requireRole('recruiter'), wrap(async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user._id }).sort({ createdAt: -1 }).lean();
  const counts = await Application.aggregate([
    { $match: { job: { $in: jobs.map((j) => j._id) } } },
    { $group: { _id: '$job', n: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  res.json({ jobs: jobs.map((j) => ({ ...j, applicants: map[String(j._id)] || 0 })) });
}));

router.get('/:id', optionalAuth, wrap(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('company');
  if (!job) throw httpError(404, 'This job does not exist or was removed.');
  let application = null;
  if (req.user?.role === 'candidate') application = await Application.findOne({ job: job._id, applicant: req.user._id });
  res.json({ job, application });
}));

router.post('/', protect, requireRole('recruiter'), wrap(async (req, res) => {
  const data = pickJob(req.body);
  checkSalary(data);
  if (!data.requirements.length) throw httpError(400, 'Add at least one required skill.');
  const job = await Job.create({ ...data, company: req.user.company, postedBy: req.user._id });
  res.status(201).json({ job });
}));

router.put('/:id', protect, requireRole('recruiter'), wrap(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, postedBy: req.user._id });
  if (!job) throw httpError(404, 'Job not found.');
  const data = pickJob(req.body);
  checkSalary(data);
  if (!data.requirements.length) throw httpError(400, 'Add at least one required skill.');
  job.set(data);
  await job.save();
  res.json({ job });
}));

router.delete('/:id', protect, requireRole('recruiter'), wrap(async (req, res) => {
  const job = await Job.findOneAndDelete({ _id: req.params.id, postedBy: req.user._id });
  if (!job) throw httpError(404, 'Job not found.');
  await Application.deleteMany({ job: job._id });
  await User.updateMany({ savedJobs: job._id }, { $pull: { savedJobs: job._id } });
  res.json({ message: 'Job deleted.' });
}));

export default router;
