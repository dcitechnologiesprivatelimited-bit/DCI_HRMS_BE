import { DCI_LOGO, DCI_SEAL } from './assets.js';
import { EXPERIENCE_CSS } from './sheetStyles.js';
import { durationText, esc, fmt, wrapDocumentHtml } from './sharedHelpers.js';

export function renderExperienceHtml(fields = {}, settings = {}) {
  const f = fields;
  const hon = esc(f.honorific || 'Mr.');
  const name = esc(f.candidateName || '[Employee Name]');
  const refNo = esc(f.refNo || '');
  const lDate = f.letterDate || new Date().toISOString().slice(0, 10);
  const desig = esc(f.designation || '[Designation]');
  const dept = esc(f.department || '');
  const empId = esc(f.empId || '');
  const joinDate = f.joiningDate || '';
  const lastDate = f.lastDate || '';
  const reason = f.reason || 'resigned';
  const rating = esc((f.rating || 'Good').toLowerCase());
  const sigName = esc(f.signatoryName || settings.signatoryName || '[Authorised Signatory]');
  const sigDesig = esc(f.signatoryDesig || settings.signatoryDesig || '[Designation]');
  const uploadedSignature = f.signatureDataUrl || settings.signatorySignatureDataUrl || '';
  const male = hon === 'Mr.';
  const he = male ? 'He' : 'She';
  const his = male ? 'his' : 'her';
  const him = male ? 'him' : 'her';
  const dur = durationText(joinDate, lastDate);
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
    <div class="doc-title"><span>Experience Certificate</span></div>
    <p class="to-whom">TO WHOM IT MAY CONCERN</p>

    <p class="cert-p">This is to certify that <strong>${hon} ${name}</strong> was employed with <strong>DCI Technologies Private Limited</strong> as <strong class="orange-accent">${desig}</strong>${dept ? ' in the <strong>' + dept + '</strong> department' : ''} from <strong>${fmt(joinDate)}</strong> to <strong>${fmt(lastDate)}</strong>${dur ? ', a period of <strong>' + dur + '</strong>' : ''}.</p>

    <table class="details-table">
      <tr><td>Employee Name</td><td><strong>${hon} ${name}</strong></td></tr>
      ${empId ? `<tr><td>Employee ID</td><td>${empId}</td></tr>` : ''}
      <tr><td>Designation</td><td>${desig}</td></tr>
      ${dept ? `<tr><td>Department</td><td>${dept}</td></tr>` : ''}
      <tr><td>Date of Joining</td><td>${fmt(joinDate)}</td></tr>
      <tr><td>Last Working Day</td><td>${fmt(lastDate)}</td></tr>
      ${dur ? `<tr><td>Total Experience</td><td>${dur}</td></tr>` : ''}
    </table>

    <p class="cert-p">${
      reason === 'completed'
        ? he + ' completed ' + his + ' term of employment with the Company on <strong>' + fmt(lastDate) + '</strong>.'
        : 'Upon resignation, ' + he.toLowerCase() + ' was relieved from the services of the Company with effect from <strong>' + fmt(lastDate) + '</strong>, after completing the required formalities.'
    }</p>

    <p class="cert-p">During ${his} tenure with us, ${his} work performance was <strong>${rating}</strong> and ${his} conduct was found to be good.</p>

    <p class="cert-p">We thank ${him} for ${his} contributions to the Company and wish ${him} every success in all future endeavours.</p>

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
    title: `Experience Certificate - ${f.candidateName || 'Employee'}`,
    css: EXPERIENCE_CSS,
    bodyHtml,
  });
}
