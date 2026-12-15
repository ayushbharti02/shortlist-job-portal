import { Router } from 'express';
import { Job, Application } from '../models/index.js';
import { protect, requireRole } from '../middleware/auth.js';
import { wrap } from '../utils/helpers.js';

const router = Router();

router.get('/recruiter', protect, requireRole('recruiter'), wrap(async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user._id }).select('title status').lean();
  const ids = jobs.map((j) => j._id);
  const apps = await Application.find({ job: { $in: ids } }).select('job status matchScore createdAt').lean();

  const count = (s) => apps.filter((a) => a.status === s).length;
  const shortlisted = count('shortlisted') + count('hired');
  const avgMatch = apps.length ? Math.round(apps.reduce((n, a) => n + a.matchScore, 0) / apps.length) : 0;

  const days = 14;
  const timeline = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (days - 1 - i));
    return { date: d.toISOString().slice(0, 10), count: 0 };
  });
  for (const a of apps) {
    const key = new Date(a.createdAt).toISOString().slice(0, 10);
    const slot = timeline.find((t) => t.date === key);
    if (slot) slot.count += 1;
  }

  const perJob = {};
  for (const a of apps) perJob[a.job] = (perJob[a.job] || 0) + 1;
  const byJob = jobs
    .map((j) => ({ title: j.title.length > 22 ? `${j.title.slice(0, 21)}…` : j.title, count: perJob[j._id] || 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  res.json({
    kpis: {
      openJobs: jobs.filter((j) => j.status === 'open').length,
      totalApplications: apps.length,
      shortlistRate: apps.length ? Math.round((shortlisted / apps.length) * 100) : 0,
      avgMatch,
    },
    timeline,
    funnel: [
      { status: 'applied', count: apps.length },
      { status: 'shortlisted', count: shortlisted },
      { status: 'hired', count: count('hired') },
      { status: 'rejected', count: count('rejected') },
    ],
    byJob,
  });
}));

export default router;
