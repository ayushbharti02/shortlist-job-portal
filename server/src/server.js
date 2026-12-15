import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import { Resume } from './models/index.js';

const { MONGO_URI, JWT_SECRET, PORT = 8000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) {
  console.error('Missing MONGO_URI or JWT_SECRET. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

try {
  await mongoose.connect(MONGO_URI);
  console.log('MongoDB connected');
  // Older databases have a unique index on resumes.user; this drops it and builds the plain one.
  await Resume.syncIndexes().catch((e) => console.warn('Resume index sync skipped:', e.message));
  app.listen(PORT, () => console.log(`API listening on port ${PORT}`));
} catch (err) {
  console.error('Could not connect to MongoDB:', err.message);
  process.exit(1);
}
