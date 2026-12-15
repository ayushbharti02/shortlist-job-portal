import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { api, errMsg } from '../../lib/api';
import { notify } from '../../store';
import { Field, PageLoader, Spinner } from '../../components/ui';

export default function CompanySettings() {
  const dispatch = useDispatch();
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get('/companies/mine').then(({ data }) => setF(data.company)).catch((e) => dispatch(notify(errMsg(e), 'error'))); }, [dispatch]);
  if (!f) return <PageLoader />;
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { const { data } = await api.put('/companies/mine', f); setF(data.company); dispatch(notify('Company profile saved.')); }
    catch (err) { dispatch(notify(errMsg(err), 'error')); }
    finally { setBusy(false); }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold sm:text-4xl">Company profile</h1>
      <p className="mt-1 text-slate">Candidates see this on every job you post.</p>
      <form onSubmit={save} className="mt-6 space-y-5">
        <Field label="Company name"><input className="input" required value={f.name} onChange={on('name')} /></Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Industry"><input className="input" value={f.industry} onChange={on('industry')} placeholder="Fintech" /></Field>
          <Field label="Company size"><input className="input" value={f.size} onChange={on('size')} placeholder="50 to 120" /></Field>
          <Field label="Location"><input className="input" value={f.location} onChange={on('location')} /></Field>
          <Field label="Website"><input className="input" type="url" value={f.website} onChange={on('website')} placeholder="https://" /></Field>
        </div>
        <Field label="About the company"><textarea className="input" rows={5} maxLength={1000} value={f.about} onChange={on('about')} /></Field>
        <button className="btn btn-primary" disabled={busy}>{busy ? <Spinner /> : 'Save company'}</button>
      </form>
    </div>
  );
}
