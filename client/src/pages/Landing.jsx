import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Search, MapPin, ChevronDown } from 'lucide-react';
import { api } from '../lib/api';
import JobRow from '../components/JobRow';
import { CompanyMark, MatchMeter } from '../components/ui';

const STEPS = [
  ['Build your profile', 'Add your skills and upload a PDF resume once. That is your whole application kit.'],
  ['Check your match', 'Every job shows which required skills you already have and which are missing.'],
  ['Apply in one tap', 'Add a short note if you want to. Your resume goes with it.'],
  ['Track the outcome', 'See your application move from applied to shortlisted to hired, with dates.'],
];

const FAQ = [
  ['Is Shortlist free for candidates?', 'Yes. Creating a profile, applying and tracking applications cost nothing.'],
  ['How is the match score calculated?', 'We read the text in your PDF resume and compare it with the skills the recruiter listed. If an AI model is connected we also ask it for a short reasoning. Either way you see exactly which skills matched.'],
  ['Can I withdraw an application?', 'Yes, as long as the recruiter has not responded yet. After that the status is locked so the record stays honest.'],
  ['What does a recruiter see about me?', 'Your name, headline, skills, location, resume and match score for the job you applied to. Nothing about your other applications.'],
  ['How do I post a job?', 'Create a recruiter account with your company name, then post a role in about two minutes. Applicants arrive ranked by match score.'],
];

export default function Landing() {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [loc, setLoc] = useState('');
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState(null);

  useEffect(() => {
    Promise.allSettled([api.get('/stats'), api.get('/jobs', { params: { limit: 6 } })]).then(([s, j]) => {
      if (s.status === 'fulfilled') setStats(s.value.data);
      setJobs(j.status === 'fulfilled' ? j.value.data.jobs : []);
    });
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    if (loc.trim()) p.set('location', loc.trim());
    nav(`/jobs?${p}`);
  };

  const companies = jobs ? [...new Set(jobs.map((j) => j.company?.name).filter(Boolean))] : [];

  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden">
        <div className="wrap grid items-center gap-12 py-14 lg:grid-cols-[1.1fr,0.9fr] lg:py-24">
          <div>
            <h1 className="hero-in text-[clamp(2.75rem,7vw,5.25rem)] font-bold leading-[0.98]" style={{ '--d': '0ms' }}>
              Get on the shortlist.
            </h1>
            <p className="hero-in mt-6 max-w-xl text-lg text-slate" style={{ '--d': '120ms' }}>
              Search roles that fit your skills, see your match score before you apply, and follow every application from applied to hired.
            </p>

            <form onSubmit={submit} className="hero-in mt-8 grid max-w-2xl gap-2 rounded-2xl border border-line bg-white p-2 shadow-[0_10px_30px_-18px_rgba(14,26,58,0.45)] sm:grid-cols-[1.4fr,1fr,auto]" style={{ '--d': '240ms' }}>
              <label className="flex items-center gap-2 rounded-xl px-3">
                <Search size={18} className="shrink-0 text-slate" />
                <span className="sr-only">Job title, skill or company</span>
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Job title, skill or company" className="w-full bg-transparent py-3 text-[15px] outline-none placeholder:text-slate/60" />
              </label>
              <label className="flex items-center gap-2 rounded-xl px-3 sm:border-l sm:border-line">
                <MapPin size={18} className="shrink-0 text-slate" />
                <span className="sr-only">City</span>
                <input value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="City" className="w-full bg-transparent py-3 text-[15px] outline-none placeholder:text-slate/60" />
              </label>
              <button className="btn btn-primary px-6 py-3">Search jobs</button>
            </form>

            <div className="hero-in mt-5 flex flex-wrap items-center gap-2 text-sm text-slate" style={{ '--d': '320ms' }}>
              <span>Try</span>
              {[['React', '/jobs?q=react'], ['Remote', '/jobs?mode=Remote'], ['Internships', '/jobs?type=Internship'], ['Freshers', '/jobs?exp=0']].map(([t, to]) => (
                <Link key={t} to={to} className="chip hover:border-ink hover:text-ink">{t}</Link>
              ))}
            </div>
            {stats && (
              <p className="hero-in mt-6 text-sm text-slate" style={{ '--d': '400ms' }}>
                {stats.openJobs} open roles from {stats.companies} companies are waiting right now.
              </p>
            )}
          </div>

          <PipelineStack />
        </div>
      </section>

      {/* Companies */}
      {companies.length > 0 && (
        <section className="border-y border-line bg-white">
          <div className="wrap flex flex-wrap items-center gap-x-10 gap-y-3 py-6">
            <span className="text-sm text-slate">Hiring right now</span>
            {companies.map((c) => (
              <Link key={c} to={`/jobs?q=${encodeURIComponent(c)}`} className="font-display text-xl font-semibold text-ink/70 hover:text-klein">{c}</Link>
            ))}
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="wrap py-20 lg:py-28">
        <h2 className="max-w-2xl text-4xl font-bold sm:text-5xl">Four steps from searching to a yes.</h2>
        <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
          <span aria-hidden="true" className="absolute left-[19px] top-2 hidden h-[calc(100%-1rem)] w-px bg-line max-md:block" />
          <span aria-hidden="true" className="absolute left-5 right-[12%] top-5 hidden h-px bg-line md:block" />
          {STEPS.map(([title, text], i) => (
            <li key={title} className="relative flex gap-4 md:block">
              <span className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full font-display text-base font-bold ${i === 3 ? 'bg-mark text-ink' : 'bg-ink text-white'}`}>{i + 1}</span>
              <div className="md:mt-5">
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-1.5 text-[15px] text-slate">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Match feature */}
      <section className="bg-mist">
        <div className="wrap grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-24">
          <div>
            <h2 className="text-4xl font-bold sm:text-5xl">Know your fit before you hit apply.</h2>
            <p className="mt-5 max-w-lg text-lg text-slate">
              Skills you already have are marked in yellow on every job. Upload your resume and Shortlist reads it, scores it against the role and tells you in plain words what is missing.
            </p>
            <Link to="/signup" className="btn btn-dark mt-7">Create a free profile</Link>
          </div>
          <div className="rounded-2xl border border-line bg-white p-6 shadow-[0_20px_40px_-28px_rgba(14,26,58,0.5)]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <CompanyMark name="Kiteflow" />
                <div>
                  <p className="font-display text-lg font-semibold">Frontend Engineer</p>
                  <p className="text-sm text-slate">Kiteflow, Bengaluru</p>
                </div>
              </div>
              <span className="chip">Sample</span>
            </div>
            <div className="mt-6"><MatchMeter score={75} /></div>
            <p className="mt-3 text-sm text-slate">Your resume mentions 3 of 4 required skills.</p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {['React', 'Tailwind', 'REST APIs'].map((s) => <span key={s} className="chip chip-mark">{s}</span>)}
              <span className="chip border-dashed text-coral">TypeScript missing</span>
            </div>
          </div>
        </div>
      </section>

      {/* Latest jobs */}
      <section className="wrap py-20 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-4xl font-bold sm:text-5xl">Fresh on the list</h2>
          <Link to="/jobs" className="btn btn-ghost">See all open jobs</Link>
        </div>
        <div className="mt-6 border-t border-line">
          {jobs === null && <p className="py-10 text-slate">Loading jobs…</p>}
          {jobs?.length === 0 && <p className="py-10 text-slate">No jobs to show yet. Recruiters can post the first one in two minutes.</p>}
          {jobs?.map((j) => <JobRow key={j._id} job={j} />)}
        </div>
      </section>

      {/* Recruiters */}
      <section className="bg-ink text-white">
        <div className="wrap grid items-center gap-12 py-20 lg:grid-cols-[1fr,1fr] lg:py-24">
          <div>
            <h2 className="text-4xl font-bold sm:text-5xl">Hiring? Read the best resumes first.</h2>
            <p className="mt-5 max-w-lg text-lg text-white/70">
              Applicants arrive ranked by how well their resume fits your role. Move people through shortlisted, hired or rejected in one click and watch your funnel update.
            </p>
            <ul className="mt-6 space-y-3 text-[15px]">
              {['Post a role in about two minutes', 'Applicants sorted by match score', 'Analytics for applications, shortlist rate and top roles'].map((t) => (
                <li key={t} className="flex items-start gap-3"><Check size={18} className="mt-0.5 shrink-0 text-mark" /> {t}</li>
              ))}
            </ul>
            <Link to="/signup?role=recruiter" className="btn btn-mark mt-8">Start hiring</Link>
          </div>
          <FunnelDemo />
        </div>
      </section>

      {/* Principles */}
      <section className="wrap py-20 lg:py-28">
        <h2 className="max-w-xl text-4xl font-bold sm:text-5xl">Built so nobody has to guess</h2>
        <div className="mt-12 grid gap-10 lg:grid-cols-[1.3fr,1fr]">
          <div className="border-l-4 border-mark pl-6">
            <p className="font-display text-2xl font-medium leading-snug sm:text-3xl">
              Every application has a status, and every status has a date. You always know whether you are waiting, shortlisted or done.
            </p>
          </div>
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold">Scores that explain themselves</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-slate">Your match score comes with the skills that matched and the ones that are missing, so you know what to add before the next application.</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold">Best fit read first</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-slate">Recruiters see applicants ranked by how well their resume fits the role, so strong candidates are not buried in the pile.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line bg-white">
        <div className="wrap grid gap-10 py-20 lg:grid-cols-[0.8fr,1.2fr] lg:py-24">
          <h2 className="text-4xl font-bold sm:text-5xl">Questions, answered</h2>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map(([qn, a]) => (
              <details key={qn} className="group py-5">
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-lg font-medium">
                  {qn}
                  <ChevronDown size={20} className="shrink-0 text-slate transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="wrap grid gap-4 py-16 md:grid-cols-2">
        <div className="rounded-3xl bg-mark p-8 sm:p-10">
          <h3 className="text-3xl font-bold">Looking for work?</h3>
          <p className="mt-2 max-w-sm text-ink/70">Create a profile, upload a resume and apply to your first role today.</p>
          <Link to="/signup" className="btn btn-dark mt-6">Create candidate account</Link>
        </div>
        <div className="rounded-3xl bg-ink p-8 text-white sm:p-10">
          <h3 className="text-3xl font-bold">Hiring a team?</h3>
          <p className="mt-2 max-w-sm text-white/70">Post a role and let the match score sort your inbox.</p>
          <Link to="/signup?role=recruiter" className="btn btn-mark mt-6">Create recruiter account</Link>
        </div>
      </section>
    </>
  );
}

function PipelineStack() {
  const steps = ['Applied', 'Shortlisted', 'Hired'];
  const items = [
    { t: 'Frontend Engineer', c: 'Kiteflow', at: 1, m: 92, d: '120ms' },
    { t: 'Product Designer', c: 'Brightloom Studio', at: 0, m: 78, d: '260ms' },
    { t: 'Data Analyst', c: 'Tidepool Finance', at: 2, m: 85, d: '400ms' },
  ];
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none" aria-hidden="true">
      <div className="space-y-3 lg:pl-8">
        {items.map((it, i) => (
          <div key={it.t} className="hero-in rounded-2xl border border-line bg-white p-4 shadow-[0_14px_30px_-22px_rgba(14,26,58,0.55)]" style={{ '--d': it.d, marginLeft: `${[0, 28, 8][i]}px` }}>
            <div className="flex items-center gap-3">
              <CompanyMark name={it.c} size={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-semibold">{it.t}</p>
                <p className="truncate text-xs text-slate">{it.c}</p>
              </div>
              <span className="font-display text-lg font-bold text-mint">{it.m}%</span>
            </div>
            <div className="mt-4 flex items-center">
              {steps.map((s, k) => (
                <div key={s} className="flex flex-1 items-center last:flex-none">
                  <span className={`grid h-6 w-6 place-items-center rounded-full text-[10px] ${k <= it.at ? (k === it.at && it.at > 0 ? 'bg-mark text-ink' : 'bg-ink text-white') : 'bg-mist text-slate'}`}>
                    {k <= it.at ? <Check size={13} strokeWidth={3} /> : k + 1}
                  </span>
                  {k < 2 && <span className={`mx-1 h-0.5 flex-1 ${k < it.at ? 'bg-ink' : 'bg-line'}`} />}
                </div>
              ))}
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-slate">{steps.map((s) => <span key={s}>{s}</span>)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FunnelDemo() {
  const rows = [['Applied', 100, 'bg-white/90'], ['Shortlisted', 46, 'bg-mark'], ['Hired', 14, 'bg-[#5fe0b0]']];
  const bars = [3, 5, 4, 8, 6, 9, 12, 10, 14, 11, 16, 13, 18, 15];
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6" aria-hidden="true">
      <p className="text-sm text-white/60">Applications, last 14 days (sample data)</p>
      <div className="mt-4 flex h-28 items-end gap-1.5">
        {bars.map((b, i) => <span key={i} className="flex-1 rounded-t bg-klein" style={{ height: `${(b / 18) * 100}%` }} />)}
      </div>
      <div className="mt-7 space-y-3">
        {rows.map(([l, w, c]) => (
          <div key={l} className="flex items-center gap-3 text-sm">
            <span className="w-24 text-white/70">{l}</span>
            <div className="h-3 flex-1 rounded-full bg-white/10"><div className={`h-full rounded-full ${c}`} style={{ width: `${w}%` }} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
