import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { api, errMsg } from '../lib/api';
import JobRow from '../components/JobRow';
import { EmptyState, Spinner } from '../components/ui';

const TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract'];
const MODES = ['Onsite', 'Hybrid', 'Remote'];
const SALARY = [['', 'Any salary'], ['500000', '₹5 LPA and above'], ['1000000', '₹10 LPA and above'], ['2000000', '₹20 LPA and above'], ['3000000', '₹30 LPA and above']];
const EXP = [['', 'Any experience'], ['0', 'Freshers only'], ['2', 'Up to 2 years'], ['5', 'Up to 5 years'], ['8', 'Up to 8 years']];

export default function Jobs() {
  const [sp, setSp] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [panel, setPanel] = useState(false);
  const [q, setQ] = useState(sp.get('q') || '');
  const [loc, setLoc] = useState(sp.get('location') || '');
  const key = sp.toString();

  useEffect(() => { setPage(1); setQ(sp.get('q') || ''); setLoc(sp.get('location') || ''); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let off = false;
    setLoading(true);
    setError('');
    api.get('/jobs', { params: { ...Object.fromEntries(sp), page, limit: 10 } })
      .then(({ data }) => {
        if (off) return;
        setTotal(data.total);
        setJobs((prev) => (page === 1 ? data.jobs : [...prev, ...data.jobs]));
      })
      .catch((e) => !off && setError(errMsg(e)))
      .finally(() => !off && setLoading(false));
    return () => { off = true; };
  }, [key, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k, v) => {
    const n = new URLSearchParams(sp);
    if (v === '' || v == null) n.delete(k); else n.set(k, v);
    setSp(n, { replace: true });
  };
  const toggleMulti = (k, v) => {
    const cur = (sp.get(k) || '').split(',').filter(Boolean);
    set(k, (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join(','));
  };
  const active = ['q', 'location', 'type', 'mode', 'minSalary', 'exp'].filter((k) => sp.get(k)).length;
  const search = (e) => { e.preventDefault(); const n = new URLSearchParams(sp); q.trim() ? n.set('q', q.trim()) : n.delete('q'); loc.trim() ? n.set('location', loc.trim()) : n.delete('location'); setSp(n, { replace: true }); };

  const Filters = (
    <div className="space-y-7">
      <Group title="Job type">
        {TYPES.map((t) => <Check key={t} label={t} checked={(sp.get('type') || '').split(',').includes(t)} onChange={() => toggleMulti('type', t)} />)}
      </Group>
      <Group title="Work mode">
        {MODES.map((t) => <Check key={t} label={t} checked={(sp.get('mode') || '').split(',').includes(t)} onChange={() => toggleMulti('mode', t)} />)}
      </Group>
      <Group title="Salary">
        <select className="input" value={sp.get('minSalary') || ''} onChange={(e) => set('minSalary', e.target.value)} aria-label="Minimum salary">
          {SALARY.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </Group>
      <Group title="Experience">
        <select className="input" value={sp.get('exp') ?? ''} onChange={(e) => set('exp', e.target.value)} aria-label="Experience">
          {EXP.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </Group>
      {active > 0 && <button onClick={() => { setSp({}, { replace: true }); setPanel(false); }} className="text-sm font-medium text-klein hover:underline">Clear all filters</button>}
    </div>
  );

  return (
    <div className="wrap py-10 lg:py-14">
      <h1 className="text-4xl font-bold sm:text-5xl">Open jobs</h1>

      <form onSubmit={search} className="mt-6 grid gap-2 sm:grid-cols-[1.4fr,1fr,auto]">
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, skill or company" aria-label="Search jobs" />
        <input className="input" value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="City" aria-label="City" />
        <button className="btn btn-primary">Search</button>
      </form>

      <div className="mt-8 grid gap-10 lg:grid-cols-[250px,1fr]">
        <aside className="hidden lg:block">{Filters}</aside>

        <section aria-live="polite">
          <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
            <p className="text-sm text-slate">{loading && page === 1 ? 'Searching…' : `${total} job${total === 1 ? '' : 's'} found`}</p>
            <div className="flex items-center gap-2">
              <button className="btn btn-ghost btn-sm lg:hidden" onClick={() => setPanel(true)}>
                <SlidersHorizontal size={15} /> Filters{active ? ` (${active})` : ''}
              </button>
              <select className="input !w-auto !py-1.5 text-sm" value={sp.get('sort') || 'new'} onChange={(e) => set('sort', e.target.value === 'new' ? '' : e.target.value)} aria-label="Sort jobs">
                <option value="new">Newest first</option>
                <option value="salary">Highest salary</option>
              </select>
            </div>
          </div>

          {error && <p className="mt-6 rounded-lg bg-coral/10 p-4 text-sm text-coral" role="alert">{error}</p>}
          {!error && !loading && jobs.length === 0 && (
            <div className="mt-8">
              <EmptyState title="No jobs match these filters" action={active ? <button className="btn btn-dark" onClick={() => setSp({}, { replace: true })}>Clear filters</button> : null}>
                Try a broader keyword, remove a filter or check a different city.
              </EmptyState>
            </div>
          )}
          {jobs.map((j) => <JobRow key={j._id} job={j} />)}
          {loading && <div className="flex justify-center py-10 text-slate"><Spinner /></div>}
          {!loading && jobs.length < total && (
            <div className="flex justify-center py-8"><button className="btn btn-ghost" onClick={() => setPage((p) => p + 1)}>Show more jobs</button></div>
          )}
        </section>
      </div>

      {panel && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setPanel(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-paper p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Filters</h2>
              <button onClick={() => setPanel(false)} aria-label="Close filters" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-mist"><X size={20} /></button>
            </div>
            {Filters}
            <button className="btn btn-dark mt-6 w-full" onClick={() => setPanel(false)}>Show {total} jobs</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Group({ title, children }) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-sm font-semibold">{title}</legend>
      <div className="space-y-2">{children}</div>
    </fieldset>
  );
}
function Check({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-[15px]">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 rounded border-line accent-klein" />
      {label}
    </label>
  );
}
