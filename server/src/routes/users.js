import { Router } from 'express';
import multer from 'multer';
import { extractText, getDocumentProxy } from 'unpdf';
import { Job, Resume, Application } from '../models/index.js';
import { protect, requireRole } from '../middleware/auth.js';
import { wrap, httpError, cleanList } from '../utils/helpers.js';
import { publicUser } from '../utils/user.js';

const router = Router();
router.use(protect);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    file.mimetype === 'application/pdf' ? cb(null, true) : cb(httpError(400, 'Resume must be a PDF file.')),
});

router.put('/profile', wrap(async (req, res) => {
  const { name, headline, location, bio, skills } = req.body;
  const u = req.user;
  if (name !== undefined) u.name = name;
  if (headline !== undefined) u.headline = headline;
  if (location !== undefined) u.location = location;
  if (bio !== undefined) u.bio = bio;
  if (skills !== undefined) u.skills = cleanList(skills, 30);
  await u.save();
  res.json({ user: await publicUser(u) });
}));

router.post('/resume', requireRole('candidate'), upload.single('resume'), wrap(async (req, res) => {
  if (!req.file) throw httpError(400, 'Choose a PDF to upload.');
  if (req.file.buffer.subarray(0, 5).toString() !== '%PDF-') throw httpError(400, 'That file is not a valid PDF.');
  let text = '';
  try {
    const doc = await getDocumentProxy(new Uint8Array(req.file.buffer));
    text = (await extractText(doc, { mergePages: true })).text || '';
  } catch {
    throw httpError(422, "We couldn't read that PDF. Export it again and retry.");
  }
  const doc = await Resume.create({
    user: req.user._id,
    filename: req.file.originalname,
    mimetype: 'application/pdf',
    data: req.file.buffer,
    text: text.slice(0, 20000),
  });
  // keep the newest resume plus any version an application still points to; drop the rest
  const inUse = (await Application.distinct('resumeId', { applicant: req.user._id })).filter(Boolean);
  await Resume.deleteMany({ user: req.user._id, _id: { $nin: [doc._id, ...inUse] } });
  req.user.resume = { filename: req.file.originalname, size: req.file.size, uploadedAt: new Date() };
  await req.user.save();
  res.json({
    user: await publicUser(req.user),
    warning: text.trim().length < 50 ? 'This PDF has almost no readable text (it may be a scan). Match scores will be low.' : null,
  });
}));

router.get('/resume', requireRole('candidate'), wrap(async (req, res) => {
  const r = await Resume.findOne({ user: req.user._id }).sort({ createdAt: -1 });
  if (!r) throw httpError(404, 'You have not uploaded a resume yet.');
  res.set({ 'Content-Type': r.mimetype, 'Content-Disposition': `inline; filename="${encodeURIComponent(r.filename)}"` });
  res.send(r.data);
}));

router.get('/saved', wrap(async (req, res) => {
  const jobs = await Job.find({ _id: { $in: req.user.savedJobs } }).populate('company', 'name industry location').sort({ createdAt: -1 });
  res.json({ jobs });
}));

router.post('/saved/:jobId', wrap(async (req, res) => {
  const id = req.params.jobId;
  const has = req.user.savedJobs.some((j) => String(j) === id);
  if (has) req.user.savedJobs.pull(id);
  else {
    if (!(await Job.exists({ _id: id }))) throw httpError(404, 'That job no longer exists.');
    req.user.savedJobs.push(id);
  }
  await req.user.save();
  res.json({ saved: !has, savedJobs: req.user.savedJobs.map(String) });
}));

export default router;
