# Shortlist

A MERN job portal where candidates see a **match score before they apply** and track every application from applied to hired, and recruiters get **ranked applicants and hiring analytics**.

**Stack:** MongoDB, Express, React (Vite), Node.js, Tailwind CSS, Redux Toolkit, Recharts.

## Live Links
- **Live App:** [shortlist-jobportal.vercel.app](https://shortlist-jobportal.vercel.app)
- **Backend API (Health Check):** [shortlist-job-portal.onrender.com/api/health](https://shortlist-job-portal.onrender.com/api/health)

## Features

**Candidates**
- Search with filters: keyword, city, job type, work mode, minimum salary, experience, sort
- Skills on your profile are highlighted in yellow on every job
- Upload a PDF resume once; each application is scored against the job's required skills
- Application board: Applied, Shortlisted, Hired, Not selected, with dated history
- Saved jobs, profile completeness, withdraw an application before it is reviewed

**Recruiters**
- Create a company profile at signup, post / edit / close / delete jobs
- Applicants ranked by match score, with resume download and one-click status changes
- Analytics: applications over 14 days, hiring funnel, applicants per job, shortlist rate, average match

**Match score:** a built-in keyword matcher always runs (no API key needed). If `OPENROUTER_API_KEY` is set, an AI model adds a short written reason and the score. If the AI call fails, the app silently falls back to the keyword score.

## Run locally

Requirements: Node 18.11 or newer, and a MongoDB database (a free MongoDB Atlas cluster works).

```bash
# 1. API
cd server
cp .env.example .env        # fill MONGO_URI and JWT_SECRET
npm install
npm run seed                # optional: demo companies, jobs and applicants
npm run dev                 # http://localhost:8000

# 2. Web app (new terminal)
cd client
cp .env.example .env        # VITE_API_URL=http://localhost:8000
npm install
npm run dev                 # http://localhost:5173
```

Generate a `JWT_SECRET`:
`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

**Demo logins after seeding** (password `demo1234`): `candidate@demo.com` and `recruiter@demo.com`.
`npm run seed` wipes the database it points to, so never run it against data you care about.

## Deploy: Render (API) + Vercel (web)

1. **MongoDB Atlas:** Network Access, allow `0.0.0.0/0` (Render IPs change). Copy your connection string with a database name.
2. **Render:** New Web Service from your GitHub repo.
   Root directory `server`, build `npm install`, start `npm start`.
   Environment: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (fill after step 3), optional `OPENROUTER_API_KEY`.
   (`render.yaml` in the repo root does the same as a Blueprint.)
3. **Vercel:** Import the repo, root directory `client`, framework Vite.
   Environment: `VITE_API_URL=https://YOUR-API.onrender.com` (no trailing slash). `vercel.json` already handles page refreshes on deep links.
4. Go back to Render and set `CLIENT_URL` to your Vercel URL (no trailing slash, comma separate multiple origins), then redeploy.
5. Optional: run `npm run seed` locally with the Atlas `MONGO_URI` to fill the live site with demo data.

Notes: Render's free tier sleeps after inactivity, so the first request can take about 30 seconds. Login uses a JWT in `Authorization: Bearer` (stored in localStorage) rather than cookies, so it works across the two domains without third-party cookie problems.

## Design

Cool chalk and midnight navy, a cobalt primary and a highlighter yellow reserved for one job: marking skills you match. Type is Bricolage Grotesque for headings and Geist for text.

## Project structure

```
server/src
  models/        User, Company, Job, Application, Resume
  routes/        auth, users, jobs, applications, companies, analytics
  services/      matchScore.js (keyword + optional AI)
  seed.js        demo data
client/src
  pages/         Landing, Jobs, JobDetail, Auth, CandidateDashboard, recruiter/*
  components/    Navbar, Footer, JobRow, ui (shared pieces)
  store.js       Redux: auth and toasts
```

## Known limits and next steps

- Resumes are stored in MongoDB (max 2 MB, PDF only) to avoid extra services. For many users, move them to S3 or Cloudinary.
- Scanned (image only) PDFs have no readable text and will score low.
- No email verification or password reset yet. No email notifications on status changes.
- Possible additions: company pages, job alerts, recruiter notes on applicants, tests with Vitest and Supertest.

