import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRightLeft, CheckCircle2, Clock, FolderKanban, Layers } from 'lucide-react';
import { DepartmentBadge, StatusBadge } from '../components/Badges';
import { ALL_CATEGORIES, ALL_DEPARTMENTS } from '../data/sampleData';
import { AppRoute } from '../hooks/useAppRoute';
import { useCaseStore } from '../services/caseStore';
import { CaseStatus } from '../types/campus';
import { computeAverageResolutionHours, formatRelativeTime } from '../utils/formatters';

interface ManagementDashboardPageProps {
  navigate: (route: AppRoute) => void;
}

const STATUS_COLORS: Record<CaseStatus, string> = {
  Submitted: '#64748B',
  Assigned: '#17324D',
  'Under Review': '#247C78',
  'More Information Needed': '#C58A32',
  Resolved: '#27845A',
};

export const ManagementDashboardPage: React.FC<ManagementDashboardPageProps> = ({
  navigate,
}) => {
  const { cases, setActiveRole, setActiveDepartment } = useCaseStore();

  const metrics = useMemo(() => {
    const total = cases.length;
    const resolved = cases.filter((c) => c.status === 'Resolved').length;
    const pending = total - resolved;
    const avgResolutionHours = computeAverageResolutionHours(cases);
    const totalTransfers = cases.reduce((acc, c) => acc + c.transferCount, 0);

    const byDepartment = ALL_DEPARTMENTS.map((dept) => {
      const deptCases = cases.filter((c) => c.currentDepartment === dept);
      return {
        department: dept.replace(' Department', '').replace(' Administration', ' Admin'),
        fullName: dept,
        active: deptCases.filter((c) => c.status !== 'Resolved').length,
        resolved: deptCases.filter((c) => c.status === 'Resolved').length,
        total: deptCases.length,
      };
    });

    const byCategory = ALL_CATEGORIES.map((cat) => ({
      category: cat.split(' & ')[0],
      fullName: cat,
      count: cases.filter((c) => c.category === cat).length,
    })).filter((row) => row.count > 0);

    const statuses: CaseStatus[] = [
      'Submitted',
      'Assigned',
      'Under Review',
      'More Information Needed',
      'Resolved',
    ];
    const byStatus = statuses.map((status) => ({
      status: status === 'More Information Needed' ? 'Needs Info' : status,
      fullStatus: status,
      count: cases.filter((c) => c.status === status).length,
      color: STATUS_COLORS[status],
    }));

    const recentActivity = cases
      .flatMap((c) =>
        c.timeline.map((e) => ({
          ...e,
          caseId: c.id,
          currentDepartment: c.currentDepartment,
          status: c.status,
        }))
      )
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 8);

    return {
      total,
      resolved,
      pending,
      avgResolutionHours,
      totalTransfers,
      byDepartment,
      byCategory,
      byStatus,
      recentActivity,
    };
  }, [cases]);

  const resolutionRate =
    metrics.total > 0 ? Math.round((metrics.resolved / metrics.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-[#247C78]">
          University Administration Overview
        </div>
        <h1 className="font-heading text-2xl font-bold text-[#17324D] mt-1">
          CampusConnect Analytics &amp; SLA Health
        </h1>
        <p className="text-sm text-[#64748B]">
          Live metrics computed directly from shared student and departmental case records.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Total Cases</span>
            <FolderKanban className="w-4 h-4 text-[#17324D]" />
          </div>
          <div className="font-mono-num text-2xl font-bold text-[#17324D] mt-1.5">
            {metrics.total}
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">Across 6 offices</div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Resolved Cases</span>
            <CheckCircle2 className="w-4 h-4 text-[#27845A]" />
          </div>
          <div className="font-mono-num text-2xl font-bold text-[#27845A] mt-1.5">
            {metrics.resolved}
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">
            {resolutionRate}% resolution rate
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Pending Cases</span>
            <Layers className="w-4 h-4 text-[#C58A32]" />
          </div>
          <div className="font-mono-num text-2xl font-bold text-[#C58A32] mt-1.5">
            {metrics.pending}
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">Active in queue</div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Avg Resolution Time</span>
            <Clock className="w-4 h-4 text-[#17324D]" />
          </div>
          <div className="font-mono-num text-2xl font-bold text-[#17324D] mt-1.5">
            {metrics.avgResolutionHours}h
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">For resolved cases</div>
        </div>

        <div className="bg-[#EDF7F6] border border-[#99D5D0] rounded-lg p-4 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#1C6360]">
            <span>Internal Transfers</span>
            <ArrowRightLeft className="w-4 h-4 text-[#247C78]" />
          </div>
          <div className="font-mono-num text-2xl font-bold text-[#17324D] mt-1.5">
            {metrics.totalTransfers}
          </div>
          <div className="text-[11px] text-[#1C6360] mt-0.5">
            0 student re-submissions
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Department-wise Distribution */}
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-lg p-5">
          <div className="mb-4">
            <h2 className="font-heading text-base font-bold text-[#17324D]">
              Department-wise Case Distribution
            </h2>
            <p className="text-xs text-[#64748B]">
              Active vs resolved cases currently owned by each university office
            </p>
          </div>
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height={256} minWidth={200}>
              <BarChart
                data={metrics.byDepartment}
                margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="department"
                  tick={{ fontSize: 11, fill: '#334155' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="active" name="Active" stackId="a" fill="#17324D" radius={[0, 0, 0, 0]} />
                <Bar
                  dataKey="resolved"
                  name="Resolved"
                  stackId="a"
                  fill="#247C78"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-lg p-5">
          <div className="mb-4">
            <h2 className="font-heading text-base font-bold text-[#17324D]">
              Status Distribution
            </h2>
            <p className="text-xs text-[#64748B]">
              Current stage breakdown across all tracked requests
            </p>
          </div>
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height={256} minWidth={200}>
              <BarChart
                data={metrics.byStatus}
                margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="status"
                  tick={{ fontSize: 11, fill: '#334155' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Cases" radius={[4, 4, 0, 0]}>
                  {metrics.byStatus.map((entry) => (
                    <Cell key={entry.status} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category Distribution + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-lg p-5">
          <div className="mb-4">
            <h2 className="font-heading text-base font-bold text-[#17324D]">
              Cases by Category
            </h2>
            <p className="text-xs text-[#64748B]">
              Student concern breakdown by issue type
            </p>
          </div>
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height={256} minWidth={200}>
              <BarChart
                data={metrics.byCategory}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  dataKey="category"
                  type="category"
                  width={100}
                  tick={{ fontSize: 11, fill: '#334155' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Cases" fill="#247C78" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F5F7F8]">
            <div>
              <h2 className="font-heading text-base font-bold text-[#17324D]">
                Recent System &amp; Transfer Activity
              </h2>
              <p className="text-xs text-[#64748B]">
                Live audit stream across student submissions, handoffs, and resolutions
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {metrics.recentActivity.map((act) => (
              <div
                key={act.id}
                onClick={() => {
                  setActiveDepartment(act.currentDepartment);
                  setActiveRole('department');
                  navigate({ page: 'department-case-detail', caseId: act.caseId });
                }}
                className="px-5 py-3 hover:bg-[#F5F7F8] cursor-pointer flex items-start justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num text-xs font-bold text-[#17324D]">
                      {act.caseId}
                    </span>
                    <span className="text-xs font-semibold text-[#0F172A]">{act.title}</span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5 line-clamp-1">{act.description}</p>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <DepartmentBadge department={act.currentDepartment} />
                    <StatusBadge status={act.status} />
                  </div>
                  <span className="font-mono-num text-[11px] text-[#64748B]">
                    {formatRelativeTime(act.timestamp)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
