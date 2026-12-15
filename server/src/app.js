import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { User, Company, Job, Application } from './models/index.js';
import auth from './routes/auth.js';
import users from './routes/users.js';
import jobs from './routes/jobs.js';
import applications from './routes/applications.js';
import companies from './routes/companies.js';
import analytics from './routes/analytics.js';
import { wrap, notFound, errorHandler } from './utils/helpers.js';

const app = express();
app.set('trust proxy', 1);

const allowed = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: (origin, cb) => (!origin || allowed.includes(origin) ? cb(null, true) : cb(new Error('Not allowed by CORS'))) }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/stats', wrap(async (_req, res) => {
  const [openJobs, companiesCount, candidates, applicationsCount] = await Promise.all([
    Job.countDocuments({ status: 'open' }),
    Company.countDocuments(),
    User.countDocuments({ role: 'candidate' }),
    Application.countDocuments(),
  ]);
  res.json({ openJobs, companies: companiesCount, candidates, applications: applicationsCount });
}));

app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false }), auth);
app.use('/api/users', users);
app.use('/api/jobs', jobs);
app.use('/api/applications', applications);
app.use('/api/companies', companies);
app.use('/api/analytics', analytics);

app.use(notFound);
app.use(errorHandler);

export default app;
