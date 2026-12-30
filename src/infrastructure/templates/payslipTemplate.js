import { DCI_LOGO } from './assets.js';
import { PAYSLIP_CSS } from './sheetStyles.js';
import { esc, fmt, fmtMonth, inrWords, wrapDocumentHtml } from './sharedHelpers.js';

const money = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function renderPayslipHtml(fields = {}, settings = {}) {
  const f = fields;
  const num = (k) => Math.max(0, parseFloat(f[k]) || 0);

  const name = esc(f.candidateName || '[Employee Name]');
  const empId = esc(f.empId || '—');
  const desig = esc(f.designation || '—');
  const dept = esc(f.department || '—');
  const joinDate = f.joiningDate || '';
  const pan = esc(String(f.pan || '').toUpperCase() || '—');
  const bank = esc(f.bankAcc || '—');
  const month = fmtMonth(f.payMonth);
  const work = f.workDays || '0';
  const paid = f.paidDays || '0';

  const earn = [
    ['Basic Salary', num('basic')],
    ['House Rent Allowance', num('hra')],
    ['Conveyance Allowance', num('conveyance')],
    ['Special Allowance', num('special')],
    ['Other Earnings', num('otherEarn')],
  ];
  const ded = [
    ['Provident Fund', num('pf')],
    ['ESI', num('esi')],
    ['Professional Tax', num('ptax')],
    ['TDS', num('tds')],
    ['Other Deductions', num('otherDed')],
  ];

  const earnShow = earn.filter((r, i) => i === 0 || r[1] > 0);
  const dedShow = ded.filter((r) => r[1] > 0);
  const rowsN = Math.max(earnShow.length, dedShow.length, 1);
  while (earnShow.length < rowsN) earnShow.push(['', '']);
  while (dedShow.length < rowsN) dedShow.push(['', '']);

  const gross = earn.reduce((s, r) => s + r[1], 0);
  const totalDed = ded.reduce((s, r) => s + r[1], 0);
  const net = gross - totalDed;
  const words = net > 0 ? inrWords(Math.round(net)) + ' Rupees Only' : '';
  const cin = esc(f.cin || settings.cin || '');
  const TOTAL = 1;

  const headerFull = `
    <div class="p-header">
      <img src="${DCI_LOGO}" alt="DCI Technologies">
      <div class="co"><strong>DCI Technologies Private Limited</strong>
        Block No. 8/83A, Anna Nagar Mainroad,<br>Gopalpatti, Dindigul, Tamil Nadu – 624308<br>
        Phone: +91 81110 72221 &nbsp;|&nbsp; Email: contact@dcitechnologies.in</div>
    </div>`;

  const footer = (n) => `
    <div class="p-footer">
      <div>DCI Technologies Private Limited${cin ? ' &nbsp;|&nbsp; CIN: ' + cin : ''}</div>
      <div class="c">Confidential — For addressee only</div>
      <div class="r">Page ${n} of ${TOTAL}</div>
    </div>`;

  const page1 = `
    <div class="doc-title"><span>Payslip</span><small>For the month of ${month}</small></div>

    <table class="details-table info-tbl">
      <tr><td>Employee Name</td><td><strong>${name}</strong></td><td>Employee ID</td><td>${empId}</td></tr>
      <tr><td>Designation</td><td>${desig}</td><td>Department</td><td>${dept}</td></tr>
      <tr><td>Date of Joining</td><td>${joinDate ? fmt(joinDate) : '—'}</td><td>PAN</td><td>${pan}</td></tr>
      <tr><td>Bank A/C</td><td>${bank}</td><td>Days Paid / Working</td><td>${esc(paid)} / ${esc(work)}</td></tr>
    </table>

    <div class="pay-grid">
      <table class="pay-tbl">
        <tr><th>Earnings</th><th>Amount</th></tr>
        ${earnShow.map((r) => `<tr><td>${r[0] || '&nbsp;'}</td><td>${r[0] ? money(r[1]) : ''}</td></tr>`).join('')}
        <tr class="total"><td>Gross Earnings</td><td>${money(gross)}</td></tr>
      </table>
      <table class="pay-tbl">
        <tr><th>Deductions</th><th>Amount</th></tr>
        ${dedShow.map((r) => `<tr><td>${r[0] || '&nbsp;'}</td><td>${r[0] ? money(r[1]) : ''}</td></tr>`).join('')}
        <tr class="total"><td>Total Deductions</td><td>${money(totalDed)}</td></tr>
      </table>
    </div>

    <div class="comp-card" style="margin-top:20px">
      <div class="comp-main"><span class="comp-lbl">Net Pay</span><span class="comp-val">${money(net)}</span><span class="comp-words">${words}</span></div>
      <div class="comp-side"><span class="comp-lbl">Gross − Deductions</span><span class="comp-val sm">${money(gross)}</span><span style="font-size:12px;color:#4b5563">− ${money(totalDed)}</span></div>
    </div>
    <p class="note" style="margin-top:14px">This is a computer-generated payslip and does not require a signature.</p>`;

  const bodyHtml = `<div class="pages">
    <div class="page">
      <div class="strip"></div>
      ${headerFull}
      <div class="p-body">${page1}</div>
      ${footer(1)}
      <div class="strip"></div>
    </div>
  </div>`;

  return wrapDocumentHtml({
    title: `Payslip - ${f.candidateName || 'Employee'} - ${month}`,
    css: PAYSLIP_CSS,
    bodyHtml,
  });
}
