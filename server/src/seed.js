import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User, Company, Job, Application, Resume } from './models/index.js';

if (!process.env.MONGO_URI) {
  console.error('Set MONGO_URI in .env first.');
  process.exit(1);
}
await mongoose.connect(process.env.MONGO_URI);
console.log('Clearing old data and seeding demo content...');
await Promise.all([User, Company, Job, Application, Resume].map((m) => m.deleteMany({})));

const pw = await bcrypt.hash('demo1234', 10);
const L = 100000;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const daysAgo = (n, h = 10) => new Date(Date.now() - n * 864e5 - h * 36e5);

const companyData = [
  { name: 'Kiteflow', industry: 'Logistics software', location: 'Bengaluru', size: '120 to 300', about: 'We build routing software for last-mile delivery teams across India.' },
  { name: 'Paperplane Health', industry: 'Healthtech', location: 'Gurugram', size: '50 to 120', about: 'Appointment and records tools for small clinics.' },
  { name: 'Tidepool Finance', industry: 'Fintech', location: 'Mumbai', size: '300 to 800', about: 'Payments infrastructure for marketplaces and creators.' },
  { name: 'Lantern Learning', industry: 'Edtech', location: 'Noida', size: '50 to 120', about: 'Live and self-paced courses for working professionals.' },
  { name: 'Orbit Freight', industry: 'Supply chain', location: 'Pune', size: '120 to 300', about: 'Freight visibility and warehouse analytics.' },
  { name: 'Brightloom Studio', industry: 'Design and brand', location: 'Remote', size: '10 to 50', about: 'A small product design studio working with early-stage startups.' },
];

const recruiters = [];
const companies = [];
for (let i = 0; i < companyData.length; i++) {
  const r = await User.create({
    name: i === 0 ? 'Demo Recruiter' : `${companyData[i].name} Hiring`,
    email: i === 0 ? 'recruiter@demo.com' : `hiring${i}@demo.com`,
    password: pw,
    role: 'recruiter',
  });
  const c = await Company.create({ ...companyData[i], website: `https://${companyData[i].name.toLowerCase().replace(/\s/g, '')}.example`, owner: r._id });
  r.company = c._id;
  await r.save();
  recruiters.push(r);
  companies.push(c);
}

const jobSeeds = [
  [0, 'Frontend Engineer', ['React', 'TypeScript', 'Tailwind', 'REST APIs'], 12, 20, 'Bengaluru', 'Full-time', 'Hybrid', 2],
  [0, 'Backend Engineer (Node.js)', ['Node.js', 'MongoDB', 'Express', 'Docker'], 14, 24, 'Bengaluru', 'Full-time', 'Hybrid', 3],
  [0, 'Product Design Intern', ['Figma', 'Prototyping', 'User research'], 3, 4, 'Remote', 'Internship', 'Remote', 0],
  [1, 'Full Stack Developer', ['React', 'Node.js', 'MongoDB', 'JavaScript'], 10, 18, 'Gurugram', 'Full-time', 'Onsite', 1],
  [1, 'QA Engineer', ['Selenium', 'Test cases', 'API testing', 'Postman'], 6, 10, 'Gurugram', 'Full-time', 'Onsite', 2],
  [2, 'Senior Data Analyst', ['SQL', 'Python', 'Tableau', 'Statistics'], 18, 30, 'Mumbai', 'Full-time', 'Hybrid', 4],
  [2, 'Payments Backend Engineer', ['Java', 'Spring Boot', 'PostgreSQL', 'Kafka'], 22, 38, 'Mumbai', 'Full-time', 'Hybrid', 5],
  [2, 'Risk Analyst', ['Excel', 'SQL', 'Risk modelling'], 8, 14, 'Mumbai', 'Full-time', 'Onsite', 2],
  [3, 'Content Designer', ['Copywriting', 'Instructional design', 'Figma'], 6, 11, 'Noida', 'Full-time', 'Hybrid', 2],
  [3, 'React Developer', ['React', 'Redux', 'JavaScript', 'CSS'], 8, 14, 'Noida', 'Full-time', 'Hybrid', 1],
  [3, 'Campus Ambassador', ['Communication', 'Social media', 'Event planning'], 1, 2, 'Remote', 'Part-time', 'Remote', 0],
  [4, 'DevOps Engineer', ['AWS', 'Docker', 'Kubernetes', 'CI/CD'], 16, 28, 'Pune', 'Full-time', 'Onsite', 4],
  [4, 'Operations Analyst', ['Excel', 'SQL', 'Power BI'], 7, 12, 'Pune', 'Full-time', 'Onsite', 1],
  [5, 'Brand Designer', ['Figma', 'Illustration', 'Typography', 'Branding'], 9, 16, 'Remote', 'Contract', 'Remote', 3],
  [5, 'UI Developer', ['HTML', 'CSS', 'JavaScript', 'React'], 7, 13, 'Remote', 'Full-time', 'Remote', 1],
  [5, 'UX Researcher', ['User research', 'Interviews', 'Figma', 'Synthesis'], 10, 17, 'Remote', 'Full-time', 'Remote', 3],
];

const jobs = [];
for (const [ci, title, reqs, min, max, location, type, mode, exp] of jobSeeds) {
  jobs.push(
    await Job.create({
      title,
      description: `${companies[ci].name} is hiring a ${title}.\n\nWhat you will do\nWork with a small, senior team and ship features that customers use every week. You will own projects end to end, from the first conversation to the release.\n\nWhat we look for\nHands-on experience with ${reqs.slice(0, 3).join(', ')}. Clear writing and a habit of asking why. ${exp ? `${exp}+ years of experience.` : 'Freshers are welcome to apply.'}\n\nWhat you get\nA competitive salary, flexible hours, a learning budget and a team that reviews your work kindly.`,
      requirements: reqs,
      salaryMin: min * L,
      salaryMax: max * L,
      location,
      type,
      mode,
      experience: exp,
      vacancies: pick([1, 1, 2, 3]),
      company: companies[ci]._id,
      postedBy: recruiters[ci]._id,
      createdAt: daysAgo(Math.floor(Math.random() * 20), Math.floor(Math.random() * 20)),
    })
  );
}

await User.create({
  name: 'Demo Candidate',
  email: 'candidate@demo.com',
  password: pw,
  role: 'candidate',
  headline: 'Frontend developer, 1 year of experience',
  location: 'Noida',
  skills: ['React', 'JavaScript', 'CSS', 'HTML', 'Redux'],
});

const names = ['Aarav Mehta', 'Diya Nair', 'Kabir Sethi', 'Isha Rao', 'Rohan Das', 'Meera Iyer', 'Arjun Khanna', 'Sana Qureshi', 'Vikram Joshi', 'Tanya Bose', 'Neel Shah', 'Anaya Verma'];
const candidates = [];
for (let i = 0; i < names.length; i++) {
  candidates.push(
    await User.create({
      name: names[i],
      email: `person${i + 1}@demo.com`,
      password: pw,
      role: 'candidate',
      headline: pick(['Full stack developer', 'Data analyst', 'Designer', 'QA engineer', 'Operations associate']),
      location: pick(['Delhi', 'Pune', 'Bengaluru', 'Mumbai', 'Noida']),
      skills: pick([['React', 'Node.js', 'MongoDB'], ['SQL', 'Python', 'Excel'], ['Figma', 'Prototyping'], ['Docker', 'AWS']]),
    })
  );
}

const flow = { applied: ['applied'], shortlisted: ['applied', 'shortlisted'], hired: ['applied', 'shortlisted', 'hired'], rejected: ['applied', 'rejected'] };
const weights = ['applied', 'applied', 'applied', 'shortlisted', 'shortlisted', 'hired', 'rejected', 'rejected'];
const docs = [];
for (const job of jobs) {
  const n = 2 + Math.floor(Math.random() * 6);
  const pool = [...candidates].sort(() => Math.random() - 0.5).slice(0, Math.min(n, candidates.length));
  for (const cand of pool) {
    const status = pick(weights);
    const k = Math.floor(Math.random() * job.requirements.length) + 1;
    const matched = job.requirements.slice(0, k);
    const when = daysAgo(Math.floor(Math.random() * 13), Math.floor(Math.random() * 20));
    docs.push({
      job: job._id,
      applicant: cand._id,
      status,
      coverNote: 'Excited about this role and the team.',
      matchScore: Math.round((k / job.requirements.length) * 70 + Math.random() * 30),
      matchReason: `Your resume mentions ${k} of ${job.requirements.length} required skills.`,
      matched,
      missing: job.requirements.slice(k),
      history: flow[status].map((s, i) => ({ status: s, at: new Date(when.getTime() + i * 36e5 * 20) })),
      createdAt: when,
    });
  }
}
await Application.insertMany(docs);

console.log(`Seeded ${companies.length} companies, ${jobs.length} jobs, ${docs.length} applications.`);
console.log('Demo logins (password demo1234): candidate@demo.com, recruiter@demo.com');
await mongoose.disconnect();
