import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { api, errMsg, downloadResume } from '../../lib/api';
import { notify } from '../../store';
import { fmtDate, norm } from '../../lib/format';
import { Avatar, EmptyState, MatchMeter, PageLoader, StatusPill, statusLabel } from '../../components/ui';

const FILTERS = ['all', 'applied', 'shortlisted', 'hired', 'rejected'];

export default function Applicants() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [job, setJob] = useState(null);
  const [apps, setApps] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    Promise.all([api.get(`/jobs/${id}`), api.get(`/applications/job/${id}`)])
      .then(([j, a]) => { setJob(j.data.job); setApps(a.data.applications); })
      .catch((e) => { dispatch(notify(errMsg(e), 'error')); setApps([]); });
  }, [id, dispatch]);

  const setStatus = async (a, status) => {
    const prev = apps;
    setApps((l) => l.map((x) => (x._id === a._id ? { ...x, status } : x)));
    try {
      const { data } = await api.patch(`/applications/${a._id}/status`, { status });
      setApps((l) => l.map((x) => (x._id === a._id ? { ...x, ...data.application } : x)));
      dispatch(notify(`${a.applicant.name} marked ${statusLabel(status).toLowerCase()}.`));
    } catch (e) { setApps(prev); dispatch(notify(errMsg(e), 'error')); }
  };
  const resume = (a) => downloadResume(`/applications/${a._id}/resume`, `${a.applicant.name}-resume.pdf`).catch((e) => dispatch(notify(errMsg(e), 'error')));

  if (!apps) return <PageLoader />;
  const shown = filter === 'all' ? apps : apps.filter((a) => a.status === filter);
  const count = (s) => (s === 'all' ? apps.length : apps.filter((a) => a.status === s).length);

  return (
    <div>
      <Link to="/recruiter/jobs" className="text-sm text-slate hover:text-ink">Back to my jobs</Link>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{job?.title || 'Applicants'}</h1>
      <p className="mt-1 text-slate">Ranked by match score, best fit first.</p>

      <div className="mt-6 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {FILTERS.map((s) => (
          <button key={s} role="tab" aria-selected={filter === s} onClick={() => setFilter(s)} className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium ${filter === s ? 'border-ink text-ink' : 'border-transparent text-slate hover:text-ink'}`}>
            {s === 'all' ? 'All' : statusLabel(s)} <span className="ml-1 text-slate">{count(s)}</span>
          </button>
        ))}
      </div>

      {!shown.length ? (
        <div className="mt-6"><EmptyState title={apps.length ? 'No applicants in this stage' : 'No applicants yet'}>{apps.length ? 'Change the tab to see other candidates.' : 'Share the job link and applicants will appear here ranked by match score.'}</EmptyState></div>
      ) : (
        <ul className="mt-6 space-y-4">
          {shown.map((a) => {
            const mine = new Set(a.matched.map(norm));
            return (
              <li key={a._id} className="rounded-2xl border border-line bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={a.applicant.name} size={44} />
                    <div>
                      <p className="font-display text-lg font-semibold">{a.applicant.name}</p>
                      <p className="text-sm text-slate">{[a.applicant.headline, a.applicant.location].filter(Boolean).join(', ') || a.applicant.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusPill status={a.status} />
                    <span className="text-xs text-slate">Applied {fmtDate(a.createdAt)}</span>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-[220px,1fr]">
                  <div>
                    <p className="mb-1 text-xs text-slate">Match score</p>
                    <MatchMeter score={a.matchScore} />
                  </div>
                  <div>
                    <p className="text-sm text-slate">{a.matchReason}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {job?.requirements.map((r) => <span key={r} className={`chip ${mine.has(norm(r)) ? 'chip-mark' : 'border-dashed'}`}>{r}</span>)}
                    </div>
                  </div>
                </div>

                {a.coverNote && <p className="mt-4 rounded-lg bg-mist p-3 text-sm">“{a.coverNote}”</p>}

                <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                  <button onClick={() => resume(a)} className="btn btn-ghost btn-sm">Download resume</button>
                  <a href={`mailto:${a.applicant.email}`} className="btn btn-ghost btn-sm">Email</a>
                  <span className="flex-1" />
                  {a.status !== 'shortlisted' && <button onClick={() => setStatus(a, 'shortlisted')} className="btn btn-primary btn-sm">Shortlist</button>}
                  {a.status === 'shortlisted' && <button onClick={() => setStatus(a, 'hired')} className="btn btn-mark btn-sm">Mark hired</button>}
                  {a.status !== 'rejected' && <button onClick={() => setStatus(a, 'rejected')} className="btn btn-sm text-coral hover:bg-coral/10">Reject</button>}
                  {a.status !== 'applied' && <button onClick={() => setStatus(a, 'applied')} className="btn btn-sm text-slate hover:bg-mist">Reset</button>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
