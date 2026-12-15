import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

export const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

async function readUser(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(id);
  } catch {
    return null;
  }
}

export const protect = async (req, res, next) => {
  try {
    const user = await readUser(req);
    if (!user) return res.status(401).json({ message: 'Please log in to continue.' });
    req.user = user;
    next();
  } catch (e) {
    next(e);
  }
};

export const optionalAuth = async (req, _res, next) => {
  try {
    req.user = await readUser(req);
    next();
  } catch (e) {
    next(e);
  }
};

export const requireRole = (role) => (req, res, next) =>
  req.user?.role === role ? next() : res.status(403).json({ message: `Only ${role}s can do this.` });
