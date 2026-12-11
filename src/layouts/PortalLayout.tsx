import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  ClipboardList,
  GraduationCap,
  Home,
  LayoutDashboard,
  Menu,
  MessageSquarePlus,
  RotateCcw,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { ALL_DEPARTMENTS, DEMO_STUDENTS, DEPARTMENT_DIRECTORY } from '../data/sampleData';
import { AppRoute } from '../hooks/useAppRoute';
import { useCaseStore } from '../services/caseStore';
import { DepartmentName, UserRole } from '../types/campus';
import { formatRelativeTime } from '../utils/formatters';

interface PortalLayoutProps {
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({ route, navigate, children }) => {
  const {
    activeRole,
    activeDepartment,
    activeStudent,
    setActiveRole,
    setActiveDepartment,
    setActiveStudentById,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
    cases,
  } = useCaseStore();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleRoleSwitch = (role: UserRole) => {
    setActiveRole(role);
    setMobileNavOpen(false);
    if (role === 'student') navigate({ page: 'student-dashboard' });
    if (role === 'department') navigate({ page: 'department-dashboard' });
    if (role === 'management') navigate({ page: 'management' });
  };

  const navItems: {
    label: string;
    icon: React.FC<{ className?: string }>;
    active: boolean;
    onClick: () => void;
    badge?: number;
  }[] =
    activeRole === 'student'
      ? [
          {
            label: 'Student Dashboard',
            icon: LayoutDashboard,
            active: route.page === 'student-dashboard',
            onClick: () => navigate({ page: 'student-dashboard' }),
          },
          {
            label: 'Raise a Concern',
            icon: MessageSquarePlus,
            active: route.page === 'student-support',
            onClick: () => navigate({ page: 'student-support' }),
          },
          {
            label: 'My Requests',
            icon: ClipboardList,
            active:
              route.page === 'student-requests' || route.page === 'student-case-detail',
            onClick: () => navigate({ page: 'student-requests' }),
            badge: cases.filter(
              (c) => c.studentId === activeStudent.id && c.status !== 'Resolved'
            ).length,
          },
        ]
      : activeRole === 'department'
        ? [
            {
              label: 'Department Queue',
              icon: Building2,
              active:
                route.page === 'department-dashboard' ||
                route.page === 'department-case-detail',
              onClick: () => navigate({ page: 'department-dashboard' }),
              badge: cases.filter(
                (c) => c.currentDepartment === activeDepartment && c.status !== 'Resolved'
              ).length,
            },
          ]
        : [
            {
              label: 'Analytics Overview',
              icon: BarChart3,
              active: route.page === 'management',
              onClick: () => navigate({ page: 'management' }),
            },
          ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8F0]">
      <div className="h-14 px-4 flex items-center justify-between border-b border-[#E2E8F0]">
        <Logo onClick={() => navigate({ page: 'landing' })} />
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1 text-[#64748B] hover:text-[#0F172A]"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-3 flex-1 overflow-y-auto space-y-5">
        <div>
          <div className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Workspace
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    item.onClick();
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-sm font-medium transition-colors ${
                    item.active
                      ? 'bg-[#E8F0F5] text-[#17324D] font-semibold'
                      : 'text-[#334155] hover:bg-[#F5F7F8] hover:text-[#0F172A]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 ${item.active ? 'text-[#247C78]' : 'text-[#64748B]'}`}
                    />
                    {item.label}
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="font-mono-num text-[11px] font-semibold px-1.5 py-0.5 rounded bg-white border border-[#E2E8F0] text-[#17324D]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {activeRole === 'department' && (
          <div>
            <div className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Active Department Desk
            </div>
            <div className="space-y-1">
              {ALL_DEPARTMENTS.map((dept) => {
                const count = cases.filter(
                  (c) => c.currentDepartment === dept && c.status !== 'Resolved'
                ).length;
                const isSelected = activeDepartment === dept;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => {
                      setActiveDepartment(dept);
                      navigate({ page: 'department-dashboard' });
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      isSelected
                        ? 'bg-[#EDF7F6] text-[#1C6360] border border-[#99D5D0]'
                        : 'text-[#334155] hover:bg-[#F5F7F8]'
                    }`}
                  >
                    <span className="truncate">{dept}</span>
                    <span className="font-mono-num text-[11px] text-[#64748B] ml-2">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <div className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Quick Links
          </div>
          <button
            type="button"
            onClick={() => {
              navigate({ page: 'landing' });
              setMobileNavOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium text-[#334155] hover:bg-[#F5F7F8]"
          >
            <Home className="w-4 h-4 text-[#64748B]" />
            Public Overview
          </button>
        </div>
      </div>

      <div className="p-3 border-t border-[#E2E8F0] bg-[#F5F7F8]/70 space-y-2.5">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-md bg-[#17324D] text-white flex items-center justify-center text-xs font-semibold shrink-0">
            {activeRole === 'student'
              ? activeStudent.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
              : activeRole === 'department'
                ? 'DP'
                : 'MG'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[#0F172A] truncate">
              {activeRole === 'student'
                ? activeStudent.name
                : activeRole === 'department'
                  ? DEPARTMENT_DIRECTORY[activeDepartment].lead
                  : 'Dr. Kavita Sundaram'}
            </div>
            <div className="text-[11px] text-[#64748B] truncate">
              {activeRole === 'student'
                ? `${activeStudent.id} · ${activeStudent.program.replace('B.Tech ', '')}`
                : activeRole === 'department'
                  ? activeDepartment
                  : 'Dean of Student Affairs'}
            </div>
          </div>
        </div>
        {activeRole === 'student' && (
          <div>
            <label htmlFor="demo-student-select" className="sr-only">
              Switch demo student
            </label>
            <select
              id="demo-student-select"
              value={activeStudent.id}
              onChange={(e) => setActiveStudentById(e.target.value)}
              className="w-full text-[11px] font-medium bg-white border border-[#E2E8F0] rounded px-2 py-1 text-[#334155]"
            >
              {DEMO_STUDENTS.map((s) => (
                <option key={s.id} value={s.id}>
                  Student: {s.name} ({s.id})
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="flex items-center justify-between pt-1 border-t border-[#E2E8F0]">
          <span className="text-[10px] font-medium text-[#64748B]">
            Simulated Demo Mode
          </span>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#17324D] hover:text-[#247C78]"
            title="Restore original sample data"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F7F8]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 rounded-md border border-[#E2E8F0] text-[#334155] hover:bg-[#F5F7F8]"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#64748B]">
              <Shield className="w-3.5 h-3.5 text-[#247C78]" />
              <span className="font-medium text-[#17324D]">Demo Role Switcher:</span>
            </div>

            {/* Simulated Demo Role Switcher */}
            <div
              className="inline-flex items-center bg-[#F5F7F8] border border-[#E2E8F0] rounded-md p-0.5"
              role="group"
              aria-label="Simulated Demo Role Switcher"
            >
              <button
                type="button"
                onClick={() => handleRoleSwitch('student')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  activeRole === 'student'
                    ? 'bg-[#17324D] text-white'
                    : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Student</span>
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('department')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  activeRole === 'department'
                    ? 'bg-[#17324D] text-white'
                    : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Department</span>
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('management')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  activeRole === 'management'
                    ? 'bg-[#17324D] text-white'
                    : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Management</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {activeRole === 'department' && (
              <select
                aria-label="Select department"
                value={activeDepartment}
                onChange={(e) => {
                  setActiveDepartment(e.target.value as DepartmentName);
                  navigate({ page: 'department-dashboard' });
                }}
                className="hidden md:block text-xs font-medium bg-[#EDF7F6] text-[#1C6360] border border-[#99D5D0] rounded-md px-2.5 py-1.5 focus:outline-none"
              >
                {ALL_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    Desk: {d}
                  </option>
                ))}
              </select>
            )}

            {activeRole === 'student' && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  className="relative p-2 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F5F7F8] text-[#334155]"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C65353] text-white text-[10px] font-mono-num font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E2E8F0] rounded-lg shadow-lg z-50 overflow-hidden">
                    <div className="px-3.5 py-2.5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F5F7F8]">
                      <span className="text-xs font-semibold text-[#17324D]">
                        Student Updates
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-[11px] font-medium text-[#247C78] hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E8F0]">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-xs text-[#64748B] text-center">
                          No updates yet.
                        </div>
                      ) : (
                        notifications.slice(0, 6).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifOpen(false);
                              navigate({
                                page: 'student-case-detail',
                                caseId: n.caseId,
                              });
                            }}
                            className={`w-full text-left px-3.5 py-2.5 hover:bg-[#F5F7F8] transition-colors ${
                              !n.read ? 'bg-[#E8F0F5]/40' : 'bg-white'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#0F172A]">
                                {n.title}
                              </span>
                              <span className="text-[10px] font-mono-num text-[#64748B] shrink-0">
                                {formatRelativeTime(n.timestamp)}
                              </span>
                            </div>
                            <p className="text-xs text-[#64748B] mt-0.5 line-clamp-2">
                              {n.message}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
