import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRightLeft,
  CheckCircle2,
  Lock,
  Send,
} from 'lucide-react';
import { DepartmentBadge, PriorityBadge, StatusBadge } from '../components/Badges';
import { CaseAuditTimeline, CaseProgressStepper } from '../components/CaseTimeline';
import { AppRoute } from '../hooks/useAppRoute';
import { useCaseStore } from '../services/caseStore';
import { formatDateTime } from '../utils/formatters';

interface StudentCaseDetailPageProps {
  caseId: string;
  navigate: (route: AppRoute) => void;
}

export const StudentCaseDetailPage: React.FC<StudentCaseDetailPageProps> = ({
  caseId,
  navigate,
}) => {
  const { cases, submitStudentReply } = useCaseStore();
  const [replyText, setReplyText] = useState('');
  const [replyError, setReplyError] = useState('');

  const supportCase = cases.find((c) => c.id === caseId);

  if (!supportCase) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-8 text-center space-y-3">
        <h1 className="font-heading text-lg font-bold text-[#17324D]">Case Not Found</h1>
        <p className="text-sm text-[#64748B]">
          No case matching <span className="font-mono-num">{caseId}</span> was found.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'student-requests' })}
          className="px-4 py-2 rounded-md bg-[#17324D] text-white text-sm font-semibold"
        >
          Back to My Requests
        </button>
      </div>
    );
  }

  const hasInfoRequest = supportCase.timeline.some((e) => e.type === 'info_requested');

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) {
      setReplyError('Please enter your response before sending.');
      return;
    }
    submitStudentReply(supportCase.id, replyText);
    setReplyText('');
    setReplyError('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => navigate({ page: 'student-requests' })}
            className="mt-1 p-1.5 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F5F7F8] text-[#334155]"
            aria-label="Back to My Requests"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-num text-sm font-bold px-2.5 py-0.5 rounded bg-[#17324D] text-white">
                {supportCase.id}
              </span>
              <StatusBadge status={supportCase.status} />
              <PriorityBadge priority={supportCase.priority} />
              {supportCase.transferCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-[#EDF7F6] text-[#1C6360] border border-[#99D5D0]">
                  <ArrowRightLeft className="w-3 h-3" />
                  Transferred {supportCase.transferCount}× internally
                </span>
              )}
            </div>
            <h1 className="font-heading text-xl sm:text-2xl font-bold text-[#17324D] mt-2">
              {supportCase.subject}
            </h1>
          </div>
        </div>
      </div>

      {/* Visual Progress Stepper */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg px-5 py-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
          Resolution Progress
        </div>
        <CaseProgressStepper
          currentStatus={supportCase.status}
          hasInfoRequest={hasInfoRequest}
        />
      </div>

      {/* Contextual Action Banner: More Information Needed */}
      {supportCase.status === 'More Information Needed' && (
        <div className="bg-[#FEF7EA] border border-[#F3D79B] rounded-lg p-5 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#C58A32] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-heading text-sm font-bold text-[#9A6414]">
                {supportCase.currentDepartment} requested additional information
              </h2>
              <p className="text-sm text-[#0F172A] mt-1">
                {supportCase.infoRequestMessage}
              </p>
            </div>
          </div>

          <form onSubmit={handleReplySubmit} className="pl-8 space-y-2">
            <textarea
              rows={2}
              value={replyText}
              onChange={(e) => {
                setReplyText(e.target.value);
                if (replyError) setReplyError('');
              }}
              placeholder="Write your reply here so the department can resume review..."
              className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#247C78]/30"
            />
            {replyError && <div className="text-xs text-[#C65353]">{replyError}</div>}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#247C78] hover:bg-[#1C6360] text-white text-xs font-semibold"
            >
              <Send className="w-3.5 h-3.5" />
              Send Response to {supportCase.currentDepartment}
            </button>
          </form>
        </div>
      )}

      {/* Contextual Banner: Resolved */}
      {supportCase.status === 'Resolved' && (
        <div className="bg-[#ECF7F1] border border-[#A7DEC1] rounded-lg p-5 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#27845A] shrink-0 mt-0.5" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-sm font-bold text-[#27845A]">
                Case Resolved
              </h2>
              {supportCase.resolvedAt && (
                <span className="font-mono-num text-xs text-[#27845A]">
                  · {formatDateTime(supportCase.resolvedAt)}
                </span>
              )}
            </div>
            <p className="text-sm text-[#0F172A] mt-1">
              {supportCase.resolutionMessage ?? 'Your concern has been marked resolved.'}
            </p>
          </div>
        </div>
      )}

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* Immutable Original Concern */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Original Concern
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64748B]">
                <Lock className="w-3 h-3" />
                Preserved unchanged across transfers
              </span>
            </div>
            <p className="text-sm text-[#0F172A] leading-relaxed bg-[#F5F7F8] border border-[#E2E8F0] rounded-md p-3.5">
              {supportCase.originalConcern}
            </p>
            {supportCase.additionalDetails && (
              <div>
                <div className="text-xs font-semibold text-[#64748B] mb-1">
                  Additional Details Shared
                </div>
                <p className="text-sm text-[#334155]">{supportCase.additionalDetails}</p>
              </div>
            )}
          </div>

          {/* Timeline */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
            <h2 className="font-heading text-base font-bold text-[#17324D] mb-4">
              Case Progress &amp; Transfer History
            </h2>
            <CaseAuditTimeline supportCase={supportCase} showInternalNotes={false} />
          </div>
        </div>

        {/* Metadata Card */}
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
          <h2 className="font-heading text-sm font-bold text-[#17324D] border-b border-[#E2E8F0] pb-2.5">
            Case Details
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-[#64748B] text-xs">Case ID</dt>
              <dd className="font-mono-num font-semibold text-[#17324D]">{supportCase.id}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[#64748B] text-xs">Category</dt>
              <dd className="font-medium text-[#0F172A] text-right">{supportCase.category}</dd>
            </div>
            <div className="flex justify-between gap-3 items-center">
              <dt className="text-[#64748B] text-xs">Assigned Department</dt>
              <dd>
                <DepartmentBadge department={supportCase.currentDepartment} />
              </dd>
            </div>
            {supportCase.initialDepartment !== supportCase.currentDepartment && (
              <div className="flex justify-between gap-3">
                <dt className="text-[#64748B] text-xs">Initial Intake Desk</dt>
                <dd className="text-xs text-[#64748B]">{supportCase.initialDepartment}</dd>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <dt className="text-[#64748B] text-xs">Current Case Owner</dt>
              <dd className="font-medium text-[#0F172A]">
                {supportCase.assignedOwner ?? 'Pending Assignment'}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[#64748B] text-xs">Submitted</dt>
              <dd className="font-mono-num text-xs text-[#334155]">
                {formatDateTime(supportCase.createdAt)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[#64748B] text-xs">Last Updated</dt>
              <dd className="font-mono-num text-xs text-[#334155]">
                {formatDateTime(supportCase.updatedAt)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};
