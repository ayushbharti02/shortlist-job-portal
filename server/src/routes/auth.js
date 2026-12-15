import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User, Company } from '../models/index.js';
import { protect, sign } from '../middleware/auth.js';
import { wrap, httpError } from '../utils/helpers.js';
import { publicUser } from '../utils/user.js';

const router = Router();

router.post('/register', wrap(async (req, res) => {
  const { name, email, password, role, companyName } = req.body;
  if (!['candidate', 'recruiter'].includes(role)) throw httpError(400, 'Choose whether you are looking for work or hiring.');
  if (!password || password.length < 6) throw httpError(400, 'Password must be at least 6 characters.');
  if (role === 'recruiter' && !companyName?.trim()) throw httpError(400, 'Enter your company name.');
  if (await User.exists({ email: String(email).toLowerCase().trim() })) throw httpError(409, 'An account with this email already exists. Log in instead.');

  const user = await User.create({ name, email, role, password: await bcrypt.hash(password, 10) });
  if (role === 'recruiter') {
    try {
      const company = await Company.create({ name: companyName, owner: user._id });
      user.company = company._id;
      await user.save();
    } catch (err) {
      await User.deleteOne({ _id: user._id }).catch(console.error); // roll back so the email is not left half-registered
      throw err;
    }
  }
  res.status(201).json({ token: sign(user._id), user: await publicUser(user) });
}));

router.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase().trim() }).select('+password');
  if (!user || !(await bcrypt.compare(password || '', user.password))) {
    throw httpError(401, 'Email or password is incorrect.');
  }
  res.json({ token: sign(user._id), user: await publicUser(user) });
}));

router.get('/me', protect, wrap(async (req, res) => {
  res.json({ user: await publicUser(req.user) });
}));

export default router;
