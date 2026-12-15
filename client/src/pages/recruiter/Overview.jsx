import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../../lib/api';
import { EmptyState, PageLoader, statusLabel } from '../../components/ui';

const FUNNEL = { applied: 'bg-ink', shortlisted: 'bg-klein', hired: 'bg-mint', rejected: 'bg-coral' };

export default function Overview() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get('/analytics/recruiter').then(({ data }) => setD(data)).catch(() => setD(false)); }, []);

  if (d === null) return <PageLoader />;
  if (d === false) return <EmptyState title="Couldn't load your analytics">Refresh the page to try again.</EmptyState>;
  if (!d.kpis.openJobs && !d.kpis.totalApplications) {
    return <EmptyState title="Your dashboard is waiting for its first job" action={<Link to="/recruiter/jobs/new" className="btn btn-primary">Post a job</Link>}>Once candidates apply you will see applications over time, your shortlist rate and your best performing roles here.</EmptyState>;
  }

  const k = d.kpis;
  const max = Math.max(1, ...d.funnel.map((f) => f.count));
  const tip = { contentStyle: { borderRadius: 10, border: '1px solid #D9DFEE', fontSize: 13 } };

  return (
    <div>
      <h1 className="text-3xl font-bold sm:text-4xl">Overview</h1>
      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
        {[['Open jobs', k.openJobs], ['Applications', k.totalApplications], ['Shortlist rate', `${k.shortlistRate}%`], ['Average match', `${k.avgMatch}%`]].map(([l, v]) => (
          <div key={l} className="bg-white p-5"><dt className="text-sm text-slate">{l}</dt><dd className="mt-1 font-display text-3xl font-bold">{v}</dd></div>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr,1fr]">
        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-lg font-semibold">Applications, last 14 days</h2>
          <div className="mt-4 h-60" role="img" aria-label="Area chart of applications per day over the last 14 days">
            <ResponsiveContainer>
              <AreaChart data={d.timeline} margin={{ left: -20, right: 8, top: 8 }}>
                <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2340F0" stopOpacity={0.25} /><stop offset="100%" stopColor="#2340F0" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid vertical={false} stroke="#EEF1F8" />
                <XAxis dataKey="date" tickFormatter={(v) => v.slice(8)} tick={{ fontSize: 12, fill: '#55617F' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#55617F' }} axisLine={false} tickLine={false} />
                <Tooltip {...tip} labelFormatter={(v) => new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} formatter={(v) => [v, 'Applications']} />
                <Area type="monotone" dataKey="count" stroke="#2340F0" strokeWidth={2.5} fill="url(#g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-lg font-semibold">Hiring funnel</h2>
          <ul className="mt-5 space-y-4">
            {d.funnel.map((f) => (
              <li key={f.status}>
                <div className="flex justify-between text-sm"><span>{statusLabel(f.status)}</span><span className="font-semibold">{f.count}</span></div>
                <div className="mt-1.5 h-2.5 rounded-full bg-mist"><div className={`h-full rounded-full ${FUNNEL[f.status]}`} style={{ width: `${(f.count / max) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-line bg-white p-5">
        <h2 className="text-lg font-semibold">Applicants per job</h2>
        <div className="mt-4 h-64" role="img" aria-label="Bar chart of applicants per job">
          <ResponsiveContainer>
            <BarChart data={d.byJob} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid horizontal={false} stroke="#EEF1F8" />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#55617F' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="title" width={150} tick={{ fontSize: 12, fill: '#0E1A3A' }} axisLine={false} tickLine={false} />
              <Tooltip {...tip} cursor={{ fill: '#EEF1F8' }} formatter={(v) => [v, 'Applicants']} />
              <Bar dataKey="count" fill="#0E1A3A" radius={[0, 6, 6, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
