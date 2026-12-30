import { DCI_LOGO, DCI_SEAL } from './assets.js';
import { APPOINTMENT_CSS } from './sheetStyles.js';
import { esc, fmt, fmtINR, fmtTime, inrWords, wrapDocumentHtml } from './sharedHelpers.js';

export function renderAppointmentHtml(fields = {}, settings = {}) {
  const f = fields;
  const name = esc(f.candidateName || '[Candidate Name]');
  const refNo = esc(f.refNo || '');
  const lDate = f.letterDate || new Date().toISOString().slice(0, 10);
  const desig = esc(f.designation || '[Designation]');
  const dept = esc(f.department || '[Department]');
  const reporting = esc(f.reportingTo || '[Manager Name]');
  const empType = esc(f.empType || 'Full-time');
  const joinDate = f.joiningDate || '';
  const location = esc(f.workLocation || 'Dindigul Office');
  const ctc = f.ctcAmount || '';
  const grossEntered = !!f.monthlyGross;
  const monthly = f.monthlyGross || (ctc ? Math.round(parseInt(ctc, 10) / 12) : '');
  const probation = esc(f.probation || '3');
  const notice = esc(f.noticePeriod || '30');
  const startT = f.startTime || '09:00';
  const endT = f.endTime || '18:00';
  const days = esc(f.workDays || 'Monday to Friday');
  const sigName = esc(f.signatoryName || settings.signatoryName || '[Authorised Signatory]');
  const sigDesig = esc(f.signatoryDesig || settings.signatoryDesig || '[Designation]');
  const uploadedSignature = f.signatureDataUrl || settings.signatorySignatureDataUrl || '';
  const cin = esc(f.cin || settings.cin || '');
  const monthlyDisplay = monthly ? fmtINR(monthly) : '[Monthly Amount]';
  const ctcWords = ctc ? 'Rupees ' + inrWords(parseInt(ctc, 10)) + ' Only' : '[Amount in words]';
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
        Letter of Appointment — ${name}${refNo ? ' &nbsp;|&nbsp; Ref: ' + refNo : ''}</div>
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
    <div class="letter-to">
      <div style="color:#6b7280;font-size:11.5px">To,</div>
      <div class="name">${name}</div>
    </div>
    <div class="doc-title"><span>Letter of Appointment</span><small>Position: ${desig}</small></div>
    <p>Dear <strong>${name}</strong>,</p>
    <p>We are pleased to appoint you as <strong class="orange-accent">${desig}</strong> with <strong>DCI Technologies Private Limited</strong> (“the Company”), with effect from <strong>${fmt(joinDate)}</strong>, on the terms set out below.</p>

    <div class="section-heading">1. Appointment Details</div>
    <table class="details-table">
      <tr><td>Designation</td><td><strong>${desig}</strong></td></tr>
      <tr><td>Department</td><td>${dept}</td></tr>
      <tr><td>Employment Type</td><td>${empType}</td></tr>
      <tr><td>Reporting To</td><td>${reporting}</td></tr>
      <tr><td>Date of Joining</td><td>${fmt(joinDate)}</td></tr>
      <tr><td>Work Location</td><td>${location}</td></tr>
      <tr><td>Working Hours</td><td>${fmtTime(startT)} to ${fmtTime(endT)}, ${days}</td></tr>
      <tr><td>Probation Period</td><td>${probation} months from the date of joining</td></tr>
      <tr><td>Notice Period</td><td>${notice} days</td></tr>
    </table>

    <div class="section-heading">2. Compensation</div>
    <div class="comp-card">
      <div class="comp-main"><span class="comp-lbl">Annual CTC</span><span class="comp-val">${ctc ? fmtINR(ctc) : '[Annual CTC]'}</span><span class="comp-words">${ctcWords}</span></div>
      <div class="comp-side"><span class="comp-lbl">${grossEntered ? 'Monthly Gross' : 'Monthly CTC (Approx.)'}</span><span class="comp-val sm">${monthlyDisplay}</span></div>
    </div>
    <p class="note">Subject to statutory deductions as applicable. A detailed salary breakup will be shared separately.</p>`;

  const page2 = `
    <div class="section-heading">3. Terms and Conditions</div>
    <ol class="terms-list">
      <li><strong>Verification.</strong> This appointment is subject to satisfactory verification of your documents, qualifications and references.</li>
      <li><strong>Policies and Conduct.</strong> You shall comply with all Company rules and policies as amended from time to time.</li>
      <li><strong>Confidentiality.</strong> You shall keep all Company and client information strictly confidential, during and after your employment.</li>
      <li><strong>Exclusive Service.</strong> You shall not take up any other employment or business activity without the Company’s prior written consent.</li>
    </ol>
    <ol class="terms-list" style="counter-reset:t 4">
      <li><strong>Termination.</strong> Either party may end the employment by giving the notice period stated above, or salary in lieu. The Company may terminate without notice in case of misconduct or breach of these terms.</li>
      <li><strong>Governing Law.</strong> This appointment is governed by the laws of India, with jurisdiction at the courts of Dindigul, Tamil Nadu.</li>
    </ol>

    <p style="margin-top:14px">We welcome you to DCI Technologies and wish you a successful career with us.</p>
    <p style="margin-top:14px;margin-bottom:0">Yours sincerely,</p>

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
    <div class="section-heading">Acceptance</div>
    <p style="margin-bottom:6px">I, <strong>${name}</strong>, accept this appointment on the terms stated above.</p>
    <div class="ack-grid">
      <div><div class="ack-line"></div>Signature of Employee</div>
      <div><div class="ack-line"></div>Date</div>
    </div>
    </div>`;

  return wrapDocumentHtml({
    title: `Appointment Letter - ${f.candidateName || 'Candidate'}`,
    css: APPOINTMENT_CSS,
    bodyHtml: '<div class="pages">' + page(1, headerFull, page1) + page(2, headerCompact, page2) + '</div>',
  });
}
