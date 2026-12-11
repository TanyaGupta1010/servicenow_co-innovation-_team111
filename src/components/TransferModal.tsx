import React, { useState } from 'react';
import { ArrowRightLeft, ShieldCheck, X } from 'lucide-react';
import { ALL_DEPARTMENTS, DEPARTMENT_DIRECTORY } from '../data/sampleData';
import { DepartmentName, SupportCase } from '../types/campus';

interface TransferModalProps {
  supportCase: SupportCase;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (payload: {
    toDepartment: DepartmentName;
    reason: string;
    internalNote?: string;
  }) => void;
}

const PRESET_REASONS = [
  'Bank disbursement & scholarship credit release is handled by Finance Department',
  'Financial settlement / duplicate fee reversal falls under Finance Accounts',
  'Course registration & academic prerequisite overrides require Academic Office',
  'Portal credentials / technical network diagnostics require IT Support',
  'Hostel facility or residence hall assignment falls under Hostel Administration',
];

export const TransferModal: React.FC<TransferModalProps> = ({
  supportCase,
  isOpen,
  onClose,
  onConfirm,
}) => {
  const availableDestinations = ALL_DEPARTMENTS.filter(
    (d) => d !== supportCase.currentDepartment
  );

  const defaultDest: DepartmentName =
    supportCase.currentDepartment === 'Student Affairs' &&
    supportCase.category === 'Scholarships & Financial Aid'
      ? 'Finance Department'
      : availableDestinations[0];

  const [toDepartment, setToDepartment] = useState<DepartmentName>(defaultDest);
  const [reason, setReason] = useState<string>('');
  const [internalNote, setInternalNote] = useState<string>('');
  const [error, setError] = useState<string>('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please enter a transfer reason for the audit trail.');
      return;
    }
    onConfirm({
      toDepartment,
      reason: reason.trim(),
      internalNote: internalNote.trim() || undefined,
    });
    setReason('');
    setInternalNote('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transfer-modal-title"
    >
      <div className="bg-white border border-[#E2E8F0] rounded-lg shadow-xl max-w-lg w-full overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F5F7F8]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-[#EDF7F6] border border-[#99D5D0] flex items-center justify-center text-[#247C78]">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
            <div>
              <h2 id="transfer-modal-title" className="text-base font-bold text-[#17324D]">
                Internal Case Transfer
              </h2>
              <p className="text-xs text-[#64748B]">
                Transferring case <span className="font-mono-num font-semibold">{supportCase.id}</span> without student re-submission
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#64748B] hover:text-[#0F172A] p-1 rounded"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="bg-[#E8F0F5]/60 border border-[#CBD5E1] rounded-md p-3 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#247C78] mt-0.5 shrink-0" />
            <div className="text-xs text-[#334155] leading-relaxed">
              <strong className="text-[#17324D]">Unified Case Continuity:</strong> Case ID{' '}
              <span className="font-mono-num font-semibold">{supportCase.id}</span>,{' '}
              {supportCase.studentName}&apos;s original description, and full timeline history will
              be preserved automatically.
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-1">
                Current Department
              </label>
              <div className="px-3 py-2 rounded-md bg-[#F5F7F8] border border-[#E2E8F0] text-sm font-medium text-[#17324D]">
                {supportCase.currentDepartment}
              </div>
            </div>

            <div>
              <label
                htmlFor="dest-department"
                className="block text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-1"
              >
                Destination Department
              </label>
              <select
                id="dest-department"
                value={toDepartment}
                onChange={(e) => setToDepartment(e.target.value as DepartmentName)}
                className="w-full px-3 py-2 rounded-md bg-white border border-[#CBD5E1] text-sm font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#247C78]/30 focus:border-[#247C78]"
              >
                {availableDestinations.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <div className="text-[11px] text-[#64748B] mt-1">
                New owner: {DEPARTMENT_DIRECTORY[toDepartment].lead}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="transfer-reason"
              className="block text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-1"
            >
              Transfer Reason <span className="text-[#C65353]">*</span>
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {PRESET_REASONS.slice(0, 3).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setReason(preset);
                    setError('');
                  }}
                  className="text-[11px] px-2 py-1 rounded bg-[#F5F7F8] hover:bg-[#E8F0F5] border border-[#E2E8F0] text-[#334155] text-left transition-colors"
                >
                  {preset}
                </button>
              ))}
            </div>
            <textarea
              id="transfer-reason"
              rows={2}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError('');
              }}
              placeholder="Explain why the receiving department is the right owner..."
              className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#247C78]/30 focus:border-[#247C78]"
            />
            {error && <p className="text-xs text-[#C65353] mt-1">{error}</p>}
          </div>

          <div>
            <label
              htmlFor="transfer-internal-note"
              className="block text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-1"
            >
              Internal Handoff Note (Optional)
            </label>
            <input
              id="transfer-internal-note"
              type="text"
              value={internalNote}
              onChange={(e) => setInternalNote(e.target.value)}
              placeholder="e.g., Scholarship approval already verified on student portal"
              className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#247C78]/30 focus:border-[#247C78]"
            />
          </div>

          <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md text-sm font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F5F7F8] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md text-sm font-semibold text-white bg-[#247C78] hover:bg-[#1C6360] transition-colors inline-flex items-center gap-1.5"
            >
              <ArrowRightLeft className="w-4 h-4" />
              Confirm Transfer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
