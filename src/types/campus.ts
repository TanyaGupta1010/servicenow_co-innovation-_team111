export type DepartmentName =
  | 'Finance Department'
  | 'Scholarship Office'
  | 'Academic Office'
  | 'Hostel Administration'
  | 'IT Support'
  | 'Student Affairs';

export type ConcernCategory =
  | 'Scholarships & Financial Aid'
  | 'Fee & Payments'
  | 'Academics & Examinations'
  | 'Hostel & Accommodation'
  | 'IT & Technical Support'
  | 'Student Affairs'
  | 'Other Concerns';

export type CaseStatus =
  | 'Submitted'
  | 'Assigned'
  | 'Under Review'
  | 'More Information Needed'
  | 'Resolved';

export type CasePriority = 'Low' | 'Medium' | 'High';

export type UserRole = 'student' | 'department' | 'management';

export type TimelineEventType =
  | 'submitted'
  | 'assigned'
  | 'status_changed'
  | 'transferred'
  | 'note_added'
  | 'info_requested'
  | 'student_reply'
  | 'resolved';

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  timestamp: string;
  actor: string;
  actorRole: 'Student' | 'Department Staff' | 'Routing System';
  department?: DepartmentName;
  title: string;
  description: string;
  fromDepartment?: DepartmentName;
  toDepartment?: DepartmentName;
  transferReason?: string;
  internalNote?: string;
  isInternal?: boolean;
}

export interface SupportCase {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentProgram: string;
  subject: string;
  originalConcern: string;
  additionalDetails?: string;
  category: ConcernCategory;
  initialDepartment: DepartmentName;
  currentDepartment: DepartmentName;
  assignedOwner: string | null;
  status: CaseStatus;
  priority: CasePriority;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  resolutionMessage?: string;
  infoRequestMessage?: string;
  transferCount: number;
  transferredFromDepartments: DepartmentName[];
  timeline: TimelineEvent[];
  isDemoRecord?: boolean;
}

export interface StudentNotification {
  id: string;
  caseId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'transfer' | 'status' | 'info_request' | 'resolved';
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  program: string;
  semester: string;
  hostel: string;
}

export interface DepartmentMeta {
  name: DepartmentName;
  shortName: string;
  lead: string;
  staffMembers: string[];
  email: string;
  slaHours: number;
  description: string;
  handles: string[];
}
