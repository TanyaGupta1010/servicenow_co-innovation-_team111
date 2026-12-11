import React from 'react';
import { Building2 } from 'lucide-react';
import { CasePriority, CaseStatus, DepartmentName } from '../types/campus';
import { getPriorityBadgeClasses, getStatusBadgeClasses } from '../utils/formatters';

export const StatusBadge: React.FC<{ status: CaseStatus }> = ({ status }) => {
  const dotColor =
    status === 'Resolved'
      ? 'bg-[#27845A]'
      : status === 'More Information Needed'
        ? 'bg-[#C58A32]'
        : status === 'Under Review'
          ? 'bg-[#247C78]'
          : 'bg-[#17324D]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-medium border whitespace-nowrap ${getStatusBadgeClasses(
        status
      )}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      {status}
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: CasePriority }> = ({ priority }) => {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border whitespace-nowrap ${getPriorityBadgeClasses(
        priority
      )}`}
    >
      {priority}
    </span>
  );
};

export const DepartmentBadge: React.FC<{ department: DepartmentName }> = ({ department }) => {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-medium bg-[#F5F7F8] text-[#17324D] border border-[#E2E8F0] whitespace-nowrap">
      <Building2 className="w-3 h-3 text-[#247C78]" />
      {department}
    </span>
  );
};
