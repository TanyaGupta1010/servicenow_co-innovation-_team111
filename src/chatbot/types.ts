import { CasePriority, ConcernCategory, DepartmentName } from '../types/campus';

export type IntentId =
  | 'scholarship_disbursement'
  | 'scholarship_status_eligibility'
  | 'fee_payment_pending'
  | 'fee_duplicate_refund'
  | 'fee_receipt'
  | 'academic_exam_form'
  | 'academic_marks_result'
  | 'academic_attendance'
  | 'hostel_maintenance'
  | 'hostel_allocation_mess'
  | 'it_portal_login'
  | 'it_wifi_network'
  | 'student_affairs_id_card'
  | 'student_affairs_general'
  | 'greeting'
  | 'ambiguous'
  | 'unknown';

export type ConversationStage =
  | 'idle'
  | 'clarifying'
  | 'awaiting_details'
  | 'awaiting_confirmation'
  | 'submitted';

export interface IntentScore {
  intent: IntentId;
  category: ConcernCategory;
  department: DepartmentName;
  score: number;
  matchedKeywords: string[];
  priority: CasePriority;
}

export interface IntentDetectionResult {
  topIntent: IntentScore;
  runnerUp: IntentScore | null;
  confidence: 'high' | 'medium' | 'low';
  isAmbiguous: boolean;
}

export interface ChatSummaryDraft {
  subject: string;
  originalConcern: string;
  additionalDetails?: string;
  category: ConcernCategory;
  department: DepartmentName;
  priority: CasePriority;
}

export interface ChatMessage {
  id: string;
  sender: 'student' | 'assistant';
  text: string;
  timestamp: string;
  quickReplies?: string[];
  classificationPreview?: {
    category: ConcernCategory;
    department: DepartmentName;
    confidence: 'high' | 'medium' | 'low';
    priority: CasePriority;
  };
  summaryDraft?: ChatSummaryDraft;
  createdCaseId?: string;
}

export interface ChatbotSessionState {
  stage: ConversationStage;
  preselectedCategory?: ConcernCategory;
  originalConcern: string;
  additionalDetails: string;
  detectedIntent?: IntentId;
  category?: ConcernCategory;
  department?: DepartmentName;
  priority: CasePriority;
  subject: string;
  clarificationPromptCount: number;
  messages: ChatMessage[];
}
