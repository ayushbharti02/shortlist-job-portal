import { esc } from '../utils/helpers.js';

// Local, deterministic matcher: which required skills appear in the resume text?
export function keywordMatch(resumeText = '', requirements = []) {
  const text = resumeText.toLowerCase();
  const matched = [];
  const missing = [];
  for (const req of requirements) {
    const needle = req.toLowerCase().trim();
    if (!needle) continue;
    // word-ish boundary so "java" does not match "javascript"
    const re = new RegExp(`(^|[^a-z0-9+#])${esc(needle)}($|[^a-z0-9+#])`, 'i');
    (re.test(text) ? matched : missing).push(req);
  }
  const total = matched.length + missing.length;
  const score = total ? Math.round((matched.length / total) * 100) : 50;
  return { score, matched, missing };
}

async function askModel(resumeText, job) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      signal: ctrl.signal,
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || 'openrouter/free',
        temperature: 0.2,
        messages: [
          {
            role: 'user',
            content:
              'Compare this resume with the job. Reply with JSON only: {"score": 0-100, "reason": "one or two plain sentences"}.\n\n' +
              `JOB: ${job.title}. Skills: ${job.requirements.join(', ')}. Experience: ${job.experience}+ years.\n${job.description.slice(0, 1500)}\n\n` +
              `RESUME:\n${resumeText.slice(0, 6000)}`,
          },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content || '';
    const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
    const score = Math.max(0, Math.min(100, Math.round(Number(parsed.score))));
    if (Number.isNaN(score)) return null;
    return { score, reason: String(parsed.reason || '').slice(0, 400) };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function scoreResume(resumeText, job) {
  const local = keywordMatch(resumeText, job.requirements || []);
  const ai = resumeText.trim() ? await askModel(resumeText, job) : null;
  const reason =
    ai?.reason ||
    (local.matched.length
      ? `Your resume mentions ${local.matched.length} of ${local.matched.length + local.missing.length} required skills.`
      : 'We did not find the listed skills in your resume text.');
  return { score: ai ? ai.score : local.score, reason, matched: local.matched, missing: local.missing, usedAI: Boolean(ai) };
}
