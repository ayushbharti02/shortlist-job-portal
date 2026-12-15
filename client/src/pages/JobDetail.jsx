import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Bookmark, MapPin, Briefcase, Clock, Users } from 'lucide-react';
import { api, errMsg } from '../lib/api';
import { notify } from '../store';
import { useSaved } from '../lib/useSaved';
import { salary, timeAgo, norm } from '../lib/format';
import { CompanyMark, MatchMeter, PageLoader, Spinner, StatusPill, EmptyState } from '../components/ui';

export default function JobDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const loc = useLocation();
  const dispatch = useDispatch();
  const { saved, toggle, user } = useSaved();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setData(null);
    setError('');
    api.get(`/jobs/${id}`).then(({ data: d }) => setData(d)).catch((e) => setError(errMsg(e)));
  }, [id, user?._id]);

  if (error) return <div className="wrap py-16"><EmptyState title="We couldn't open this job" action={<Link to="/jobs" className="btn btn-dark">Back to jobs</Link>}>{error}</EmptyState></div>;
  if (!data) return <PageLoader />;

  const { job, application } = data;
  const mine = new Set((user?.skills || []).map(norm));
  const isSaved = saved.has(job._id);
  const closed = job.status !== 'open';

  const apply = async () => {
    setBusy(true);
    try {
      const { data: d } = await api.post(`/applications/${job._id}`, { coverNote: note });
      setData((p) => ({ ...p, application: d.application }));
      dispatch(notify('Application sent. Good luck.'));
    } catch (e) {
      dispatch(notify(errMsg(e), 'error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="wrap py-10 lg:py-14">
      <Link to="/jobs" className="text-sm text-slate hover:text-ink">Back to all jobs</Link>

      <div className="mt-6 grid gap-12 lg:grid-cols-[1fr,360px]">
        <div>
          <div className="flex items-start gap-4">
            <CompanyMark name={job.company?.name} size={60} />
            <div>
              <h1 className="text-3xl font-bold sm:text-5xl">{job.title}</h1>
              <p className="mt-2 text-lg text-slate">{job.company?.name}</p>
            </div>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-line py-6 sm:grid-cols-4">
            <Fact icon={MapPin} label="Location" value={job.location} />
            <Fact icon={Briefcase} label="Type" value={`${job.type}, ${job.mode}`} />
            <Fact icon={Clock} label="Experience" value={job.experience ? `${job.experience}+ years` : 'Freshers welcome'} />
            <Fact icon={Users} label="Openings" value={job.vacancies} />
          </dl>

          <h2 className="mt-10 text-2xl font-semibold">Skills required</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {job.requirements.map((r) => <span key={r} className={`chip text-sm ${mine.has(norm(r)) ? 'chip-mark' : ''}`}>{r}</span>)}
          </div>
          {user?.role === 'candidate' && <p className="mt-2 text-xs text-slate">Skills in yellow are already on your profile.</p>}

          <h2 className="mt-10 text-2xl font-semibold">About the role</h2>
          <p className="mt-3 max-w-2xl whitespace-pre-line text-[16px] leading-relaxed text-ink/90">{job.description}</p>

          {job.company?.about && (
            <>
              <h2 className="mt-10 text-2xl font-semibold">About {job.company.name}</h2>
              <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-ink/90">{job.company.about}</p>
              <p className="mt-2 text-sm text-slate">{[job.company.industry, job.company.size && `${job.company.size} people`].filter(Boolean).join(', ')}</p>
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-6">
            <p className="font-display text-3xl font-bold">{salary(job)}</p>
            <p className="mt-1 text-sm text-slate">Posted {timeAgo(job.createdAt)}</p>

            <div className="mt-6">
              {closed ? (
                <p className="rounded-lg bg-mist p-3 text-sm text-slate">This job is closed to new applications.</p>
              ) : application ? (
                <ApplicationResult a={application} />
              ) : !user ? (
                <button className="btn btn-primary w-full" onClick={() => nav('/login', { state: { from: loc.pathname } })}>Log in to apply</button>
              ) : user.role === 'recruiter' ? (
                <p className="rounded-lg bg-mist p-3 text-sm text-slate">Recruiter accounts can't apply. Use a candidate account to try the flow.</p>
              ) : !user.resume ? (
                <div className="rounded-lg bg-mark/40 p-4 text-sm">
                  <p className="font-medium">Add your resume first</p>
                  <p className="mt-1 text-ink/70">We score it against this job when you apply.</p>
                  <Link to="/dashboard?tab=profile" className="btn btn-dark btn-sm mt-3">Upload resume</Link>
                </div>
              ) : (
                <>
                  <label className="label" htmlFor="note">Note to the recruiter (optional)</label>
                  <textarea id="note" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} className="input resize-none" placeholder="Why are you a good fit?" />
                  <button className="btn btn-primary mt-3 w-full" onClick={apply} disabled={busy}>{busy ? <><Spinner /> Scoring your resume</> : 'Apply with my resume'}</button>
                </>
              )}
            </div>

            <button onClick={() => toggle(job._id)} aria-pressed={isSaved} className="btn btn-ghost mt-3 w-full">
              <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved' : 'Save for later'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Fact({ icon: Icon, label, value }) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs text-slate"><Icon size={14} /> {label}</dt>
      <dd className="mt-1 font-medium">{value}</dd>
    </div>
  );
}

function ApplicationResult({ a }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">You applied</p>
        <StatusPill status={a.status} forCandidate />
      </div>
      <div className="mt-4"><MatchMeter score={a.matchScore} /></div>
      <p className="mt-3 text-sm text-slate">{a.matchReason}</p>
      {a.missing?.length > 0 && <p className="mt-2 text-sm"><span className="font-medium">Worth adding:</span> {a.missing.join(', ')}</p>}
      <Link to="/dashboard" className="btn btn-ghost btn-sm mt-4 w-full">Track in my dashboard</Link>
    </div>
  );
}
