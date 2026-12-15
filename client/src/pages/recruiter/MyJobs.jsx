import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { api, errMsg } from '../../lib/api';
import { notify } from '../../store';
import { timeAgo } from '../../lib/format';
import { EmptyState, PageLoader } from '../../components/ui';

export default function MyJobs() {
  const dispatch = useDispatch();
  const [jobs, setJobs] = useState(null);
  useEffect(() => { api.get('/jobs/mine/list').then(({ data }) => setJobs(data.jobs)).catch((e) => { dispatch(notify(errMsg(e), 'error')); setJobs([]); }); }, [dispatch]);

  const toggle = async (j) => {
    const status = j.status === 'open' ? 'closed' : 'open';
    try {
      await api.put(`/jobs/${j._id}`, { ...j, requirements: j.requirements, status });
      setJobs((l) => l.map((x) => (x._id === j._id ? { ...x, status } : x)));
      dispatch(notify(status === 'open' ? 'Job reopened.' : 'Job closed to new applicants.'));
    } catch (e) { dispatch(notify(errMsg(e), 'error')); }
  };
  const remove = async (j) => {
    if (!window.confirm(`Delete "${j.title}" and all its applications? This cannot be undone.`)) return;
    try { await api.delete(`/jobs/${j._id}`); setJobs((l) => l.filter((x) => x._id !== j._id)); dispatch(notify('Job deleted.')); }
    catch (e) { dispatch(notify(errMsg(e), 'error')); }
  };

  if (!jobs) return <PageLoader />;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold sm:text-4xl">My jobs</h1>
        <Link to="/recruiter/jobs/new" className="btn btn-primary">Post a job</Link>
      </div>
      {!jobs.length ? (
        <div className="mt-6"><EmptyState title="No jobs posted yet" action={<Link to="/recruiter/jobs/new" className="btn btn-primary">Post your first job</Link>}>Posting takes about two minutes.</EmptyState></div>
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-white">
          {jobs.map((j) => (
            <li key={j._id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="min-w-0">
                <p className="font-display text-lg font-semibold">{j.title}</p>
                <p className="text-sm text-slate">{j.location}, {j.type}. Posted {timeAgo(j.createdAt)}</p>
                <span className={`mt-2 inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${j.status === 'open' ? 'bg-mint/10 text-mint' : 'bg-mist text-slate'}`}>{j.status === 'open' ? 'Open' : 'Closed'}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/recruiter/jobs/${j._id}/applicants`} className="btn btn-dark btn-sm">{j.applicants} applicant{j.applicants === 1 ? '' : 's'}</Link>
                <Link to={`/recruiter/jobs/${j._id}/edit`} className="btn btn-ghost btn-sm">Edit</Link>
                <button onClick={() => toggle(j)} className="btn btn-ghost btn-sm">{j.status === 'open' ? 'Close' : 'Reopen'}</button>
                <button onClick={() => remove(j)} className="btn btn-sm text-coral hover:bg-coral/10">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
