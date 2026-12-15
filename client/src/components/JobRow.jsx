import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { CompanyMark } from './ui';
import { salary, timeAgo, norm } from '../lib/format';
import { useSaved } from '../lib/useSaved';

export default function JobRow({ job, onUnsave }) {
  const { saved, toggle, user } = useSaved();
  const mine = new Set((user?.skills || []).map(norm));
  const isSaved = saved.has(job._id);
  const company = job.company?.name || 'Company';

  return (
    <article className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-3 border-b border-line py-6 sm:grid-cols-[auto,1fr,auto]">
      <CompanyMark name={company} size={48} />
      <div className="min-w-0">
        <Link to={`/jobs/${job._id}`} className="font-display text-xl font-semibold leading-snug hover:text-klein">{job.title}</Link>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-slate">
          <span className="font-medium text-ink">{company}</span>
          <span>{job.location}</span>
          <span>{job.mode}</span>
          <span>{job.type}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.requirements.slice(0, 5).map((r) => (
            <span key={r} className={`chip ${mine.has(norm(r)) ? 'chip-mark' : ''}`} title={mine.has(norm(r)) ? 'On your profile' : undefined}>{r}</span>
          ))}
        </div>
      </div>
      <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:flex-col sm:items-end sm:justify-between">
        <div className="sm:text-right">
          <p className="font-display text-base font-semibold">{salary(job)}</p>
          <p className="text-xs text-slate">{timeAgo(job.createdAt)}</p>
        </div>
        <button
          onClick={() => { toggle(job._id); if (isSaved && onUnsave) onUnsave(job._id); }}
          aria-pressed={isSaved}
          aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
          className={`grid h-9 w-9 place-items-center rounded-lg border ${isSaved ? 'border-ink bg-ink text-white' : 'border-line bg-white text-slate hover:text-ink'}`}
        >
          <Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>
    </article>
  );
}
