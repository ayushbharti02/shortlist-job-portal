import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { api, errMsg } from '../../lib/api';
import { notify } from '../../store';
import { Field, PageLoader, SkillsInput, Spinner } from '../../components/ui';

const blank = { title: '', description: '', requirements: [], salaryMin: '', salaryMax: '', location: '', type: 'Full-time', mode: 'Hybrid', experience: 0, vacancies: 1, status: 'open' };

export default function JobForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const dispatch = useDispatch();
  const [f, setF] = useState(blank);
  const [loading, setLoading] = useState(Boolean(id));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (!id) { setF(blank); return; }
    api.get(`/jobs/${id}`).then(({ data }) => {
      const j = data.job;
      setF({ ...j, salaryMin: j.salaryMin / 100000 || '', salaryMax: j.salaryMax / 100000 || '' });
    }).catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!f.requirements.length) return setError('Add at least one required skill. Candidates are matched against these.');
    setBusy(true);
    const body = { ...f, salaryMin: Math.round(Number(f.salaryMin || 0) * 100000), salaryMax: Math.round(Number(f.salaryMax || 0) * 100000) };
    try {
      if (id) await api.put(`/jobs/${id}`, body); else await api.post('/jobs', body);
      dispatch(notify(id ? 'Job updated.' : 'Job published. Candidates can find it now.'));
      nav('/recruiter/jobs');
    } catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  };

  if (loading) return <PageLoader />;
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold sm:text-4xl">{id ? 'Edit job' : 'Post a job'}</h1>
      <form onSubmit={submit} className="mt-6 space-y-5">
        <Field label="Job title"><input className="input" required maxLength={100} value={f.title} onChange={on('title')} placeholder="Frontend Engineer" /></Field>
        <Field label="Description" hint="What the person will do, what you look for and what you offer."><textarea className="input" rows={7} required maxLength={6000} value={f.description} onChange={on('description')} /></Field>
        <div>
          <span className="label">Required skills</span>
          <SkillsInput value={f.requirements} onChange={(requirements) => setF({ ...f, requirements })} placeholder="React, Node.js, SQL" />
          <p className="mt-1 text-xs text-slate">Applicants' resumes are scored against these. Keep to the skills that really matter.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Minimum salary (LPA)"><input className="input" type="number" min="0" step="0.5" inputMode="decimal" value={f.salaryMin} onChange={on('salaryMin')} placeholder="8" /></Field>
          <Field label="Maximum salary (LPA)"><input className="input" type="number" min="0" step="0.5" inputMode="decimal" value={f.salaryMax} onChange={on('salaryMax')} placeholder="14" /></Field>
          <Field label="Location"><input className="input" required value={f.location} onChange={on('location')} placeholder="Bengaluru or Remote" /></Field>
          <Field label="Experience required (years)" hint="Use 0 if freshers can apply."><input className="input" type="number" min="0" max="40" value={f.experience} onChange={on('experience')} /></Field>
          <Field label="Job type"><select className="input" value={f.type} onChange={on('type')}>{['Full-time', 'Part-time', 'Internship', 'Contract'].map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Work mode"><select className="input" value={f.mode} onChange={on('mode')}>{['Onsite', 'Hybrid', 'Remote'].map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Number of openings"><input className="input" type="number" min="1" value={f.vacancies} onChange={on('vacancies')} /></Field>
          {id && <Field label="Status"><select className="input" value={f.status} onChange={on('status')}><option value="open">Open</option><option value="closed">Closed</option></select></Field>}
        </div>
        {error && <p className="rounded-lg bg-coral/10 p-3 text-sm text-coral" role="alert">{error}</p>}
        <div className="flex gap-3">
          <button className="btn btn-primary" disabled={busy}>{busy ? <Spinner /> : id ? 'Save changes' : 'Publish job'}</button>
          <button type="button" className="btn btn-ghost" onClick={() => nav(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
