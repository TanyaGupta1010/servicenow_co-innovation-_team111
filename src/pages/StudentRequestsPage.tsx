import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, MessageSquarePlus, Search } from 'lucide-react';
import { DepartmentBadge, StatusBadge } from '../components/Badges';
import { ALL_DEPARTMENTS } from '../data/sampleData';
import { AppRoute } from '../hooks/useAppRoute';
import { useCaseStore } from '../services/caseStore';
import { CaseStatus, DepartmentName } from '../types/campus';
import { formatDateShort, formatRelativeTime } from '../utils/formatters';

interface StudentRequestsPageProps {
  navigate: (route: AppRoute) => void;
}

const ALL_STATUSES: CaseStatus[] = [
  'Submitted',
  'Assigned',
  'Under Review',
  'More Information Needed',
  'Resolved',
];

export const StudentRequestsPage: React.FC<StudentRequestsPageProps> = ({ navigate }) => {
  const { cases, activeStudent } = useCaseStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'ALL'>('ALL');
  const [departmentFilter, setDepartmentFilter] = useState<DepartmentName | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<'updated_desc' | 'created_desc' | 'created_asc'>(
    'updated_desc'
  );

  const myCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cases
      .filter((c) => c.studentId === activeStudent.id)
      .filter((c) => {
        if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
        if (departmentFilter !== 'ALL' && c.currentDepartment !== departmentFilter) return false;
        if (q) {
          return (
            c.id.toLowerCase().includes(q) ||
            c.subject.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'updated_desc') {
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        }
        if (sortBy === 'created_desc') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });
  }, [activeStudent.id, cases, departmentFilter, searchQuery, sortBy, statusFilter]);

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setDepartmentFilter('ALL');
    setSortBy('updated_desc');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#17324D]">My Requests</h1>
          <p className="text-sm text-[#64748B]">
            Track all concerns submitted by {activeStudent.name} ({activeStudent.id}). Case IDs
            never change across transfers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate({ page: 'student-support' })}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#247C78] hover:bg-[#1C6360] text-white text-sm font-semibold shrink-0"
        >
          <MessageSquarePlus className="w-4 h-4" />
          Raise a Concern
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Case ID (CC-1042) or title..."
            className="w-full pl-9 pr-3 py-2 rounded-md border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#247C78]/30 focus:border-[#247C78]"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as CaseStatus | 'ALL')}
          className="px-3 py-2 rounded-md border border-[#CBD5E1] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#247C78]/30"
        >
          <option value="ALL">All Statuses</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by department"
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value as DepartmentName | 'ALL')}
          className="px-3 py-2 rounded-md border border-[#CBD5E1] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#247C78]/30"
        >
          <option value="ALL">All Departments</option>
          {ALL_DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort requests"
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as 'updated_desc' | 'created_desc' | 'created_asc')
          }
          className="px-3 py-2 rounded-md border border-[#CBD5E1] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#247C78]/30"
        >
          <option value="updated_desc">Sort: Latest Activity</option>
          <option value="created_desc">Sort: Newest Submitted</option>
          <option value="created_asc">Sort: Oldest Submitted</option>
        </select>
      </div>

      {/* Cases Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        {myCases.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <div className="text-sm font-semibold text-[#17324D]">
              No matching requests found
            </div>
            <p className="text-xs text-[#64748B]">
              Try clearing your search or status filter to view all requests.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-2 px-3 py-1.5 rounded border border-[#CBD5E1] text-xs font-semibold text-[#17324D] hover:bg-[#F5F7F8]"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F7F8] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3 px-4">Case ID</th>
                  <th className="py-3 px-4">Concern Title</th>
                  <th className="py-3 px-4">Assigned Department</th>
                  <th className="py-3 px-4">Current Owner</th>
                  <th className="py-3 px-4">Submitted</th>
                  <th className="py-3 px-4">Last Updated</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {myCases.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => navigate({ page: 'student-case-detail', caseId: c.id })}
                    className="hover:bg-[#F5F7F8] cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono-num text-xs font-semibold text-[#17324D] whitespace-nowrap">
                      {c.id}
                    </td>
                    <td className="py-3.5 px-4 max-w-sm">
                      <div className="font-semibold text-[#0F172A]">{c.subject}</div>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-[#64748B]">
                        <span>{c.category}</span>
                        {c.transferCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#247C78]">
                            <ArrowRightLeft className="w-3 h-3" />
                            {c.transferCount} internal transfer
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <DepartmentBadge department={c.currentDepartment} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#334155] whitespace-nowrap">
                      {c.assignedOwner ?? 'Pending Assignment'}
                    </td>
                    <td className="py-3.5 px-4 font-mono-num text-xs text-[#64748B] whitespace-nowrap">
                      {formatDateShort(c.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 font-mono-num text-xs text-[#64748B] whitespace-nowrap">
                      {formatRelativeTime(c.updatedAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={c.status} />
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
