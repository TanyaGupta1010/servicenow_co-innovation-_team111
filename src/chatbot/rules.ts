import { CasePriority, ConcernCategory, DepartmentName } from '../types/campus';
import { IntentId } from './types';

export interface IntentRule {
  id: IntentId;
  category: ConcernCategory;
  department: DepartmentName;
  priority: CasePriority;
  keywords: { term: string; weight: number }[];
  phrases: { phrase: string; weight: number }[];
  subjectTemplate: string;
  acknowledgement: string;
  followUpQuestion: string;
  followUpSuggestions: string[];
}

export const INTENT_RULES: IntentRule[] = [
  {
    id: 'scholarship_disbursement',
    category: 'Scholarships & Financial Aid',
    department: 'Finance Department',
    priority: 'Medium',
    keywords: [
      { term: 'scholarship', weight: 4 },
      { term: 'stipend', weight: 4 },
      { term: 'fellowship', weight: 4 },
      { term: 'grant', weight: 3 },
      { term: 'credited', weight: 4 },
      { term: 'credit', weight: 3 },
      { term: 'disbursed', weight: 4 },
      { term: 'disbursement', weight: 4 },
      { term: 'bank', weight: 2 },
      { term: 'approved', weight: 3 },
      { term: 'received', weight: 2 },
    ],
    phrases: [
      { phrase: 'not credited', weight: 6 },
      { phrase: 'not been credited', weight: 7 },
      { phrase: 'scholarship has been approved', weight: 6 },
      { phrase: 'amount not received', weight: 5 },
      { phrase: 'bank account', weight: 3 },
    ],
    subjectTemplate: 'Approved scholarship disbursement not credited to bank account',
    acknowledgement:
      "I understand that your scholarship has been approved, but the amount hasn't reached your account yet. I'll help direct this to the appropriate team.",
    followUpQuestion:
      'To help the Finance and Scholarship teams verify the transfer quickly, could you share the scholarship scheme name, approval date, or whether your bank account details were recently updated?',
    followUpSuggestions: [
      'Merit-cum-Means Scholarship, approved 2 weeks ago',
      'Bank account is active and Aadhaar-seeded',
      'No extra details, proceed to summary',
    ],
  },
  {
    id: 'scholarship_status_eligibility',
    category: 'Scholarships & Financial Aid',
    department: 'Scholarship Office',
    priority: 'Medium',
    keywords: [
      { term: 'scholarship', weight: 5 },
      { term: 'financial', weight: 3 },
      { term: 'aid', weight: 3 },
      { term: 'merit', weight: 3 },
      { term: 'eligibility', weight: 4 },
      { term: 'eligible', weight: 4 },
      { term: 'renewal', weight: 4 },
      { term: 'application', weight: 2 },
      { term: 'freeship', weight: 4 },
      { term: 'waiver', weight: 3 },
      { term: 'income', weight: 2 },
    ],
    phrases: [
      { phrase: 'financial aid', weight: 5 },
      { phrase: 'scholarship status', weight: 6 },
      { phrase: 'scholarship application', weight: 5 },
      { phrase: 'fee waiver', weight: 4 },
    ],
    subjectTemplate: 'Scholarship eligibility and application verification inquiry',
    acknowledgement:
      'I understand you have a query regarding your scholarship application or financial aid eligibility. I can route this directly to the Scholarship Office.',
    followUpQuestion:
      'Could you mention which scholarship program you applied for and whether you have an application reference ID or pending document?',
    followUpSuggestions: [
      'State Post-Matric Scholarship renewal pending',
      'Checking merit scholarship eligibility for this semester',
      'No extra details, proceed to summary',
    ],
  },
  {
    id: 'fee_duplicate_refund',
    category: 'Fee & Payments',
    department: 'Finance Department',
    priority: 'High',
    keywords: [
      { term: 'refund', weight: 5 },
      { term: 'duplicate', weight: 5 },
      { term: 'twice', weight: 4 },
      { term: 'double', weight: 4 },
      { term: 'excess', weight: 3 },
      { term: 'reimbursement', weight: 4 },
      { term: 'fee', weight: 3 },
      { term: 'deducted', weight: 3 },
    ],
    phrases: [
      { phrase: 'charged twice', weight: 6 },
      { phrase: 'duplicate payment', weight: 7 },
      { phrase: 'fee refund', weight: 6 },
      { phrase: 'paid twice', weight: 6 },
    ],
    subjectTemplate: 'Duplicate fee deduction / refund reconciliation request',
    acknowledgement:
      'I understand you are requesting a refund or reporting a duplicate fee charge. I will prepare this for the Finance Department.',
    followUpQuestion:
      'Please share the transaction date, payment mode (UPI/Card/NEFT), or transaction reference number if you have it handy.',
    followUpSuggestions: [
      'Paid via UPI yesterday, debited twice',
      'Dropped course within add/drop window',
      'No extra details, proceed to summary',
    ],
  },
  {
    id: 'fee_payment_pending',
    category: 'Fee & Payments',
    department: 'Finance Department',
    priority: 'High',
    keywords: [
      { term: 'fee', weight: 4 },
      { term: 'fees', weight: 4 },
      { term: 'tuition', weight: 4 },
      { term: 'payment', weight: 4 },
      { term: 'deducted', weight: 4 },
      { term: 'debited', weight: 4 },
      { term: 'upi', weight: 3 },
      { term: 'challan', weight: 4 },
      { term: 'unpaid', weight: 4 },
      { term: 'reflected', weight: 3 },
    ],
    phrases: [
      { phrase: 'not updated', weight: 4 },
      { phrase: 'not reflected', weight: 5 },
      { phrase: 'deducted from bank', weight: 5 },
      { phrase: 'payment failed', weight: 5 },
    ],
    subjectTemplate: 'Fee payment deducted but portal ledger not updated',
    acknowledgement:
      'It looks like your fee payment went through on your bank side but has not updated on the university ledger yet. I will route this to the Finance Department.',
    followUpQuestion:
      'Could you provide the approximate payment amount, date of transaction, and UPI/bank reference number?',
    followUpSuggestions: [
      'Paid semester tuition via UPI, shows pending',
      'Payment failed after OTP but amount debited',
      'No extra details, proceed to summary',
    ],
  },
  {
    id: 'fee_receipt',
    category: 'Fee & Payments',
    department: 'Finance Department',
    priority: 'Low',
    keywords: [
      { term: 'receipt', weight: 6 },
      { term: 'invoice', weight: 5 },
      { term: 'statement', weight: 3 },
      { term: 'challan', weight: 4 },
      { term: 'fee', weight: 3 },
      { term: 'download', weight: 2 },
    ],
    phrases: [
      { phrase: 'fee receipt', weight: 7 },
      { phrase: 'receipt not generated', weight: 7 },
    ],
    subjectTemplate: 'Fee receipt generation and ledger copy request',
    acknowledgement:
      'I can help route your fee receipt request directly to the Finance Department accounts desk.',
    followUpQuestion:
      'Which semester or fee head (tuition, hostel, or exam fee) do you need the receipt for?',
    followUpSuggestions: [
      'Current semester tuition fee receipt',
      'Need stamped receipt for education loan',
      'No extra details, proceed to summary',
    ],
  },
  {
    id: 'academic_exam_form',
    category: 'Academics & Examinations',
    department: 'Academic Office',
    priority: 'High',
    keywords: [
      { term: 'exam', weight: 5 },
      { term: 'examination', weight: 5 },
      { term: 'hall', weight: 3 },
      { term: 'ticket', weight: 3 },
      { term: 'admit', weight: 4 },
      { term: 'registration', weight: 3 },
      { term: 'elective', weight: 3 },
      { term: 'backlog', weight: 4 },
      { term: 'prerequisite', weight: 4 },
    ],
    phrases: [
      { phrase: 'exam form', weight: 7 },
      { phrase: 'hall ticket', weight: 6 },
      { phrase: 'admit card', weight: 6 },
      { phrase: 'course registration', weight: 5 },
    ],
    subjectTemplate: 'Examination form / course registration issue',
    acknowledgement:
      'I understand you are facing an issue with your examination form or course registration. I will direct this to the Academic Office.',
    followUpQuestion:
      'Which course code(s) or semester examination form is showing the error?',
    followUpSuggestions: [
      'End-semester exam form blocked by prerequisite check',
      'Elective subject missing from exam registration',
      'No extra details, proceed to summary',
    ],
  },
  {
    id: 'academic_marks_result',
    category: 'Academics & Examinations',
    department: 'Academic Office',
    priority: 'Medium',
    keywords: [
      { term: 'marks', weight: 5 },
      { term: 'grade', weight: 5 },
      { term: 'grades', weight: 5 },
      { term: 'result', weight: 5 },
      { term: 'results', weight: 5 },
      { term: 'cgpa', weight: 5 },
      { term: 'sgpa', weight: 5 },
      { term: 'transcript', weight: 5 },
      { term: 'revaluation', weight: 5 },
      { term: 'marksheet', weight: 5 },
    ],
    phrases: [
      { phrase: 'marks not updated', weight: 7 },
      { phrase: 'grade sheet', weight: 6 },
      { phrase: 'result withheld', weight: 6 },
    ],
    subjectTemplate: 'Academic marks / grade sheet update inquiry',
    acknowledgement:
      'I see this concerns your marks, grades, or examination results. Let me route this to the Academic Office.',
    followUpQuestion:
      'Please share the subject code, semester, and whether this is for internal assessment or end-semester grades.',
    followUpSuggestions: [
      'Internal lab marks not reflected in portal',
      'Revaluation result update pending',
      'No extra details, proceed to summary',
    ],
  },
  {
    id: 'academic_attendance',
    category: 'Academics & Examinations',
    department: 'Academic Office',
    priority: 'Medium',
    keywords: [
      { term: 'attendance', weight: 6 },
      { term: 'absent', weight: 4 },
      { term: 'present', weight: 3 },
      { term: 'medical', weight: 3 },
      { term: 'condonation', weight: 5 },
      { term: 'lecture', weight: 3 },
      { term: 'lab', weight: 2 },
    ],
    phrases: [
      { phrase: 'attendance discrepancy', weight: 7 },
      { phrase: 'duty leave', weight: 5 },
      { phrase: 'shortage of attendance', weight: 6 },
    ],
    subjectTemplate: 'Course attendance record discrepancy',
    acknowledgement:
      'I understand there is a discrepancy in your recorded class or lab attendance. I will route this to the Academic Office.',
    followUpQuestion:
      'Which subject code is affected, and do you have faculty approval or a duty/medical leave date?',
    followUpSuggestions: [
      'Attended makeup lab with faculty permission',
      'Medical leave approved but ERP still marks absent',
      'No extra details, proceed to summary',
    ],
  },
  {
    id: 'hostel_maintenance',
    category: 'Hostel & Accommodation',
    department: 'Hostel Administration',
    priority: 'High',
    keywords: [
      { term: 'hostel', weight: 4 },
      { term: 'room', weight: 3 },
      { term: 'leakage', weight: 5 },
      { term: 'plumbing', weight: 5 },
      { term: 'water', weight: 3 },
      { term: 'geyser', weight: 5 },
      { term: 'electricity', weight: 4 },
      { term: 'fan', weight: 4 },
      { term: 'ac', weight: 3 },
      { term: 'repair', weight: 5 },
      { term: 'maintenance', weight: 5 },
      { term: 'broken', weight: 4 },
    ],
    phrases: [
      { phrase: 'not working', weight: 2 },
      { phrase: 'hostel maintenance', weight: 6 },
      { phrase: 'water leakage', weight: 6 },
    ],
    subjectTemplate: 'Hostel facility maintenance & repair request',
    acknowledgement:
      'I understand you have a maintenance or facility issue in your hostel. I will direct this to Hostel Administration.',
    followUpQuestion:
      'Could you confirm your hostel block name, room number, and whether this poses an urgent safety or water/power issue?',
    followUpSuggestions: [
      'Kaveri Hall, Room 314 — urgent electrical/plumbing issue',
      'Narmada Wing B — furniture or door lock repair needed',
      'No extra details, proceed to summary',
    ],
  },
  {
    id: 'hostel_allocation_mess',
    category: 'Hostel & Accommodation',
    department: 'Hostel Administration',
    priority: 'Medium',
    keywords: [
      { term: 'hostel', weight: 4 },
      { term: 'allotment', weight: 5 },
      { term: 'allocation', weight: 5 },
      { term: 'roommate', weight: 4 },
      { term: 'mess', weight: 5 },
      { term: 'dining', weight: 4 },
      { term: 'food', weight: 4 },
      { term: 'accommodation', weight: 5 },
      { term: 'warden', weight: 4 },
      { term: 'room', weight: 3 },
    ],
    phrases: [
      { phrase: 'room allocation', weight: 6 },
      { phrase: 'room change', weight: 6 },
      { phrase: 'mess complaint', weight: 6 },
    ],
    subjectTemplate: 'Hostel room allocation / mess services concern',
    acknowledgement:
      'I understand this is regarding hostel accommodation or dining mess services. I will route it to Hostel Administration.',
    followUpQuestion:
      'Please share your current hostel block/room (if allotted) and any specific dates or details you want included.',
    followUpSuggestions: [
      'Requesting room transfer for next semester',
      'Mess hygiene / meal schedule concern',
      'No extra details, proceed to summary',
    ],
  },
  {
    id: 'it_portal_login',
    category: 'IT & Technical Support',
    department: 'IT Support',
    priority: 'High',
    keywords: [
      { term: 'portal', weight: 4 },
      { term: 'login', weight: 5 },
      { term: 'password', weight: 5 },
      { term: 'reset', weight: 4 },
      { term: 'locked', weight: 4 },
      { term: 'sso', weight: 5 },
      { term: 'erp', weight: 4 },
      { term: 'lms', weight: 4 },
      { term: '2fa', weight: 5 },
      { term: 'email', weight: 3 },
      { term: 'credentials', weight: 4 },
    ],
    phrases: [
      { phrase: 'cannot login', weight: 6 },
      { phrase: 'unable to login', weight: 6 },
      { phrase: 'password reset', weight: 7 },
      { phrase: 'portal not working', weight: 6 },
    ],
    subjectTemplate: 'Student portal / institutional account access issue',
    acknowledgement:
      'I understand you are having trouble signing into the student portal or resetting your credentials. I will route this to IT Support.',
    followUpQuestion:
      'Which system is affected (Student ERP, LMS, or Institutional Email), and are you seeing a specific error message?',
    followUpSuggestions: [
      'Student ERP shows invalid credentials after password change',
      'Locked out due to 2FA device change',
      'No extra details, proceed to summary',
    ],
  },
  {
    id: 'it_wifi_network',
    category: 'IT & Technical Support',
    department: 'IT Support',
    priority: 'Medium',
    keywords: [
      { term: 'wifi', weight: 6 },
      { term: 'wi-fi', weight: 6 },
      { term: 'internet', weight: 5 },
      { term: 'network', weight: 4 },
      { term: 'eduroam', weight: 6 },
      { term: 'lan', weight: 4 },
      { term: 'connectivity', weight: 5 },
      { term: 'disconnecting', weight: 4 },
    ],
    phrases: [
      { phrase: 'wifi not working', weight: 7 },
      { phrase: 'wi-fi connectivity', weight: 7 },
    ],
    subjectTemplate: 'Campus / hostel Wi-Fi connectivity issue',
    acknowledgement:
      'I see you are experiencing campus or hostel network connectivity issues. I will direct this to IT Support.',
    followUpQuestion:
      'Where are you experiencing the issue (academic block, library, or hostel wing) and on which device?',
    followUpSuggestions: [
      'Kaveri Hostel 3rd floor — laptop 802.1X auth failing',
      'Academic block Wi-Fi drops every few minutes',
      'No extra details, proceed to summary',
    ],
  },
  {
    id: 'student_affairs_id_card',
    category: 'Student Affairs',
    department: 'Student Affairs',
    priority: 'Low',
    keywords: [
      { term: 'id', weight: 4 },
      { term: 'card', weight: 4 },
      { term: 'rfid', weight: 5 },
      { term: 'lost', weight: 3 },
      { term: 'damaged', weight: 3 },
      { term: 'bonafide', weight: 5 },
      { term: 'noc', weight: 5 },
      { term: 'certificate', weight: 4 },
      { term: 'club', weight: 4 },
      { term: 'event', weight: 3 },
    ],
    phrases: [
      { phrase: 'id card', weight: 7 },
      { phrase: 'smart card', weight: 6 },
      { phrase: 'bonafide certificate', weight: 7 },
      { phrase: 'student activities', weight: 6 },
    ],
    subjectTemplate: 'Student ID card / official certificate request',
    acknowledgement:
      'I understand you need assistance with a student ID card, certificate, or campus affairs matter. I will route this to Student Affairs.',
    followUpQuestion:
      'Could you let me know whether this is a lost/damaged ID card replacement or a specific letter/approval you need?',
    followUpSuggestions: [
      'ID card chip damaged, needs replacement',
      'Need bonafide certificate for internship/visa',
      'No extra details, proceed to summary',
    ],
  },
  {
    id: 'student_affairs_general',
    category: 'Student Affairs',
    department: 'Student Affairs',
    priority: 'Low',
    keywords: [
      { term: 'club', weight: 4 },
      { term: 'society', weight: 4 },
      { term: 'sports', weight: 4 },
      { term: 'counseling', weight: 4 },
      { term: 'welfare', weight: 4 },
      { term: 'grievance', weight: 4 },
      { term: 'mentor', weight: 3 },
      { term: 'affairs', weight: 4 },
    ],
    phrases: [
      { phrase: 'student affairs', weight: 6 },
      { phrase: 'campus event', weight: 5 },
    ],
    subjectTemplate: 'General student welfare / campus activities inquiry',
    acknowledgement:
      'I can connect this concern with the Student Affairs office, who coordinate student welfare and campus activities.',
    followUpQuestion:
      'Is there any additional context, club name, or timeline you would like included before I create your case?',
    followUpSuggestions: [
      'Event venue permission for student technical club',
      'General student welfare advisory request',
      'No extra details, proceed to summary',
    ],
  },
];

export const CATEGORY_DEFAULT_RULE: Record<
  ConcernCategory,
  { department: DepartmentName; priority: CasePriority; promptHint: string }
> = {
  'Scholarships & Financial Aid': {
    department: 'Scholarship Office',
    priority: 'Medium',
    promptHint: 'Tell me about your scholarship application, approval, or disbursement concern.',
  },
  'Fee & Payments': {
    department: 'Finance Department',
    priority: 'High',
    promptHint: 'Describe your tuition payment, receipt, duplicate deduction, or refund issue.',
  },
  'Academics & Examinations': {
    department: 'Academic Office',
    priority: 'Medium',
    promptHint: 'Share what happened with your exam form, grades, registration, or attendance.',
  },
  'Hostel & Accommodation': {
    department: 'Hostel Administration',
    priority: 'Medium',
    promptHint: 'Describe your hostel room, maintenance repair, or mess concern.',
  },
  'IT & Technical Support': {
    department: 'IT Support',
    priority: 'Medium',
    promptHint: 'Tell me which portal, account login, or Wi-Fi network is having issues.',
  },
  'Student Affairs': {
    department: 'Student Affairs',
    priority: 'Low',
    promptHint: 'Describe your ID card, certificate, club activity, or general campus concern.',
  },
  'Other Concerns': {
    department: 'Student Affairs',
    priority: 'Low',
    promptHint: 'Describe your concern in everyday words — we will make sure it reaches the right team.',
  },
};
