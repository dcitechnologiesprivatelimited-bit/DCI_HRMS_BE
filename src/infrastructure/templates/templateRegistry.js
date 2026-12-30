import { renderPayslipHtml } from './payslipTemplate.js';
import { renderAppointmentHtml } from './appointmentTemplate.js';
import { renderExperienceHtml } from './experienceTemplate.js';
import { renderIdCardHtml } from './idCardTemplate.js';
import { renderAgreementHtml } from './agreementTemplate.js';
import { renderRelievingHtml } from './relievingTemplate.js';

export const DOCUMENT_TYPES = [
  {
    type: 'payslip',
    label: 'Payslip',
    description: 'Monthly salary slip with earnings, deductions & net pay',
    fields: [
      { key: 'candidateName', label: 'Employee Name', type: 'text', required: true },
      { key: 'empId', label: 'Employee ID', type: 'text' },
      { key: 'joiningDate', label: 'Date of Joining', type: 'date' },
      { key: 'designation', label: 'Designation', type: 'text' },
      { key: 'department', label: 'Department', type: 'text' },
      { key: 'pan', label: 'PAN (optional)', type: 'text' },
      { key: 'bankAcc', label: 'Bank A/C (optional)', type: 'text' },
      { key: 'payMonth', label: 'Pay Month', type: 'month', required: true },
      { key: 'workDays', label: 'Working Days', type: 'number' },
      { key: 'paidDays', label: 'Days Paid', type: 'number' },
      { key: 'basic', label: 'Basic Salary', type: 'number' },
      { key: 'hra', label: 'HRA', type: 'number' },
      { key: 'conveyance', label: 'Conveyance', type: 'number' },
      { key: 'special', label: 'Special Allowance', type: 'number' },
      { key: 'otherEarn', label: 'Other Earnings', type: 'number' },
      { key: 'pf', label: 'Provident Fund', type: 'number' },
      { key: 'esi', label: 'ESI', type: 'number' },
      { key: 'ptax', label: 'Professional Tax', type: 'number' },
      { key: 'tds', label: 'TDS', type: 'number' },
      { key: 'otherDed', label: 'Other Deductions', type: 'number' },
      { key: 'cin', label: 'Company CIN (optional)', type: 'text' },
    ],
  },
  {
    type: 'appointment_letter',
    label: 'Appointment Letter',
    description: '2-page official Letter of Appointment with CTC & terms',
    fields: [
      { key: 'candidateName', label: 'Candidate Full Name', type: 'text', required: true },
      { key: 'refNo', label: 'Reference No. (optional)', type: 'text' },
      { key: 'letterDate', label: 'Date of Letter', type: 'date', required: true },
      { key: 'empType', label: 'Employment Type', type: 'select', options: ['Full-Time', 'Part-Time', 'Contract', 'Internship'] },
      { key: 'designation', label: 'Designation / Job Title', type: 'text', required: true },
      { key: 'department', label: 'Department', type: 'text' },
      { key: 'reportingTo', label: 'Reporting To', type: 'text' },
      { key: 'joiningDate', label: 'Date of Joining', type: 'date' },
      { key: 'workLocation', label: 'Work Location', type: 'text' },
      { key: 'ctcAmount', label: 'Annual CTC (INR)', type: 'number' },
      { key: 'monthlyGross', label: 'Monthly Gross (optional)', type: 'number' },
      { key: 'probation', label: 'Probation Period (months)', type: 'text' },
      { key: 'noticePeriod', label: 'Notice Period (days)', type: 'text' },
      { key: 'startTime', label: 'Work Start Time', type: 'time' },
      { key: 'endTime', label: 'Work End Time', type: 'time' },
      { key: 'workDays', label: 'Working Days', type: 'text' },
      { key: 'signatoryName', label: 'Authorised Signatory Name', type: 'text' },
      { key: 'signatoryDesig', label: 'Signatory Designation', type: 'text' },
      { key: 'signatureDataUrl', label: 'Authorised Signature (PNG/JPG)', type: 'image' },
      { key: 'cin', label: 'Company CIN (optional)', type: 'text' },
    ],
  },
  {
    type: 'experience_certificate',
    label: 'Experience Certificate',
    description: 'Official tenure & performance experience certificate',
    fields: [
      { key: 'honorific', label: 'Title', type: 'select', options: ['Mr.', 'Ms.', 'Mrs.'] },
      { key: 'candidateName', label: 'Employee Name', type: 'text', required: true },
      { key: 'designation', label: 'Designation', type: 'text', required: true },
      { key: 'department', label: 'Department (optional)', type: 'text' },
      { key: 'empId', label: 'Employee ID (optional)', type: 'text' },
      { key: 'joiningDate', label: 'Date of Joining', type: 'date' },
      { key: 'lastDate', label: 'Last Working Day', type: 'date' },
      { key: 'reason', label: 'Reason for Leaving', type: 'select', options: ['resigned', 'completed'] },
      { key: 'rating', label: 'Performance', type: 'select', options: ['Excellent', 'Very Good', 'Good', 'Satisfactory'] },
      { key: 'refNo', label: 'Reference No. (optional)', type: 'text' },
      { key: 'letterDate', label: 'Date of Issue', type: 'date' },
      { key: 'signatoryName', label: 'Authorised Signatory Name', type: 'text' },
      { key: 'signatoryDesig', label: 'Signatory Designation', type: 'text' },
      { key: 'signatureDataUrl', label: 'Authorised Signature (PNG/JPG)', type: 'image' },
      { key: 'cin', label: 'Company CIN (optional)', type: 'text' },
    ],
  },
  {
    type: 'id_card',
    label: 'ID Card',
    description: 'Front & Back DCI Employee ID Card with photo & QR',
    fields: [
      { key: 'name', label: 'Full Name', type: 'text', required: true },
      { key: 'role', label: 'Designation', type: 'text', required: true },
      { key: 'id', label: 'Employee ID', type: 'text', required: true },
      { key: 'blood', label: 'Blood Group', type: 'text' },
      { key: 'phone', label: 'Phone', type: 'text' },
      { key: 'photoDataUrl', label: 'Employee Photo', type: 'image' },
      { key: 'photoShape', label: 'Photo Frame Shape', type: 'select', options: ['circle', 'rounded', 'squircle', 'hex'] },
      { key: 'photoZoom', label: 'Photo Zoom (%)', type: 'range', min: 70, max: 200 },
      { key: 'photoY', label: 'Photo Up / Down', type: 'range', min: -120, max: 120 },
      { key: 'photoX', label: 'Photo Left / Right', type: 'range', min: -120, max: 120 },
    ],
  },
  {
    type: 'employee_agreement',
    label: 'Employee Agreement',
    description: '2-page Employment & NDA Agreement with IP & terms',
    fields: [
      { key: 'candidateName', label: 'Employee Full Name', type: 'text', required: true },
      { key: 'empId', label: 'Employee ID', type: 'text' },
      { key: 'address', label: 'Employee Address', type: 'text' },
      { key: 'refNo', label: 'Reference No. (optional)', type: 'text' },
      { key: 'letterDate', label: 'Agreement Date', type: 'date' },
      { key: 'designation', label: 'Designation', type: 'text' },
      { key: 'department', label: 'Department', type: 'text' },
      { key: 'joiningDate', label: 'Effective Joining Date', type: 'date' },
      { key: 'workLocation', label: 'Work Location', type: 'text' },
      { key: 'ctcAmount', label: 'Annual CTC (INR)', type: 'number' },
      { key: 'probation', label: 'Probation (months)', type: 'text' },
      { key: 'noticePeriod', label: 'Notice Period (days)', type: 'text' },
      { key: 'nonCompeteMonths', label: 'Non-Solicitation (months)', type: 'text' },
      { key: 'signatoryName', label: 'Authorised Signatory Name', type: 'text' },
      { key: 'signatoryDesig', label: 'Signatory Designation', type: 'text' },
      { key: 'signatureDataUrl', label: 'Authorised Signature (PNG/JPG)', type: 'image' },
      { key: 'cin', label: 'Company CIN (optional)', type: 'text' },
    ],
  },
  {
    type: 'relieving_letter',
    label: 'Relieving Letter',
    description: 'Official Relieving & Clearance Letter',
    fields: [
      { key: 'honorific', label: 'Title', type: 'select', options: ['Mr.', 'Ms.', 'Mrs.'] },
      { key: 'candidateName', label: 'Employee Name', type: 'text', required: true },
      { key: 'empId', label: 'Employee ID', type: 'text' },
      { key: 'designation', label: 'Designation', type: 'text' },
      { key: 'department', label: 'Department', type: 'text' },
      { key: 'joiningDate', label: 'Date of Joining', type: 'date' },
      { key: 'resignationDate', label: 'Resignation Date', type: 'date' },
      { key: 'lastDate', label: 'Last Working Day', type: 'date' },
      { key: 'refNo', label: 'Reference No. (optional)', type: 'text' },
      { key: 'letterDate', label: 'Date of Issue', type: 'date' },
      { key: 'signatoryName', label: 'Authorised Signatory Name', type: 'text' },
      { key: 'signatoryDesig', label: 'Signatory Designation', type: 'text' },
      { key: 'signatureDataUrl', label: 'Authorised Signature (PNG/JPG)', type: 'image' },
      { key: 'cin', label: 'Company CIN (optional)', type: 'text' },
    ],
  },
];

export function buildDefaultFields(docType, employee = {}, settings = {}, extra = {}) {
  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = today.slice(0, 7);
  const sal = employee.salary || {};

  const common = {
    candidateName: employee.fullName || '',
    empId: employee.employeeId || '',
    honorific: employee.honorific || 'Mr.',
    designation: employee.designation || '',
    department: employee.department || '',
    joiningDate: employee.joiningDate || '',
    pan: employee.pan || '',
    bankAcc: employee.bankAccount || '',
    cin: settings.cin || '',
    signatoryName: settings.signatoryName || 'Authorized Signatory',
    signatoryDesig: settings.signatoryDesig || 'Head - Human Resources',
    signatureDataUrl: settings.signatorySignatureDataUrl || '',
    letterDate: today,
  };

  if (docType === 'payslip') {
    return {
      ...common,
      payMonth: extra.payMonth || currentMonth,
      workDays: extra.workDays ?? 22,
      paidDays: extra.paidDays ?? 22,
      basic: extra.basic ?? sal.basic ?? 0,
      hra: extra.hra ?? sal.hra ?? 0,
      conveyance: extra.conveyance ?? sal.conveyance ?? 0,
      special: extra.special ?? sal.special ?? 0,
      otherEarn: extra.otherEarn ?? sal.otherEarn ?? 0,
      pf: extra.pf ?? sal.pf ?? 0,
      esi: extra.esi ?? sal.esi ?? 0,
      ptax: extra.ptax ?? sal.ptax ?? 0,
      tds: extra.tds ?? sal.tds ?? 0,
      otherDed: extra.otherDed ?? sal.otherDed ?? 0,
    };
  }

  if (docType === 'appointment_letter') {
    return {
      ...common,
      refNo: `DCI/APPT/${new Date().getFullYear()}/${employee.employeeId || '001'}`,
      empType: employee.employmentType || 'Full-Time',
      reportingTo: employee.reportingTo || 'Managing Director',
      workLocation: employee.workLocation || 'Dindigul Office',
      ctcAmount: sal.ctcAmount || 600000,
      monthlyGross: sal.monthlyGross || '',
      probation: String(employee.probation || '6').replace(/\D/g, '') || '6',
      noticePeriod: String(employee.noticePeriod || '60').replace(/\D/g, '') || '60',
      startTime: employee.workStartTime || '09:30',
      endTime: employee.workEndTime || '18:30',
      workDays: employee.workDays || 'Monday to Friday',
    };
  }

  if (docType === 'experience_certificate') {
    return {
      ...common,
      refNo: `DCI/EXP/${new Date().getFullYear()}/${employee.employeeId || '001'}`,
      lastDate: employee.relievingDate || today,
      reason: 'resigned',
      rating: 'Excellent',
    };
  }

  if (docType === 'id_card') {
    return {
      name: employee.fullName || '',
      role: employee.designation || '',
      id: employee.employeeId || '',
      blood: employee.bloodGroup || 'O+',
      phone: employee.phone || '',
      photoDataUrl: employee.photoDataUrl || '',
      photoShape: employee.photoShape || 'circle',
      photoZoom: employee.photoZoom ?? 100,
      photoX: employee.photoX ?? 0,
      photoY: employee.photoY ?? 0,
    };
  }

  if (docType === 'employee_agreement') {
    return {
      ...common,
      refNo: `DCI/AGR/${new Date().getFullYear()}/${employee.employeeId || '001'}`,
      address: employee.address || '',
      workLocation: employee.workLocation || 'Dindigul Office',
      ctcAmount: sal.ctcAmount || 600000,
      probation: String(employee.probation || '6').replace(/\D/g, '') || '6',
      noticePeriod: String(employee.noticePeriod || '60').replace(/\D/g, '') || '60',
      nonCompeteMonths: '12',
    };
  }

  if (docType === 'relieving_letter') {
    return {
      ...common,
      refNo: `DCI/REL/${new Date().getFullYear()}/${employee.employeeId || '001'}`,
      resignationDate: '',
      lastDate: employee.relievingDate || today,
    };
  }

  return common;
}

export function renderDocumentHtml(docType, fields = {}, settings = {}) {
  switch (docType) {
    case 'payslip':
      return renderPayslipHtml(fields, settings);
    case 'appointment_letter':
      return renderAppointmentHtml(fields, settings);
    case 'experience_certificate':
      return renderExperienceHtml(fields, settings);
    case 'id_card':
      return renderIdCardHtml(fields);
    case 'employee_agreement':
      return renderAgreementHtml(fields, settings);
    case 'relieving_letter':
      return renderRelievingHtml(fields, settings);
    default:
      throw new Error(`Unsupported document type: ${docType}`);
  }
}
