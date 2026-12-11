import React from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Building,
  Clock,
  CreditCard,
  HelpCircle,
  Laptop,
  MessageSquarePlus,
  Users,
} from 'lucide-react';
import { DepartmentBadge, StatusBadge } from '../components/Badges';
import { AppRoute } from '../hooks/useAppRoute';
import { useCaseStore } from '../services/caseStore';
import { ConcernCategory } from '../types/campus';
import { formatDateShort, formatRelativeTime } from '../utils/formatters';

interface StudentDashboardPageProps {
  navigate: (route: AppRoute) => void;
}

const QUICK_CATEGORIES: {
  category: ConcernCategory;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    category: 'Scholarships & Financial Aid',
    subtitle: 'Disbursements, renewals, eligibility',
    icon: Award,
  },
  {
    category: 'Fee & Payments',
    subtitle: 'UPI/ledger sync, receipts, refunds',
    icon: CreditCard,
  },
  {
    category: 'Academics & Examinations',
    subtitle: 'Exam forms, marks, attendance',
    icon: BookOpen,
  },
  {
    category: 'Hostel & Accommodation',
    subtitle: 'Rooms, maintenance, mess',
    icon: Building,
  },
  {
    category: 'IT & Technical Support',
    subtitle: 'ERP login, password reset, Wi-Fi',
    icon: Laptop,
  },
  {
    category: 'Student Affairs',
    subtitle: 'ID cards, certificates, clubs',
    icon: Users,
  },
  {
    category: 'Other Concerns',
    subtitle: 'Anything else — we will route it',
    icon: HelpCircle,
  },
];

export const StudentDashboardPage: React.FC<StudentDashboardPageProps> = ({ navigate }) => {
  const { cases, notifications, markNotificationRead, activeStudent } = useCaseStore();
  const firstName = activeStudent.name.split(' ')[0];

  const myCases = cases
    .filter((c) => c.studentId === activeStudent.id)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  const totalRequests = myCases.length;
  const inProgressCount = myCases.filter(
    (c) => c.status === 'Submitted' || c.status === 'Assigned' || c.status === 'Under Review'
  ).length;
  const awaitingResponseCount = myCases.filter(
    (c) => c.status === 'More Information Needed'
  ).length;
  const resolvedCount = myCases.filter((c) => c.status === 'Resolved').length;

  const recentActivity = myCases
    .flatMap((c) =>
      c.timeline
        .filter((e) => !e.isInternal)
        .map((e) => ({ ...e, caseId: c.id, subject: c.subject }))
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#64748B]">
            {activeStudent.program} · {activeStudent.semester} ·{' '}
            <span className="font-mono-num">{activeStudent.id}</span>
          </div>
          <h1 className="font-heading text-2xl font-bold text-[#17324D] mt-1">
            Good morning, {firstName}
          </h1>
          <p className="text-sm text-[#334155] mt-0.5">
            How can we help you today? Describe any concern once and track it in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate({ page: 'student-support' })}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#247C78] hover:bg-[#1C6360] text-white text-sm font-semibold transition-colors shrink-0"
        >
          <MessageSquarePlus className="w-4 h-4" />
          Raise a Concern
        </button>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Requests',
            value: totalRequests,
            sub: 'All submitted cases',
            accent: 'text-[#17324D]',
          },
          {
            label: 'In Progress',
            value: inProgressCount,
            sub: 'Active with departments',
            accent: 'text-[#247C78]',
          },
          {
            label: 'Awaiting Response',
            value: awaitingResponseCount,
            sub: 'Needs your input',
            accent: awaitingResponseCount > 0 ? 'text-[#C58A32]' : 'text-[#64748B]',
          },
          {
            label: 'Resolved',
            value: resolvedCount,
            sub: 'Completed journeys',
            accent: 'text-[#27845A]',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white border border-[#E2E8F0] rounded-lg px-4 py-3.5"
          >
            <div className="text-xs font-medium text-[#64748B]">{stat.label}</div>
            <div className={`font-mono-num text-2xl font-bold mt-1 ${stat.accent}`}>
              {stat.value}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Quick Support Categories */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-heading text-base font-bold text-[#17324D]">
              Quick Support Categories
            </h2>
            <p className="text-xs text-[#64748B]">
              Select a topic to launch conversational support pre-contextualized, or describe
              anything directly.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {QUICK_CATEGORIES.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.category}
                type="button"
                onClick={() =>
                  navigate({ page: 'student-support', preselectedCategory: item.category })
                }
                className="text-left bg-white border border-[#E2E8F0] hover:border-[#247C78] hover:bg-[#EDF7F6]/40 rounded-lg p-3.5 transition-colors flex items-start gap-3 group"
              >
                <div className="w-8 h-8 rounded-md bg-[#E8F0F5] group-hover:bg-[#247C78] text-[#17324D] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#17324D] leading-snug">
                    {item.category}
                  </div>
                  <div className="text-xs text-[#64748B] mt-0.5">{item.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Content Split: Recent Requests Table + Notifications/Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
            <div>
              <h2 className="font-heading text-base font-bold text-[#17324D]">
                Recent Requests
              </h2>
              <p className="text-xs text-[#64748B]">
                Click any case to inspect its live progress timeline and department handoffs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'student-requests' })}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#247C78] hover:text-[#1C6360]"
            >
              My Requests
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F7F8] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <th className="py-2.5 px-4">Case ID</th>
                  <th className="py-2.5 px-4">Subject &amp; Category</th>
                  <th className="py-2.5 px-4">Assigned Department</th>
                  <th className="py-2.5 px-4">Submitted</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {myCases.slice(0, 6).map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => navigate({ page: 'student-case-detail', caseId: c.id })}
                    className="hover:bg-[#F5F7F8] cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-mono-num text-xs font-semibold text-[#17324D] whitespace-nowrap">
                      {c.id}
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <div className="font-medium text-[#0F172A] truncate">{c.subject}</div>
                      <div className="text-xs text-[#64748B] truncate">{c.category}</div>
                    </td>
                    <td className="py-3 px-4">
                      <DepartmentBadge department={c.currentDepartment} />
                    </td>
                    <td className="py-3 px-4 text-xs font-mono-num text-[#64748B] whitespace-nowrap">
                      {formatDateShort(c.createdAt)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3 px-4 text-xs font-mono-num text-[#64748B] whitespace-nowrap">
                      {formatRelativeTime(c.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Sidebar Info */}
        <div className="xl:col-span-4 space-y-5">
          {/* Notifications */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F5F7F8]">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#247C78]" />
                <h2 className="font-heading text-sm font-bold text-[#17324D]">
                  Important Notifications
                </h2>
              </div>
              <span className="font-mono-num text-[11px] font-semibold text-[#64748B]">
                {notifications.filter((n) => !n.read).length} unread
              </span>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {notifications.slice(0, 4).map((notif) => (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(notif.id);
                    navigate({ page: 'student-case-detail', caseId: notif.caseId });
                  }}
                  className={`w-full text-left px-4 py-3 hover:bg-[#F5F7F8] transition-colors ${
                    !notif.read ? 'bg-[#E8F0F5]/40' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0F172A]">{notif.title}</span>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-[#247C78] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{notif.message}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center gap-2 bg-[#F5F7F8]">
              <Clock className="w-4 h-4 text-[#17324D]" />
              <h2 className="font-heading text-sm font-bold text-[#17324D]">Recent Activity</h2>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {recentActivity.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => navigate({ page: 'student-case-detail', caseId: act.caseId })}
                  className="w-full text-left px-4 py-2.5 hover:bg-[#F5F7F8] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-[11px] font-semibold text-[#247C78]">
                      {act.caseId}
                    </span>
                    <span className="font-mono-num text-[11px] text-[#64748B]">
                      {formatRelativeTime(act.timestamp)}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-[#0F172A] mt-0.5">{act.title}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Support Information */}
          <div className="bg-[#E8F0F5]/60 border border-[#CBD5E1] rounded-lg p-4">
            <h3 className="font-heading text-sm font-bold text-[#17324D]">
              University Support Hours
            </h3>
            <p className="text-xs text-[#334155] mt-1.5 leading-relaxed">
              CampusConnect intake is open 24×7. Departmental desks review cases Mon–Sat, 09:00 to
              17:30 IST. Average initial triage response is under 4 hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
