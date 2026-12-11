import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  CheckCircle2,
  Lock,
  MessageSquarePlus,
  UserCheck,
} from 'lucide-react';
import { DepartmentBadge, PriorityBadge, StatusBadge } from '../components/Badges';
import { CaseAuditTimeline, CaseProgressStepper } from '../components/CaseTimeline';
import { TransferModal } from '../components/TransferModal';
import { DEPARTMENT_DIRECTORY } from '../data/sampleData';
import { AppRoute } from '../hooks/useAppRoute';
import { useCaseStore } from '../services/caseStore';
import { CaseStatus } from '../types/campus';
import { formatDateTime } from '../utils/formatters';

interface DepartmentCaseDetailPageProps {
  caseId: string;
  navigate: (route: AppRoute) => void;
}

const ALL_STATUSES: CaseStatus[] = [
  'Submitted',
  'Assigned',
  'Under Review',
  'More Information Needed',
  'Resolved',
];

export const DepartmentCaseDetailPage: React.FC<DepartmentCaseDetailPageProps> = ({
  caseId,
  navigate,
}) => {
  const {
    cases,
    activeDepartment,
    setActiveDepartment,
    transferCase,
    updateCaseStatus,
    assignCaseOwner,
    addInternalNote,
  } = useCaseStore();

  const supportCase = cases.find((c) => c.id === caseId);

  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<CaseStatus>(
    supportCase?.status ?? 'Under Review'
  );
  const [statusMessage, setStatusMessage] = useState('');
  const [internalNote, setInternalNote] = useState('');

  if (!supportCase) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-8 text-center space-y-3">
        <h1 className="font-heading text-lg font-bold text-[#17324D]">Case Not Found</h1>
        <button
          type="button"
          onClick={() => navigate({ page: 'department-dashboard' })}
          className="px-4 py-2 rounded-md bg-[#17324D] text-white text-sm font-semibold"
        >
          Back to Department Queue
        </button>
      </div>
    );
  }

  const isOwnedByActiveDept = supportCase.currentDepartment === activeDepartment;
  const staffOptions = DEPARTMENT_DIRECTORY[supportCase.currentDepartment].staffMembers;
  const hasInfoRequest = supportCase.timeline.some((e) => e.type === 'info_requested');

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCaseStatus({
      caseId: supportCase.id,
      status: selectedStatus,
      actorName: supportCase.assignedOwner ?? DEPARTMENT_DIRECTORY[supportCase.currentDepartment].lead,
      note: statusMessage,
      infoRequestMessage:
        selectedStatus === 'More Information Needed' ? statusMessage : undefined,
      resolutionMessage: selectedStatus === 'Resolved' ? statusMessage : undefined,
    });
    setStatusMessage('');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!internalNote.trim()) return;
    addInternalNote(
      supportCase.id,
      internalNote,
      supportCase.assignedOwner ?? DEPARTMENT_DIRECTORY[supportCase.currentDepartment].lead
    );
    setInternalNote('');
  };

  return (
    <div className="space-y-6">
      {/* Header + Transfer CTA */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => navigate({ page: 'department-dashboard' })}
            className="mt-1 p-1.5 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F5F7F8] text-[#334155]"
            aria-label="Back to department queue"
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
              <DepartmentBadge department={supportCase.currentDepartment} />
            </div>
            <h1 className="font-heading text-xl sm:text-2xl font-bold text-[#17324D] mt-2">
              {supportCase.subject}
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsTransferOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#247C78] hover:bg-[#1C6360] text-white text-sm font-semibold shrink-0 transition-colors"
        >
          <ArrowRightLeft className="w-4 h-4" />
          Transfer Case
        </button>
      </div>

      {/* Notice if transferred to another department */}
      {!isOwnedByActiveDept && (
        <div className="bg-[#EDF7F6] border border-[#99D5D0] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm text-[#17324D]">
            This case is currently assigned to{' '}
            <strong>{supportCase.currentDepartment}</strong> (you are viewing{' '}
            <strong>{activeDepartment}</strong>).
          </div>
          <button
            type="button"
            onClick={() => setActiveDepartment(supportCase.currentDepartment)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#17324D] text-white text-xs font-semibold shrink-0"
          >
            Switch Desk to {supportCase.currentDepartment}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Progress Stepper */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg px-5 py-4">
        <CaseProgressStepper
          currentStatus={supportCase.status}
          hasInfoRequest={hasInfoRequest}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Concern + Timeline */}
        <div className="lg:col-span-7 space-y-5">
          {/* Student Profile & Original Concern */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Student Information
                </div>
                <div className="text-sm font-bold text-[#17324D] mt-0.5">
                  {supportCase.studentName}{' '}
                  <span className="font-mono-num font-medium text-[#64748B]">
                    ({supportCase.studentId})
                  </span>
                </div>
                <div className="text-xs text-[#64748B]">
                  {supportCase.studentProgram} · {supportCase.studentEmail}
                </div>
              </div>
              <div className="text-right text-xs text-[#64748B]">
                <div>Submitted</div>
                <div className="font-mono-num font-medium text-[#0F172A]">
                  {formatDateTime(supportCase.createdAt)}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Original Student Description
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                  <Lock className="w-3 h-3" />
                  Immutable
                </span>
              </div>
              <p className="text-sm text-[#0F172A] leading-relaxed bg-[#F5F7F8] border border-[#E2E8F0] rounded-md p-3.5">
                {supportCase.originalConcern}
              </p>
              {supportCase.additionalDetails && (
                <div className="text-xs text-[#334155] pt-1">
                  <span className="font-semibold text-[#0F172A]">Follow-up Context: </span>
                  {supportCase.additionalDetails}
                </div>
              )}
            </div>
          </div>

          {/* Complete Audit Timeline */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
            <h2 className="font-heading text-base font-bold text-[#17324D] mb-4">
              Complete Case &amp; Transfer Timeline
            </h2>
            <CaseAuditTimeline supportCase={supportCase} showInternalNotes={true} />
          </div>
        </div>

        {/* Right: Staff Actions */}
        <div className="lg:col-span-5 space-y-5">
          {/* Assign Owner */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#247C78]" />
              <h2 className="font-heading text-sm font-bold text-[#17324D]">
                Case Ownership ({supportCase.currentDepartment})
              </h2>
            </div>
            <div>
              <label
                htmlFor="owner-select"
                className="block text-xs text-[#64748B] mb-1"
              >
                Assigned Staff Owner
              </label>
              <select
                id="owner-select"
                value={supportCase.assignedOwner ?? ''}
                onChange={(e) => {
                  if (e.target.value) {
                    assignCaseOwner(supportCase.id, e.target.value);
                  }
                }}
                className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] bg-white text-sm font-medium text-[#0F172A]"
              >
                {!supportCase.assignedOwner && (
                  <option value="">Unassigned — Select staff member</option>
                )}
                {staffOptions.map((member) => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Update Status */}
          <form
            onSubmit={handleStatusSubmit}
            className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#247C78]" />
              <h2 className="font-heading text-sm font-bold text-[#17324D]">
                Update Case Status
              </h2>
            </div>

            <div>
              <label
                htmlFor="status-select"
                className="block text-xs text-[#64748B] mb-1"
              >
                Workflow Status
              </label>
              <select
                id="status-select"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as CaseStatus)}
                className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] bg-white text-sm font-medium text-[#0F172A]"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="status-message"
                className="block text-xs text-[#64748B] mb-1"
              >
                {selectedStatus === 'More Information Needed'
                  ? 'Question for Student (shown in Student Portal)'
                  : selectedStatus === 'Resolved'
                    ? 'Resolution Summary (shown to Student)'
                    : 'Progress Update Note (Optional)'}
              </label>
              <textarea
                id="status-message"
                rows={3}
                value={statusMessage}
                onChange={(e) => setStatusMessage(e.target.value)}
                placeholder={
                  selectedStatus === 'More Information Needed'
                    ? 'e.g., Please share your bank IFSC or approval reference screenshot...'
                    : selectedStatus === 'Resolved'
                      ? 'e.g., Scholarship credit of ₹25,000 processed via NEFT...'
                      : 'e.g., Finance accounts team verifying disbursement batch...'
                }
                className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#247C78]/30"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 px-4 rounded-md bg-[#17324D] hover:bg-[#102438] text-white text-sm font-semibold transition-colors"
            >
              Save Status Update
            </button>
          </form>

          {/* Internal Staff Note */}
          <form
            onSubmit={handleAddNote}
            className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3"
          >
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-[#64748B]" />
              <h2 className="font-heading text-sm font-bold text-[#17324D]">
                Add Internal Staff Note
              </h2>
            </div>
            <p className="text-xs text-[#64748B]">
              Visible only to department staff and management audit views.
            </p>
            <textarea
              rows={2}
              value={internalNote}
              onChange={(e) => setInternalNote(e.target.value)}
              placeholder="Record verification check, batch reference, or coordination detail..."
              className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#247C78]/30"
            />
            <button
              type="submit"
              disabled={!internalNote.trim()}
              className="w-full py-2 px-4 rounded-md border border-[#CBD5E1] bg-[#F5F7F8] hover:bg-[#E8F0F5] disabled:opacity-50 text-[#17324D] text-xs font-semibold transition-colors"
            >
              Add Internal Note
            </button>
          </form>
        </div>
      </div>

      {/* Transfer Modal */}
      <TransferModal
        supportCase={supportCase}
        isOpen={isTransferOpen}
        onClose={() => setIsTransferOpen(false)}
        onConfirm={({ toDepartment, reason, internalNote: handoffNote }) => {
          transferCase({
            caseId: supportCase.id,
            toDepartment,
            reason,
            internalNote: handoffNote,
            actorName:
              supportCase.assignedOwner ??
              DEPARTMENT_DIRECTORY[supportCase.currentDepartment].lead,
          });
        }}
      />
    </div>
  );
};
