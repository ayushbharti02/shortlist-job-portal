const lpa = (n) => {
  const v = n / 100000;
  return Number.isInteger(v) ? v : v.toFixed(1);
};

export const salary = (j) =>
  j.salaryMax ? `₹${lpa(j.salaryMin)} to ${lpa(j.salaryMax)} LPA` : 'Salary not disclosed';

export const timeAgo = (d) => {
  const s = Math.max(1, Math.floor((Date.now() - new Date(d).getTime()) / 1000));
  const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [name, sec] of units) {
    const n = Math.floor(s / sec);
    if (n >= 1) return `${n} ${name}${n > 1 ? 's' : ''} ago`;
  }
  return 'just now';
};

export const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
export const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
export const norm = (s) => String(s).trim().toLowerCase();
