import React from 'react';
import {
  ArrowRightLeft,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  Lock,
  MessageSquareReply,
  Send,
  UserCheck,
} from 'lucide-react';
import { CaseStatus, SupportCase, TimelineEvent } from '../types/campus';
import { formatDateTime } from '../utils/formatters';

const PROGRESS_STAGES: { status: CaseStatus; label: string }[] = [
  { status: 'Submitted', label: 'Submitted' },
  { status: 'Assigned', label: 'Assigned' },
  { status: 'Under Review', label: 'Under Review' },
  { status: 'More Information Needed', label: 'More Info Needed' },
  { status: 'Resolved', label: 'Resolved' },
];

export const CaseProgressStepper: React.FC<{ currentStatus: CaseStatus; hasInfoRequest?: boolean }> = ({
  currentStatus,
  hasInfoRequest = false,
}) => {
  const statusOrder: Record<CaseStatus, number> = {
    Submitted: 0,
    Assigned: 1,
    'Under Review': 2,
    'More Information Needed': 3,
    Resolved: 4,
  };
  const currentIdx = statusOrder[currentStatus];

  return (
    <div className="py-3">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {PROGRESS_STAGES.map((stage, idx) => {
          const isSkippedOptional =
            stage.status === 'More Information Needed' &&
            currentStatus === 'Resolved' &&
            !hasInfoRequest;

          const isCompleted =
            !isSkippedOptional &&
            (idx < currentIdx || (stage.status === 'Resolved' && currentStatus === 'Resolved'));
          const isCurrent = stage.status === currentStatus;

          return (
            <div key={stage.status} className="flex items-center gap-2.5">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border shrink-0 ${
                  isCurrent
                    ? stage.status === 'More Information Needed'
                      ? 'bg-[#FEF7EA] border-[#C58A32] text-[#9A6414]'
                      : stage.status === 'Resolved'
                        ? 'bg-[#27845A] border-[#27845A] text-white'
                        : 'bg-[#17324D] border-[#17324D] text-white'
                    : isCompleted
                      ? 'bg-[#EDF7F6] border-[#247C78] text-[#247C78]'
                      : 'bg-[#F5F7F8] border-[#E2E8F0] text-[#94A3B8]'
                }`}
              >
                {isCompleted ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <span className="font-mono-num">{idx + 1}</span>
                )}
              </div>
              <div className="min-w-0">
                <div
                  className={`text-xs font-semibold truncate ${
                    isCurrent
                      ? 'text-[#0F172A]'
                      : isCompleted
                        ? 'text-[#247C78]'
                        : 'text-[#64748B]'
                  }`}
                >
                  {stage.label}
                </div>
                <div className="text-[11px] text-[#64748B]">
                  {isCurrent
                    ? 'Current stage'
                    : isCompleted
                      ? 'Completed'
                      : isSkippedOptional
                        ? 'Not needed'
                        : 'Pending'}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

function getEventIcon(type: TimelineEvent['type']) {
  switch (type) {
    case 'submitted':
      return Send;
    case 'assigned':
      return UserCheck;
    case 'transferred':
      return ArrowRightLeft;
    case 'info_requested':
      return HelpCircle;
    case 'student_reply':
      return MessageSquareReply;
    case 'note_added':
      return Lock;
    case 'resolved':
      return CheckCircle2;
    default:
      return Clock;
  }
}

export const CaseAuditTimeline: React.FC<{
  supportCase: SupportCase;
  showInternalNotes?: boolean;
}> = ({ supportCase, showInternalNotes = false }) => {
  const events = supportCase.timeline.filter((evt) => showInternalNotes || !evt.isInternal);

  return (
    <div className="space-y-0">
      {events.map((evt, index) => {
        const Icon = getEventIcon(evt.type);
        const isLast = index === events.length - 1;
        const isTransfer = evt.type === 'transferred';
        const isResolved = evt.type === 'resolved';
        const isInternal = evt.isInternal;

        return (
          <div key={evt.id} className="relative flex gap-3.5 pb-6 last:pb-0">
            {!isLast && (
              <div
                className="absolute left-[13px] top-7 bottom-0 w-px bg-[#E2E8F0]"
                aria-hidden="true"
              />
            )}
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border z-10 ${
                isTransfer
                  ? 'bg-[#EDF7F6] border-[#247C78] text-[#247C78]'
                  : isResolved
                    ? 'bg-[#ECF7F1] border-[#27845A] text-[#27845A]'
                    : isInternal
                      ? 'bg-[#F5F7F8] border-[#CBD5E1] text-[#64748B]'
                      : evt.type === 'info_requested'
                        ? 'bg-[#FEF7EA] border-[#C58A32] text-[#9A6414]'
                        : 'bg-white border-[#CBD5E1] text-[#17324D]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
            </div>

            <div
              className={`flex-1 min-w-0 rounded-md border p-3 ${
                isTransfer
                  ? 'bg-[#EDF7F6]/60 border-[#99D5D0]'
                  : isInternal
                    ? 'bg-[#F5F7F8] border-dashed border-[#CBD5E1]'
                    : 'bg-white border-[#E2E8F0]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-[#0F172A]">{evt.title}</span>
                  {isTransfer && (
                    <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#247C78] text-white">
                      Internal Transfer · Same Case ID
                    </span>
                  )}
                  {isInternal && (
                    <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#E2E8F0] text-[#334155]">
                      Internal Staff Note
                    </span>
                  )}
                </div>
                <span className="text-xs font-mono-num text-[#64748B]">
                  {formatDateTime(evt.timestamp)}
                </span>
              </div>

              <p className="text-sm text-[#334155] mt-1 leading-relaxed">{evt.description}</p>

              {isTransfer && evt.fromDepartment && evt.toDepartment && (
                <div className="mt-2 pt-2 border-t border-[#99D5D0]/50 flex flex-wrap items-center gap-2 text-xs text-[#17324D]">
                  <span className="font-medium">{evt.fromDepartment}</span>
                  <span className="text-[#247C78]">→</span>
                  <span className="font-semibold text-[#247C78]">{evt.toDepartment}</span>
                  {showInternalNotes && evt.internalNote && (
                    <span className="text-[#64748B] ml-1">· Staff note: {evt.internalNote}</span>
                  )}
                </div>
              )}

              <div className="mt-1.5 flex items-center gap-2 text-xs text-[#64748B]">
                <FileText className="w-3 h-3" />
                <span>
                  {evt.actor} ({evt.actorRole})
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
