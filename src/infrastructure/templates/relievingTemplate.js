import { DCI_LOGO, DCI_SEAL } from './assets.js';
import { EXPERIENCE_CSS } from './sheetStyles.js';
import { esc, fmt, wrapDocumentHtml } from './sharedHelpers.js';

export function renderRelievingHtml(fields = {}, settings = {}) {
  const f = fields;
  const hon = esc(f.honorific || 'Mr.');
  const name = esc(f.candidateName || '[Employee Name]');
  const refNo = esc(f.refNo || '');
  const lDate = f.letterDate || new Date().toISOString().slice(0, 10);
  const resigDate = f.resignationDate || '';
  const lastDate = f.lastDate || '';
  const desig = esc(f.designation || '[Designation]');
  const dept = esc(f.department || '');
  const empId = esc(f.empId || '');
  const joinDate = f.joiningDate || '';
  const sigName = esc(f.signatoryName || settings.signatoryName || '[Authorised Signatory]');
  const sigDesig = esc(f.signatoryDesig || settings.signatoryDesig || '[Designation]');
  const uploadedSignature = f.signatureDataUrl || settings.signatorySignatureDataUrl || '';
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
    <div class="ref-row"><div>${refNo ? 'Ref. No.: <strong>' + refNo + '</strong>' : ''}</div><div>Date: <strong>${fmt(lDate)}</strong></div></div>
    <div class="letter-to" style="margin-bottom:14px">
      <div style="color:#6b7280;font-size:11.5px">To,</div>
      <div class="name">${hon} ${name}</div>
      ${empId ? `<div style="color:#4b5563;font-size:12px">Employee ID: ${empId}</div>` : ''}
    </div>
    <div class="doc-title"><span>Relieving Letter</span></div>

    <p class="cert-p">Dear <strong>${hon} ${name}</strong>,</p>

    <p class="cert-p">With reference to your resignation letter${resigDate ? ' dated <strong>' + fmt(resigDate) + '</strong>' : ''}, we wish to inform you that your resignation has been accepted and you are hereby relieved from the services of <strong>DCI Technologies Private Limited</strong> with effect from the close of business hours on <strong>${fmt(lastDate)}</strong>.</p>

    <table class="details-table">
      <tr><td>Employee Name</td><td><strong>${hon} ${name}</strong></td></tr>
      ${empId ? `<tr><td>Employee ID</td><td>${empId}</td></tr>` : ''}
      <tr><td>Designation</td><td>${desig}</td></tr>
      ${dept ? `<tr><td>Department</td><td>${dept}</td></tr>` : ''}
      ${joinDate ? `<tr><td>Date of Joining</td><td>${fmt(joinDate)}</td></tr>` : ''}
      <tr><td>Last Working Day</td><td><strong>${fmt(lastDate)}</strong></td></tr>
    </table>

    <p class="cert-p">We confirm that you have completed all handover formalities and full &amp; final settlement clearance with the Company.</p>

    <p class="cert-p">We appreciate your contributions during your tenure with us and wish you the very best in your future career.</p>

    <p style="margin-top:22px;margin-bottom:0">Yours sincerely,</p>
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
    </div>`;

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
    title: `Relieving Letter - ${f.candidateName || 'Employee'}`,
    css: EXPERIENCE_CSS,
    bodyHtml,
  });
}
