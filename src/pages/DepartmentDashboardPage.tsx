import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowRightLeft, Building2, Search } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { ALL_DEPARTMENTS, DEPARTMENT_DIRECTORY } from '../data/sampleData';
import { AppRoute } from '../hooks/useAppRoute';
import { useCaseStore } from '../services/caseStore';
import { CasePriority, CaseStatus, DepartmentName } from '../types/campus';
import { formatDateShort } from '../utils/formatters';

interface DepartmentDashboardPageProps {
  navigate: (route: AppRoute) => void;
}

export const DepartmentDashboardPage: React.FC<DepartmentDashboardPageProps> = ({
  navigate,
}) => {
  const { cases, activeDepartment, setActiveDepartment } = useCaseStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'ALL'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<CasePriority | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<'updated_desc' | 'created_desc' | 'priority_desc'>(
    'updated_desc'
  );

  const deptCases = useMemo(
    () => cases.filter((c) => c.currentDepartment === activeDepartment),
    [cases, activeDepartment]
  );

  const transferredOutCount = useMemo(
    () =>
      cases.filter(
        (c) =>
          c.currentDepartment !== activeDepartment &&
          c.transferredFromDepartments.includes(activeDepartment)
      ).length,
    [cases, activeDepartment]
  );

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const priorityRank: Record<CasePriority, number> = { High: 3, Medium: 2, Low: 1 };

    return deptCases
      .filter((c) => {
        if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
        if (priorityFilter !== 'ALL' && c.priority !== priorityFilter) return false;
        if (q) {
          return (
            c.id.toLowerCase().includes(q) ||
            c.studentName.toLowerCase().includes(q) ||
            c.subject.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority_desc') {
          return priorityRank[b.priority] - priorityRank[a.priority];
        }
        if (sortBy === 'created_desc') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [deptCases, priorityFilter, searchQuery, sortBy, statusFilter]);

  const totalIncoming = deptCases.length;
  const unassignedCount = deptCases.filter((c) => !c.assignedOwner).length;
  const underReviewCount = deptCases.filter((c) => c.status === 'Under Review').length;
  const awaitingStudentCount = deptCases.filter(
    (c) => c.status === 'More Information Needed'
  ).length;
  const resolvedCount = deptCases.filter((c) => c.status === 'Resolved').length;

  const deptMeta = DEPARTMENT_DIRECTORY[activeDepartment];

  return (
    <div className="space-y-6">
      {/* Header + Department Switcher */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#247C78]">
            <Building2 className="w-3.5 h-3.5" />
            <span>Department Case Management Desk</span>
          </div>
          <h1 className="font-heading text-2xl font-bold text-[#17324D] mt-1">
            {activeDepartment}
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Lead: {deptMeta.lead} · SLA Target: {deptMeta.slaHours}h · {deptMeta.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label
            htmlFor="dept-desk-select"
            className="text-xs font-semibold text-[#64748B]"
          >
            Switch Desk:
          </label>
          <select
            id="dept-desk-select"
            value={activeDepartment}
            onChange={(e) => setActiveDepartment(e.target.value as DepartmentName)}
            className="px-3 py-2 rounded-md border border-[#CBD5E1] bg-[#F5F7F8] text-sm font-semibold text-[#17324D] focus:outline-none focus:ring-2 focus:ring-[#247C78]/30"
          >
            {ALL_DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {[
          { label: 'Total Incoming Cases', value: totalIncoming, color: 'text-[#17324D]' },
          { label: 'Unassigned Cases', value: unassignedCount, color: 'text-[#C65353]' },
          { label: 'Under Review', value: underReviewCount, color: 'text-[#247C78]' },
          {
            label: 'Awaiting Student Response',
            value: awaitingStudentCount,
            color: 'text-[#C58A32]',
          },
          { label: 'Resolved Cases', value: resolvedCount, color: 'text-[#27845A]' },
        ].map((metric) => (
          <div
            key={metric.label}
            className="bg-white border border-[#E2E8F0] rounded-lg px-4 py-3"
          >
            <div className="text-xs font-medium text-[#64748B]">{metric.label}</div>
            <div className={`font-mono-num text-2xl font-bold mt-1 ${metric.color}`}>
              {metric.value}
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Case ID, student, concern..."
            className="w-full pl-9 pr-3 py-2 rounded-md border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#247C78]/30"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as CaseStatus | 'ALL')}
          className="px-3 py-2 rounded-md border border-[#CBD5E1] text-sm bg-white"
        >
          <option value="ALL">All Statuses</option>
          <option value="Submitted">Submitted</option>
          <option value="Assigned">Assigned</option>
          <option value="Under Review">Under Review</option>
          <option value="More Information Needed">More Information Needed</option>
          <option value="Resolved">Resolved</option>
        </select>

        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as CasePriority | 'ALL')}
          className="px-3 py-2 rounded-md border border-[#CBD5E1] text-sm bg-white"
        >
          <option value="ALL">All Priorities</option>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>

        <select
          aria-label="Sort incoming cases"
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as 'updated_desc' | 'created_desc' | 'priority_desc')
          }
          className="px-3 py-2 rounded-md border border-[#CBD5E1] text-sm bg-white"
        >
          <option value="updated_desc">Sort: Latest Updated</option>
          <option value="created_desc">Sort: Assigned Date (Newest)</option>
          <option value="priority_desc">Sort: Highest Priority</option>
        </select>
      </div>

      {/* Incoming Cases Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="px-5 py-3 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 bg-[#F5F7F8]">
          <span className="text-xs font-semibold text-[#17324D]">
            Active Incoming Queue ({filteredCases.length})
          </span>
          {transferredOutCount > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
              <ArrowRightLeft className="w-3.5 h-3.5 text-[#247C78]" />
              {transferredOutCount} case{transferredOutCount > 1 ? 's' : ''} transferred out to
              other offices (no longer active here)
            </span>
          )}
        </div>

        {filteredCases.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <div className="text-sm font-semibold text-[#17324D]">
              No active cases match the current filters in {activeDepartment}
            </div>
            <p className="text-xs text-[#64748B]">
              New student submissions or incoming transfers assigned to {activeDepartment} will
              appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F7F8] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <th className="py-2.5 px-4">Case ID</th>
                  <th className="py-2.5 px-4">Student Name</th>
                  <th className="py-2.5 px-4">Concern</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4">Current Status</th>
                  <th className="py-2.5 px-4">Priority</th>
                  <th className="py-2.5 px-4">Assigned Date</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {filteredCases.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => navigate({ page: 'department-case-detail', caseId: c.id })}
                    className="hover:bg-[#F5F7F8] cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-mono-num text-xs font-semibold text-[#17324D] whitespace-nowrap">
                      {c.id}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-[#0F172A]">{c.studentName}</div>
                      <div className="font-mono-num text-[11px] text-[#64748B]">{c.studentId}</div>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <div className="font-medium text-[#0F172A] truncate">{c.subject}</div>
                      {c.transferCount > 0 && (
                        <div className="text-[11px] text-[#247C78] font-medium mt-0.5">
                          Transferred from {c.initialDepartment}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#334155] whitespace-nowrap">
                      {c.category}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3 px-4">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="py-3 px-4 font-mono-num text-xs text-[#64748B] whitespace-nowrap">
                      {formatDateShort(c.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate({ page: 'department-case-detail', caseId: c.id });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#CBD5E1] bg-white hover:bg-[#E8F0F5] text-xs font-semibold text-[#17324D]"
                      >
                        Manage
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
