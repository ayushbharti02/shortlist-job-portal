import { Router } from 'express';
import { Application, Job, Resume, APP_STATUSES } from '../models/index.js';
import { protect, requireRole } from '../middleware/auth.js';
import { wrap, httpError } from '../utils/helpers.js';
import { scoreResume } from '../services/matchScore.js';

const router = Router();
router.use(protect);

router.post('/:jobId', requireRole('candidate'), wrap(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job || job.status !== 'open') throw httpError(404, 'This job is no longer accepting applications.');
  const resume = await Resume.findOne({ user: req.user._id }).sort({ createdAt: -1 }).select('text');
  if (!resume) throw httpError(400, 'Upload your resume in your profile before applying.');
  if (await Application.exists({ job: job._id, applicant: req.user._id })) throw httpError(409, 'You already applied to this job.');

  const result = await scoreResume(resume.text, job);
  const application = await Application.create({
    job: job._id,
    applicant: req.user._id,
    resumeId: resume._id,
    coverNote: String(req.body.coverNote || '').slice(0, 1000),
    matchScore: result.score,
    matchReason: result.reason,
    matched: result.matched,
    missing: result.missing,
    history: [{ status: 'applied' }],
  });
  res.status(201).json({ application });
}));

router.get('/mine', requireRole('candidate'), wrap(async (req, res) => {
  const applications = await Application.find({ applicant: req.user._id })
    .populate({ path: 'job', select: 'title location type mode status company', populate: { path: 'company', select: 'name' } })
    .sort({ updatedAt: -1 });
  res.json({ applications: applications.filter((a) => a.job) });
}));

router.get('/job/:jobId', requireRole('recruiter'), wrap(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.jobId, postedBy: req.user._id });
  if (!job) throw httpError(404, 'Job not found.');
  const applications = await Application.find({ job: job._id })
    .populate('applicant', 'name email headline location skills')
    .sort({ matchScore: -1, createdAt: -1 });
  res.json({ applications });
}));

router.patch('/:id/status', requireRole('recruiter'), wrap(async (req, res) => {
  const { status } = req.body;
  if (!APP_STATUSES.includes(status)) throw httpError(400, 'Choose a valid status.');
  const app = await Application.findById(req.params.id).populate('job', 'postedBy');
  if (!app || !app.job || String(app.job.postedBy) !== String(req.user._id)) throw httpError(404, 'Application not found.');
  if (app.status !== status) {
    app.status = status;
    app.history.push({ status });
    await app.save();
  }
  res.json({ application: { _id: app._id, status: app.status, history: app.history } });
}));

router.get('/:id/resume', wrap(async (req, res) => {
  const app = await Application.findById(req.params.id).populate('job', 'postedBy');
  if (!app) throw httpError(404, 'Application not found.');
  const isOwner = String(app.applicant) === String(req.user._id);
  const isRecruiter = String(app.job?.postedBy) === String(req.user._id);
  if (!isOwner && !isRecruiter) throw httpError(403, 'You cannot view this resume.');
  let r = app.resumeId ? await Resume.findById(app.resumeId) : null;
  if (!r) r = await Resume.findOne({ user: app.applicant }).sort({ createdAt: -1 });
  if (!r) throw httpError(404, 'This candidate has no resume file on record.');
  res.set({ 'Content-Type': r.mimetype, 'Content-Disposition': `inline; filename="${encodeURIComponent(r.filename)}"` });
  res.send(r.data);
}));

router.delete('/:id', requireRole('candidate'), wrap(async (req, res) => {
  const app = await Application.findOne({ _id: req.params.id, applicant: req.user._id });
  if (!app) throw httpError(404, 'Application not found.');
  if (app.status !== 'applied') throw httpError(400, 'You can only withdraw before the recruiter responds.');
  await app.deleteOne();
  res.json({ message: 'Application withdrawn.' });
}));

export default router;
