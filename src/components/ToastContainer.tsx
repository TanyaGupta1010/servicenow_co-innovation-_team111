import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useCaseStore } from '../services/caseStore';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useCaseStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'error'
              ? AlertCircle
              : Info;
        const accent =
          toast.variant === 'success'
            ? 'border-l-[#27845A] text-[#27845A]'
            : toast.variant === 'error'
              ? 'border-l-[#C65353] text-[#C65353]'
              : toast.variant === 'warning'
                ? 'border-l-[#C58A32] text-[#C58A32]'
                : 'border-l-[#247C78] text-[#247C78]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto bg-white border border-[#E2E8F0] border-l-4 ${accent} rounded-md shadow-lg p-3.5 flex items-start gap-3`}
          >
            <Icon className="w-4 h-4 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-[#0F172A]">{toast.title}</div>
              {toast.description && (
                <div className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                  {toast.description}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#64748B] hover:text-[#0F172A] p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
