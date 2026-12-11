import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CURRENT_STUDENT,
  DEMO_STUDENTS,
  DEPARTMENT_DIRECTORY,
  INITIAL_CASES,
  INITIAL_NOTIFICATIONS,
} from '../data/sampleData';
import {
  CasePriority,
  CaseStatus,
  ConcernCategory,
  DepartmentName,
  StudentNotification,
  StudentProfile,
  SupportCase,
  TimelineEvent,
  UserRole,
} from '../types/campus';

const STORAGE_KEYS = {
  CASES: 'campusconnect_cases_v1',
  NOTIFICATIONS: 'campusconnect_notifications_v1',
  ROLE: 'campusconnect_role_v1',
  DEPARTMENT: 'campusconnect_department_v1',
};

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

export interface CreateCaseInput {
  subject: string;
  originalConcern: string;
  additionalDetails?: string;
  category: ConcernCategory;
  department: DepartmentName;
  priority?: CasePriority;
  studentName?: string;
  studentId?: string;
  studentEmail?: string;
  studentProgram?: string;
}

export interface TransferCaseInput {
  caseId: string;
  toDepartment: DepartmentName;
  reason: string;
  internalNote?: string;
  actorName?: string;
}

export interface UpdateStatusInput {
  caseId: string;
  status: CaseStatus;
  actorName?: string;
  note?: string;
  infoRequestMessage?: string;
  resolutionMessage?: string;
}

interface CaseStoreContextValue {
  cases: SupportCase[];
  notifications: StudentNotification[];
  activeRole: UserRole;
  activeDepartment: DepartmentName;
  activeStudent: StudentProfile;
  toasts: ToastItem[];
  setActiveRole: (role: UserRole) => void;
  setActiveDepartment: (dept: DepartmentName) => void;
  setActiveStudentById: (studentId: string) => void;
  createCase: (input: CreateCaseInput) => SupportCase;
  transferCase: (input: TransferCaseInput) => void;
  updateCaseStatus: (input: UpdateStatusInput) => void;
  assignCaseOwner: (caseId: string, ownerName: string, actorName?: string) => void;
  addInternalNote: (caseId: string, note: string, actorName?: string) => void;
  submitStudentReply: (caseId: string, replyText: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  resetDemoData: () => void;
}

const CaseStoreContext = createContext<CaseStoreContextValue | undefined>(undefined);

const makeUniqueId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function generateNextCaseId(existingCases: SupportCase[]): string {
  const maxNum = existingCases.reduce((max, c) => {
    const match = /^CC-(\d+)$/.exec(c.id);
    if (!match) return max;
    const num = Number.parseInt(match[1], 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 1042);
  return `CC-${maxNum + 1}`;
}

export const CaseStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cases, setCases] = useState<SupportCase[]>(() =>
    loadFromStorage<SupportCase[]>(STORAGE_KEYS.CASES, INITIAL_CASES)
  );
  const [notifications, setNotifications] = useState<StudentNotification[]>(() =>
    loadFromStorage<StudentNotification[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS)
  );
  const [activeRole, setActiveRoleState] = useState<UserRole>(() =>
    loadFromStorage<UserRole>(STORAGE_KEYS.ROLE, 'student')
  );
  const [activeDepartment, setActiveDepartmentState] = useState<DepartmentName>(() =>
    loadFromStorage<DepartmentName>(STORAGE_KEYS.DEPARTMENT, 'Student Affairs')
  );
  const [activeStudent, setActiveStudent] = useState<StudentProfile>(CURRENT_STUDENT);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const setActiveStudentById = useCallback((studentId: string) => {
    const found = DEMO_STUDENTS.find((s) => s.id === studentId);
    if (found) setActiveStudent(found);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(cases));
    } catch {
      // Ignore storage quota issues
    }
  }, [cases]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    } catch {
      // Ignore storage quota issues
    }
  }, [notifications]);

  const setActiveRole = useCallback((role: UserRole) => {
    setActiveRoleState(role);
    try {
      window.localStorage.setItem(STORAGE_KEYS.ROLE, JSON.stringify(role));
    } catch {
      // Ignore
    }
  }, []);

  const setActiveDepartment = useCallback((dept: DepartmentName) => {
    setActiveDepartmentState(dept);
    try {
      window.localStorage.setItem(STORAGE_KEYS.DEPARTMENT, JSON.stringify(dept));
    } catch {
      // Ignore
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const createCase = useCallback(
    (input: CreateCaseInput): SupportCase => {
      const now = new Date().toISOString();
      const newId = generateNextCaseId(cases);
      const deptLead = DEPARTMENT_DIRECTORY[input.department].lead;

      const newCase: SupportCase = {
        id: newId,
        studentId: input.studentId ?? activeStudent.id,
        studentName: input.studentName ?? activeStudent.name,
        studentEmail: input.studentEmail ?? activeStudent.email,
        studentProgram: input.studentProgram ?? `${activeStudent.program} · ${activeStudent.semester}`,
        subject: input.subject.trim(),
        originalConcern: input.originalConcern.trim(),
        additionalDetails: input.additionalDetails?.trim() || undefined,
        category: input.category,
        initialDepartment: input.department,
        currentDepartment: input.department,
        assignedOwner: deptLead,
        status: 'Assigned',
        priority: input.priority ?? 'Medium',
        createdAt: now,
        updatedAt: now,
        transferCount: 0,
        transferredFromDepartments: [],
        timeline: [
          {
            id: makeUniqueId('evt-sub'),
            type: 'submitted',
            timestamp: now,
            actor: input.studentName ?? activeStudent.name,
            actorRole: 'Student',
            title: 'Case submitted via CampusConnect',
            description: `Student raised concern under ${input.category}.`,
          },
          {
            id: makeUniqueId('evt-asg'),
            type: 'assigned',
            timestamp: now,
            actor: 'CampusConnect Routing',
            actorRole: 'Routing System',
            department: input.department,
            title: `Assigned to ${input.department}`,
            description: `Automatically routed to ${input.department} (Owner: ${deptLead}).`,
          },
        ],
      };

      setCases((prev) => [newCase, ...prev]);

      const notif: StudentNotification = {
        id: makeUniqueId('notif'),
        caseId: newId,
        title: `Case ${newId} created`,
        message: `Your concern has been routed to ${input.department}.`,
        timestamp: now,
        read: false,
        type: 'status',
      };
      setNotifications((prev) => [notif, ...prev]);

      pushToast({
        title: `Case ${newId} submitted`,
        description: `Routed to ${input.department}.`,
        variant: 'success',
      });

      return newCase;
    },
    [activeStudent, cases, pushToast]
  );

  const transferCase = useCallback(
    ({ caseId, toDepartment, reason, internalNote, actorName }: TransferCaseInput) => {
      const now = new Date().toISOString();
      let fromDeptSnapshot: DepartmentName | null = null;

      setCases((prev) =>
        prev.map((c) => {
          if (c.id !== caseId) return c;
          fromDeptSnapshot = c.currentDepartment;
          if (c.currentDepartment === toDepartment) return c;

          const newOwner = DEPARTMENT_DIRECTORY[toDepartment].lead;
          const actor = actorName || `${c.currentDepartment} Desk`;

          const transferEvent: TimelineEvent = {
            id: makeUniqueId('evt-tr'),
            type: 'transferred',
            timestamp: now,
            actor,
            actorRole: 'Department Staff',
            fromDepartment: c.currentDepartment,
            toDepartment,
            transferReason: reason.trim(),
            internalNote: internalNote?.trim() || undefined,
            title: `Internally transferred from ${c.currentDepartment} to ${toDepartment}`,
            description: `Reason: ${reason.trim()}. Case ID ${c.id} and original student description preserved. New owner: ${newOwner}.`,
          };

          const updatedHistory = c.transferredFromDepartments.includes(c.currentDepartment)
            ? c.transferredFromDepartments
            : [...c.transferredFromDepartments, c.currentDepartment];

          return {
            ...c,
            currentDepartment: toDepartment,
            assignedOwner: newOwner,
            status: c.status === 'Submitted' ? 'Assigned' : c.status,
            updatedAt: now,
            transferCount: c.transferCount + 1,
            transferredFromDepartments: updatedHistory,
            timeline: [...c.timeline, transferEvent],
          };
        })
      );

      if (fromDeptSnapshot && fromDeptSnapshot !== toDepartment) {
        setNotifications((prev) => [
          {
            id: makeUniqueId('notif'),
            caseId,
            title: `${caseId} transferred to ${toDepartment}`,
            message: `${fromDeptSnapshot} internally transferred your case to ${toDepartment}. You do not need to re-submit.`,
            timestamp: now,
            read: false,
            type: 'transfer',
          },
          ...prev,
        ]);

        pushToast({
          title: `Case ${caseId} transferred`,
          description: `Moved from ${fromDeptSnapshot} to ${toDepartment} with full history preserved.`,
          variant: 'success',
        });
      }
    },
    [pushToast]
  );

  const updateCaseStatus = useCallback(
    ({
      caseId,
      status,
      actorName,
      note,
      infoRequestMessage,
      resolutionMessage,
    }: UpdateStatusInput) => {
      const now = new Date().toISOString();
      let caseDept: DepartmentName = 'Student Affairs';

      setCases((prev) =>
        prev.map((c) => {
          if (c.id !== caseId) return c;
          caseDept = c.currentDepartment;
          const actor = actorName || c.assignedOwner || `${c.currentDepartment} Staff`;

          let eventType: TimelineEvent['type'] = 'status_changed';
          let title = `Status updated to ${status}`;
          let description = note?.trim() || `Case moved to ${status} by ${c.currentDepartment}.`;

          if (status === 'More Information Needed') {
            eventType = 'info_requested';
            title = 'More Information Needed from Student';
            description = infoRequestMessage?.trim() || description;
          } else if (status === 'Resolved') {
            eventType = 'resolved';
            title = 'Case Marked Resolved';
            description = resolutionMessage?.trim() || description;
          }

          const newEvent: TimelineEvent = {
            id: makeUniqueId('evt-st'),
            type: eventType,
            timestamp: now,
            actor,
            actorRole: 'Department Staff',
            department: c.currentDepartment,
            title,
            description,
          };

          return {
            ...c,
            status,
            updatedAt: now,
            resolvedAt: status === 'Resolved' ? now : c.resolvedAt,
            resolutionMessage:
              status === 'Resolved'
                ? resolutionMessage?.trim() || c.resolutionMessage || 'Issue resolved by department.'
                : c.resolutionMessage,
            infoRequestMessage:
              status === 'More Information Needed'
                ? infoRequestMessage?.trim() || 'Please provide additional details to proceed.'
                : c.infoRequestMessage,
            timeline: [...c.timeline, newEvent],
          };
        })
      );

      setNotifications((prev) => [
        {
          id: makeUniqueId('notif'),
          caseId,
          title:
            status === 'Resolved'
              ? `${caseId} marked Resolved`
              : status === 'More Information Needed'
                ? `Action needed on ${caseId}`
                : `${caseId} updated to ${status}`,
          message:
            status === 'More Information Needed'
              ? infoRequestMessage?.trim() || `${caseDept} requested more information.`
              : status === 'Resolved'
                ? resolutionMessage?.trim() || `${caseDept} resolved your concern.`
                : `${caseDept} updated your case status to ${status}.`,
          timestamp: now,
          read: false,
          type:
            status === 'Resolved'
              ? 'resolved'
              : status === 'More Information Needed'
                ? 'info_request'
                : 'status',
        },
        ...prev,
      ]);

      pushToast({
        title: `${caseId} updated`,
        description: `Status set to ${status}.`,
        variant: status === 'Resolved' ? 'success' : 'info',
      });
    },
    [pushToast]
  );

  const assignCaseOwner = useCallback(
    (caseId: string, ownerName: string, actorName?: string) => {
      const now = new Date().toISOString();
      setCases((prev) =>
        prev.map((c) => {
          if (c.id !== caseId) return c;
          const evt: TimelineEvent = {
            id: makeUniqueId('evt-own'),
            type: 'assigned',
            timestamp: now,
            actor: actorName || c.currentDepartment,
            actorRole: 'Department Staff',
            department: c.currentDepartment,
            title: `Owner assigned: ${ownerName}`,
            description: `Case ownership updated to ${ownerName} in ${c.currentDepartment}.`,
          };
          return {
            ...c,
            assignedOwner: ownerName,
            status: c.status === 'Submitted' ? 'Assigned' : c.status,
            updatedAt: now,
            timeline: [...c.timeline, evt],
          };
        })
      );
      pushToast({
        title: `Owner updated on ${caseId}`,
        description: `Assigned to ${ownerName}.`,
        variant: 'info',
      });
    },
    [pushToast]
  );

  const addInternalNote = useCallback(
    (caseId: string, note: string, actorName?: string) => {
      if (!note.trim()) return;
      const now = new Date().toISOString();
      setCases((prev) =>
        prev.map((c) => {
          if (c.id !== caseId) return c;
          const evt: TimelineEvent = {
            id: makeUniqueId('evt-note'),
            type: 'note_added',
            timestamp: now,
            actor: actorName || c.assignedOwner || `${c.currentDepartment} Staff`,
            actorRole: 'Department Staff',
            department: c.currentDepartment,
            title: 'Internal department note added',
            description: note.trim(),
            isInternal: true,
          };
          return {
            ...c,
            updatedAt: now,
            timeline: [...c.timeline, evt],
          };
        })
      );
      pushToast({
        title: 'Internal note saved',
        description: `Added to ${caseId} audit timeline.`,
        variant: 'info',
      });
    },
    [pushToast]
  );

  const submitStudentReply = useCallback(
    (caseId: string, replyText: string) => {
      if (!replyText.trim()) return;
      const now = new Date().toISOString();
      setCases((prev) =>
        prev.map((c) => {
          if (c.id !== caseId) return c;
          const evt: TimelineEvent = {
            id: makeUniqueId('evt-reply'),
            type: 'student_reply',
            timestamp: now,
            actor: c.studentName,
            actorRole: 'Student',
            title: 'Student provided requested information',
            description: replyText.trim(),
          };
          return {
            ...c,
            status: c.status === 'More Information Needed' ? 'Under Review' : c.status,
            updatedAt: now,
            timeline: [...c.timeline, evt],
          };
        })
      );
      pushToast({
        title: 'Response sent',
        description: `Your update has been shared with the assigned department for ${caseId}.`,
        variant: 'success',
      });
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const resetDemoData = useCallback(() => {
    setCases(INITIAL_CASES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setActiveRole('student');
    setActiveDepartment('Student Affairs');
    setActiveStudent(CURRENT_STUDENT);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.CASES);
      window.localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    } catch {
      // Ignore
    }
    pushToast({
      title: 'Demo data restored',
      description: 'All sample cases and timelines have been reset to initial state.',
      variant: 'info',
    });
  }, [pushToast, setActiveDepartment, setActiveRole]);

  return (
    <CaseStoreContext.Provider
      value={{
        cases,
        notifications,
        activeRole,
        activeDepartment,
        activeStudent,
        toasts,
        setActiveRole,
        setActiveDepartment,
        setActiveStudentById,
        createCase,
        transferCase,
        updateCaseStatus,
        assignCaseOwner,
        addInternalNote,
        submitStudentReply,
        markNotificationRead,
        markAllNotificationsRead,
        dismissToast,
        pushToast,
        resetDemoData,
      }}
    >
      {children}
    </CaseStoreContext.Provider>
  );
};

export function useCaseStore(): CaseStoreContextValue {
  const ctx = useContext(CaseStoreContext);
  if (!ctx) {
    throw new Error('useCaseStore must be used within CaseStoreProvider');
  }
  return ctx;
}
