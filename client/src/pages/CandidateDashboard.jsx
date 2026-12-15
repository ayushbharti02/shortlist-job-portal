import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FileText, Upload } from 'lucide-react';
import { api, errMsg, downloadResume } from '../lib/api';
import { notify, setUser } from '../store';
import { fmtDate } from '../lib/format';
import JobRow from '../components/JobRow';
import { EmptyState, Field, MatchMeter, PageLoader, SkillsInput, Spinner, StatusPill } from '../components/ui';

const TABS = [['applications', 'Applications'], ['saved', 'Saved jobs'], ['profile', 'Profile']];
const COLS = [
  ['applied', 'Applied', 'border-slate'],
  ['shortlisted', 'Shortlisted', 'border-klein'],
  ['hired', 'Hired', 'border-mint'],
  ['rejected', 'Not selected', 'border-coral'],
];

export default function CandidateDashboard() {
  const user = useSelector((s) => s.auth.user);
  const [sp, setSp] = useSearchParams();
  const tab = TABS.some(([k]) => k === sp.get('tab')) ? sp.get('tab') : 'applications';

  const checks = [user.headline, user.location, user.bio, user.skills?.length >= 3, user.resume];
  const pct = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  return (
    <div className="wrap py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold sm:text-5xl">Hi {user.name.split(' ')[0]}</h1>
          <p className="mt-2 text-slate">Here is where every application stands.</p>
        </div>
        {pct < 100 && (
          <button onClick={() => setSp({ tab: 'profile' })} className="w-full max-w-xs rounded-xl border border-line bg-white p-4 text-left sm:w-auto">
            <span className="text-sm font-medium">Profile {pct}% complete</span>
            <span className="mt-2 block h-1.5 rounded-full bg-mist"><span className="block h-full rounded-full bg-mark" style={{ width: `${pct}%` }} /></span>
            <span className="mt-2 block text-xs text-slate">Finish it to get better match scores.</span>
          </button>
        )}
      </div>

      <div className="mt-8 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {TABS.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setSp(k === 'applications' ? {} : { tab: k })}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${tab === k ? 'border-ink text-ink' : 'border-transparent text-slate hover:text-ink'}`}>{l}</button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'applications' && <Applications />}
        {tab === 'saved' && <Saved />}
        {tab === 'profile' && <Profile />}
      </div>
    </div>
  );
}

function Applications() {
  const dispatch = useDispatch();
  const [apps, setApps] = useState(null);
  const load = () => api.get('/applications/mine').then(({ data }) => setApps(data.applications)).catch((e) => { dispatch(notify(errMsg(e), 'error')); setApps([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const withdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    try { await api.delete(`/applications/${id}`); setApps((a) => a.filter((x) => x._id !== id)); dispatch(notify('Application withdrawn.')); }
    catch (e) { dispatch(notify(errMsg(e), 'error')); }
  };

  if (!apps) return <PageLoader />;
  if (!apps.length) return <EmptyState title="No applications yet" action={<Link to="/jobs" className="btn btn-primary">Find a job to apply to</Link>}>Apply to a role and it will show up here with its status and match score.</EmptyState>;

  return (
    <div className="grid gap-8 lg:grid-cols-4 lg:gap-5">
      {COLS.map(([status, label, border]) => {
        const list = apps.filter((a) => a.status === status);
        return (
          <section key={status} aria-label={label}>
            <h2 className={`flex items-center justify-between border-t-4 pt-3 font-sans text-sm font-semibold ${border}`}>{label}<span className="text-slate">{list.length}</span></h2>
            <div className="mt-4 space-y-3">
              {list.length === 0 && <p className="rounded-xl border border-dashed border-line p-4 text-sm text-slate">Nothing here yet.</p>}
              {list.map((a) => (
                <article key={a._id} className="rounded-xl border border-line bg-white p-4">
                  <Link to={`/jobs/${a.job._id}`} className="font-display text-base font-semibold leading-snug hover:text-klein">{a.job.title}</Link>
                  <p className="mt-0.5 text-sm text-slate">{a.job.company?.name}</p>
                  <div className="mt-3"><MatchMeter score={a.matchScore} compact /></div>
                  <ol className="mt-3 space-y-1 text-xs text-slate">
                    {a.history.map((h, i) => <li key={i}>{h.status === 'rejected' ? 'Not selected' : h.status[0].toUpperCase() + h.status.slice(1)} on {fmtDate(h.at)}</li>)}
                  </ol>
                  {status === 'applied' && <button onClick={() => withdraw(a._id)} className="mt-3 text-xs font-medium text-coral hover:underline">Withdraw</button>}
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Saved() {
  const [jobs, setJobs] = useState(null);
  useEffect(() => { api.get('/users/saved').then(({ data }) => setJobs(data.jobs)).catch(() => setJobs([])); }, []);
  if (!jobs) return <PageLoader />;
  if (!jobs.length) return <EmptyState title="Nothing saved yet" action={<Link to="/jobs" className="btn btn-primary">Browse jobs</Link>}>Tap the bookmark on any job to keep it here for later.</EmptyState>;
  return <div className="border-t border-line">{jobs.map((j) => <JobRow key={j._id} job={j} onUnsave={(id) => setJobs((l) => l.filter((x) => x._id !== id))} />)}</div>;
}

function Profile() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [f, setF] = useState({ name: user.name, headline: user.headline || '', location: user.location || '', bio: user.bio || '', skills: user.skills || [] });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const file = useRef(null);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try { const { data } = await api.put('/users/profile', f); dispatch(setUser(data.user)); dispatch(notify('Profile saved.')); }
    catch (err) { dispatch(notify(errMsg(err), 'error')); }
    finally { setSaving(false); }
  };

  const upload = async (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (picked.type !== 'application/pdf') return dispatch(notify('Resume must be a PDF.', 'error'));
    if (picked.size > 2 * 1024 * 1024) return dispatch(notify('Resume must be under 2 MB.', 'error'));
    const fd = new FormData();
    fd.append('resume', picked);
    setUploading(true);
    try {
      const { data } = await api.post('/users/resume', fd);
      dispatch(setUser(data.user));
      dispatch(notify(data.warning || 'Resume uploaded.', data.warning ? 'info' : 'success'));
    } catch (err) { dispatch(notify(errMsg(err), 'error')); }
    finally { setUploading(false); e.target.value = ''; }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1.2fr,1fr]">
      <form onSubmit={save} className="space-y-5">
        <Field label="Full name"><input className="input" required value={f.name} onChange={on('name')} /></Field>
        <Field label="Headline" hint="One line, for example: Frontend developer, 1 year of experience."><input className="input" maxLength={120} value={f.headline} onChange={on('headline')} /></Field>
        <Field label="City"><input className="input" value={f.location} onChange={on('location')} /></Field>
        <Field label="About you"><textarea className="input resize-none" rows={4} maxLength={600} value={f.bio} onChange={on('bio')} /></Field>
        <div>
          <span className="label">Skills</span>
          <SkillsInput value={f.skills} onChange={(skills) => setF({ ...f, skills })} />
          <p className="mt-1 text-xs text-slate">Skills you add are highlighted in yellow on matching jobs.</p>
        </div>
        <button className="btn btn-primary" disabled={saving}>{saving ? <Spinner /> : 'Save profile'}</button>
      </form>

      <div>
        <h2 className="text-2xl font-semibold">Resume</h2>
        <p className="mt-1 text-sm text-slate">A text-based PDF under 2 MB. We read it to calculate your match score.</p>
        <div className="mt-4 rounded-2xl border border-dashed border-line bg-white p-6">
          {user.resume ? (
            <div className="flex items-start gap-3">
              <FileText className="mt-0.5 shrink-0 text-klein" />
              <div className="min-w-0">
                <p className="truncate font-medium">{user.resume.filename}</p>
                <p className="text-xs text-slate">Uploaded {fmtDate(user.resume.uploadedAt)}, {Math.max(1, Math.round(user.resume.size / 1024))} KB</p>
                <button type="button" onClick={() => downloadResume('/users/resume', user.resume.filename).catch((e) => dispatch(notify(errMsg(e), 'error')))} className="mt-1 text-sm font-medium text-klein hover:underline">Download</button>
              </div>
            </div>
          ) : <p className="text-sm text-slate">No resume yet. You need one to apply.</p>}
          <input ref={file} type="file" accept="application/pdf" className="sr-only" id="resume" onChange={upload} />
          <label htmlFor="resume" className={`btn btn-ghost mt-4 cursor-pointer ${uploading ? 'pointer-events-none opacity-60' : ''}`}>
            {uploading ? <Spinner /> : <Upload size={16} />} {user.resume ? 'Replace resume' : 'Upload resume'}
          </label>
        </div>
      </div>
    </div>
  );
}
