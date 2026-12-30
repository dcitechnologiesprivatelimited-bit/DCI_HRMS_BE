import { DCI_LOGO, DCI_SEAL } from './assets.js';
import { APPOINTMENT_CSS } from './sheetStyles.js';
import { esc, fmt, fmtINR, wrapDocumentHtml } from './sharedHelpers.js';

export function renderAgreementHtml(fields = {}, settings = {}) {
  const f = fields;
  const name = esc(f.candidateName || '[Employee Name]');
  const empId = esc(f.empId || '—');
  const desig = esc(f.designation || '[Designation]');
  const dept = esc(f.department || '[Department]');
  const address = esc(f.address || '[Employee Residential Address]');
  const refNo = esc(f.refNo || '');
  const lDate = f.letterDate || new Date().toISOString().slice(0, 10);
  const joinDate = f.joiningDate || '';
  const workLocation = esc(f.workLocation || 'Dindigul Office');
  const ctc = f.ctcAmount || '';
  const probation = esc(f.probation || '6');
  const notice = esc(f.noticePeriod || '60');
  const nonCompeteMonths = esc(f.nonCompeteMonths || '12');
  const sigName = esc(f.signatoryName || settings.signatoryName || '[Authorised Signatory]');
  const sigDesig = esc(f.signatoryDesig || settings.signatoryDesig || '[Designation]');
  const uploadedSignature = f.signatureDataUrl || settings.signatorySignatureDataUrl || '';
  const cin = esc(f.cin || settings.cin || '');
  const TOTAL = 2;

  const headerFull = `
    <div class="p-header">
      <img src="${DCI_LOGO}" alt="DCI Technologies">
      <div class="co"><strong>DCI Technologies Private Limited</strong>
        Block No. 8/83A, Anna Nagar Mainroad,<br>Gopalpatti, Dindigul, Tamil Nadu – 624308<br>
        Phone: +91 81110 72221 &nbsp;|&nbsp; Email: contact@dcitechnologies.in</div>
    </div>`;

  const headerCompact = `
    <div class="p-header compact">
      <img src="${DCI_LOGO}" alt="DCI Technologies">
      <div class="co"><strong>DCI Technologies Private Limited</strong>
        Employment Agreement — ${name}${refNo ? ' &nbsp;|&nbsp; Ref: ' + refNo : ''}</div>
    </div>`;

  const footer = (n) => `
    <div class="p-footer">
      <div>DCI Technologies Private Limited${cin ? ' &nbsp;|&nbsp; CIN: ' + cin : ''}</div>
      <div class="c">Confidential — For addressee only</div>
      <div class="r">Page ${n} of ${TOTAL}</div>
    </div>`;

  const page = (n, header, body) => `
    <div class="page">
      <div class="strip"></div>
      ${header}
      <div class="p-body">${body}</div>
      ${footer(n)}
      <div class="strip"></div>
    </div>`;

  const page1 = `
    <div class="ref-row"><div>${refNo ? 'Ref. No.: <strong>' + refNo + '</strong>' : ''}</div><div>Date: <strong>${fmt(lDate)}</strong></div></div>
    <div class="doc-title"><span>Employment Agreement</span><small>Confidential &amp; Non-Disclosure Terms</small></div>

    <p>This Employment Agreement (“Agreement”) is entered into on <strong>${fmt(lDate)}</strong> between:</p>
    <p><strong>DCI Technologies Private Limited</strong>, having its registered office at Block No. 8/83A, Anna Nagar Mainroad, Gopalpatti, Dindigul, Tamil Nadu – 624308 (hereinafter referred to as the “Company”),</p>
    <p>AND <strong>${name}</strong> (Employee ID: <strong>${empId}</strong>), residing at ${address} (hereinafter referred to as the “Employee”).</p>

    <div class="section-heading">1. Position &amp; Engagement</div>
    <table class="details-table">
      <tr><td>Designation</td><td><strong>${desig}</strong></td></tr>
      <tr><td>Department</td><td>${dept}</td></tr>
      <tr><td>Effective Date</td><td>${fmt(joinDate)}</td></tr>
      <tr><td>Primary Work Location</td><td>${workLocation}</td></tr>
      <tr><td>Annual Compensation (CTC)</td><td><strong>${ctc ? fmtINR(ctc) : 'As per Appointment Letter'}</strong></td></tr>
      <tr><td>Probation &amp; Notice Period</td><td>${probation} months probation &nbsp;|&nbsp; ${notice} days notice</td></tr>
    </table>

    <div class="section-heading">2. Duties &amp; Confidentiality</div>
    <ol class="terms-list">
      <li><strong>Devotion of Time.</strong> The Employee shall diligently perform all duties assigned by the Company and adhere to Company policies, code of conduct, and working hours.</li>
      <li><strong>Confidential Information.</strong> The Employee shall not, during or after employment, disclose or use any proprietary software, source code, client lists, pricing, or trade secrets of the Company.</li>
      <li><strong>Intellectual Property.</strong> All inventions, code, designs, and deliverables created during employment shall be the sole and exclusive property of DCI Technologies Private Limited.</li>
    </ol>`;

  const page2 = `
    <div class="section-heading">3. Non-Solicitation &amp; Termination</div>
    <ol class="terms-list" style="counter-reset:t 3">
      <li><strong>Non-Solicitation.</strong> For a period of ${nonCompeteMonths} months following separation, the Employee shall not solicit any clients or employees of the Company.</li>
      <li><strong>Return of Company Property.</strong> Upon termination or resignation, the Employee must immediately return all laptops, ID cards, documents, and credentials belonging to the Company.</li>
      <li><strong>Dispute Resolution &amp; Jurisdiction.</strong> This Agreement shall be governed by the laws of India, with exclusive jurisdiction at the courts of Dindigul, Tamil Nadu.</li>
    </ol>

    <p style="margin-top:16px">IN WITNESS WHEREOF, the parties hereto have executed this Employment Agreement as of the date first written above.</p>

    <div class="signature-section">
      <div class="sig-block">
        <p>For <strong>DCI Technologies Private Limited</strong></p>
        <div class="sig-img-wrap">
          ${uploadedSignature ? `<img src="${uploadedSignature}" alt="Authorised Signature" style="max-width:190px;max-height:62px;object-fit:contain;object-position:left center">` : `<span></span>`}
        </div>
        <div class="name-line">${sigName}</div>
        <div class="desig-line">${sigDesig}</div>
      </div>
      <div class="sig-block seal-block">
        <img src="${DCI_SEAL}" alt="Company Seal" style="height:100px;opacity:0.9">
      </div>
    </div>

    <div class="ack-box">
      <div class="section-heading">Employee Acceptance</div>
      <p style="margin-bottom:6px">I, <strong>${name}</strong>, have read, understood, and agree to abide by all terms of this Employment Agreement.</p>
      <div class="ack-grid">
        <div><div class="ack-line"></div>Signature of Employee</div>
        <div><div class="ack-line"></div>Date</div>
      </div>
    </div>`;

  return wrapDocumentHtml({
    title: `Employment Agreement - ${f.candidateName || 'Employee'}`,
    css: APPOINTMENT_CSS,
    bodyHtml: '<div class="pages">' + page(1, headerFull, page1) + page(2, headerCompact, page2) + '</div>',
  });
}
