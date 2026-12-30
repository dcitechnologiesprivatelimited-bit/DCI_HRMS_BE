export function fmt(d) {
  if (!d) return '[Date]';
  const dt = new Date(d + (String(d).includes('T') ? '' : 'T00:00:00'));
  if (Number.isNaN(dt.getTime())) return String(d);
  return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
}

export function fmtTime(t) {
  if (!t) return '';
  const [h, m] = String(t).split(':');
  const hr = parseInt(h, 10);
  if (Number.isNaN(hr)) return String(t);
  return `${hr % 12 || 12}:${m || '00'} ${hr >= 12 ? 'PM' : 'AM'}`;
}

export function fmtINR(n) {
  const x = Number(n);
  if (!x && x !== 0) return '₹0';
  return '₹' + Math.round(x).toLocaleString('en-IN');
}

export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function inrWords(n) {
  n = Math.round(Number(n) || 0);
  if (!n) return 'Zero';
  const a = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seven' + 'ty', 'Eighty', 'Ninety'];
  const w = (x) =>
    x < 20 ? a[x] : x < 100 ? b[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : '') : a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' + w(x % 100) : '');
  const parts = [
    [1e7, 'Crore'],
    [1e5, 'Lakh'],
    [1e3, 'Thousand'],
    [1, ''],
  ];
  let out = '';
  for (const [d, lbl] of parts) {
    if (n >= d) {
      const q = Math.floor(n / d);
      out += w(q) + (lbl ? ' ' + lbl + ' ' : '');
      n %= d;
    }
  }
  return out.trim();
}

export function fmtMonth(m) {
  if (!m) return '[Month Year]';
  const [y, mo] = String(m).split('-');
  const dt = new Date(Number(y), Number(mo) - 1, 1);
  if (Number.isNaN(dt.getTime())) return String(m);
  return dt.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export function durationText(s, e) {
  if (!s || !e) return '';
  const d1 = new Date(s);
  const d2 = new Date(e);
  if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime()) || d2 < d1) return '';
  const x = new Date(d2);
  x.setDate(x.getDate() + 1);
  let m = (x.getFullYear() - d1.getFullYear()) * 12 + x.getMonth() - d1.getMonth();
  if (x.getDate() < d1.getDate()) m--;
  if (m <= 0) {
    const n = Math.round((x - d1) / 864e5);
    return n + (n === 1 ? ' day' : ' days');
  }
  const y = Math.floor(m / 12);
  const r = m % 12;
  const p = [];
  if (y) p.push(y + (y === 1 ? ' year' : ' years'));
  if (r) p.push(r + (r === 1 ? ' month' : ' months'));
  return p.join(' and ');
}

export function wrapDocumentHtml({ title, css, bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root { --navy: #0e1e40; --orange: #ec5b25; --teal: #0b85a8; --ink: #1a2233; --muted: #5a6577; --line: #dfe5ee; }
  body { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif; color: var(--ink); background: #eef1f5; }
  .pages { padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
  ${css}
  @media print {
    body { background: #fff !important; }
    .pages { padding: 0 !important; gap: 0 !important; }
  }
</style>
</head>
<body>
  ${bodyHtml}
</body>
</html>`;
}
