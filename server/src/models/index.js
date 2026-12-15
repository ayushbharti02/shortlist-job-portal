import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const ref = (to, extra = {}) => ({ type: Schema.Types.ObjectId, ref: to, ...extra });

export const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract'];
export const WORK_MODES = ['Onsite', 'Hybrid', 'Remote'];
export const APP_STATUSES = ['applied', 'shortlisted', 'hired', 'rejected'];

const userSchema = new Schema(
  {
    name: { type: String, required: [true, 'Name is required.'], trim: true, maxlength: [80, 'Name is too long.'] },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Enter a valid email address.'],
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['candidate', 'recruiter'], required: true },
    headline: { type: String, trim: true, maxlength: 120, default: '' },
    location: { type: String, trim: true, default: '' },
    bio: { type: String, maxlength: 600, default: '' },
    skills: [{ type: String, trim: true }],
    savedJobs: [ref('Job')],
    resume: {
      type: new Schema({ filename: String, size: Number, uploadedAt: Date }, { _id: false }),
      default: null,
    },
    company: ref('Company'),
  },
  { timestamps: true }
);

const resumeSchema = new Schema(
  {
    user: ref('User', { required: true, index: true }),
    filename: String,
    mimetype: String,
    data: Buffer,
    text: { type: String, default: '' },
  },
  { timestamps: true }
);

const companySchema = new Schema(
  {
    name: { type: String, required: [true, 'Company name is required.'], trim: true, maxlength: 80 },
    website: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    industry: { type: String, trim: true, default: '' },
    size: { type: String, trim: true, default: '' },
    about: { type: String, maxlength: 1000, default: '' },
    owner: ref('User', { required: true }),
  },
  { timestamps: true }
);

const jobSchema = new Schema(
  {
    title: { type: String, required: [true, 'Job title is required.'], trim: true, maxlength: 100 },
    description: { type: String, required: [true, 'Add a job description.'], maxlength: 6000 },
    requirements: [{ type: String, trim: true }],
    salaryMin: { type: Number, min: [0, 'Salary cannot be negative.'], default: 0 },
    salaryMax: { type: Number, min: [0, 'Salary cannot be negative.'], default: 0 },
    location: { type: String, required: [true, 'Location is required.'], trim: true },
    type: { type: String, enum: { values: JOB_TYPES, message: 'Pick a valid job type.' }, required: true },
    mode: { type: String, enum: { values: WORK_MODES, message: 'Pick a valid work mode.' }, required: true },
    experience: { type: Number, min: 0, max: 40, default: 0 },
    vacancies: { type: Number, min: 1, default: 1 },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    company: ref('Company', { required: true }),
    postedBy: ref('User', { required: true }),
  },
  { timestamps: true }
);
jobSchema.index({ status: 1, createdAt: -1 });

const applicationSchema = new Schema(
  {
    job: ref('Job', { required: true }),
    applicant: ref('User', { required: true }),
    status: { type: String, enum: APP_STATUSES, default: 'applied' },
    resumeId: ref('Resume'),
    coverNote: { type: String, maxlength: 1000, default: '' },
    matchScore: { type: Number, min: 0, max: 100, default: 0 },
    matchReason: { type: String, default: '' },
    matched: [String],
    missing: [String],
    history: [new Schema({ status: String, at: { type: Date, default: Date.now } }, { _id: false })],
  },
  { timestamps: true }
);
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

export const User = model('User', userSchema);
export const Resume = model('Resume', resumeSchema);
export const Company = model('Company', companySchema);
export const Job = model('Job', jobSchema);
export const Application = model('Application', applicationSchema);
