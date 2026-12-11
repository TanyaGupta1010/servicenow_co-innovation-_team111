import React from 'react';
import {
  ArrowRight,
  ArrowRightLeft,
  Building2,
  Clock,
  FileCheck2,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { StatusBadge } from '../components/Badges';
import { ALL_DEPARTMENTS, DEPARTMENT_DIRECTORY } from '../data/sampleData';
import { AppRoute } from '../hooks/useAppRoute';
import { useCaseStore } from '../services/caseStore';

interface LandingPageProps {
  navigate: (route: AppRoute) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ navigate }) => {
  const { setActiveRole } = useCaseStore();

  const goStudentSupport = () => {
    setActiveRole('student');
    navigate({ page: 'student-support' });
  };

  const goRolePortal = (role: 'student' | 'department' | 'management') => {
    setActiveRole(role);
    if (role === 'student') navigate({ page: 'student-dashboard' });
    if (role === 'department') navigate({ page: 'department-dashboard' });
    if (role === 'management') navigate({ page: 'management' });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F5F7F8] text-[#0F172A] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Logo onClick={() => navigate({ page: 'landing' })} />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#334155]">
            <button
              type="button"
              onClick={() => scrollToSection('departments')}
              className="hover:text-[#17324D] transition-colors"
            >
              Departments
            </button>
            <button
              type="button"
              onClick={() => goRolePortal('management')}
              className="hover:text-[#17324D] transition-colors"
            >
              Analytics
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => goRolePortal('department')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#CBD5E1] bg-white hover:bg-[#F5F7F8] text-xs font-semibold text-[#17324D] transition-colors"
            >
              <Building2 className="w-3.5 h-3.5 text-[#247C78]" />
              Department Desk
            </button>
            <button
              type="button"
              onClick={() => goRolePortal('student')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#17324D] hover:bg-[#102438] text-xs sm:text-sm font-semibold text-white transition-colors"
            >
              <GraduationCap className="w-4 h-4" />
              Open Student Portal
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#E8F0F5] border border-[#CBD5E1] text-xs font-semibold text-[#17324D]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#247C78]" />
              One concern. One connected university. One resolution journey.
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#17324D] leading-[1.15] tracking-tight">
              One concern. One connected university.
            </h1>

            <p className="text-base sm:text-lg text-[#334155] leading-relaxed max-w-xl">
              Getting help at university should be simple. Tell us what&apos;s happening, and
              we&apos;ll make sure your concern reaches the right team.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={goStudentSupport}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#247C78] hover:bg-[#1C6360] text-white text-sm font-semibold transition-colors"
              >
                Get Help
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => goRolePortal('student')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white hover:bg-[#F5F7F8] border border-[#CBD5E1] text-[#17324D] text-sm font-semibold transition-colors"
              >
                Track My Requests
              </button>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] grid grid-cols-3 gap-4 max-w-lg">
              <div>
                <div className="font-mono-num text-lg font-bold text-[#17324D]">1 Entry</div>
                <div className="text-xs text-[#64748B]">Single student portal</div>
              </div>
              <div>
                <div className="font-mono-num text-lg font-bold text-[#247C78]">6 Offices</div>
                <div className="text-xs text-[#64748B]">Connected internally</div>
              </div>
              <div>
                <div className="font-mono-num text-lg font-bold text-[#17324D]">0 Repeats</div>
                <div className="text-xs text-[#64748B]">Never re-explain a case</div>
              </div>
            </div>
          </div>

          {/* Realistic Product Preview */}
          <div className="lg:col-span-6">
            <div className="bg-[#F5F7F8] border border-[#CBD5E1] rounded-lg overflow-hidden shadow-sm">
              <div className="bg-white border-b border-[#E2E8F0] px-4 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-xs font-semibold text-[#17324D] bg-[#E8F0F5] px-2 py-0.5 rounded">
                    CASE CC-1042
                  </span>
                  <span className="text-xs font-medium text-[#64748B]">
                    Unified Resolution Preview
                  </span>
                </div>
                <StatusBadge status="Under Review" />
              </div>

              <div className="p-5 space-y-4">
                <div className="bg-white border border-[#E2E8F0] rounded-md p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Student Concern · Riya Sharma (B.Tech CSE)
                  </div>
                  <p className="text-sm font-medium text-[#0F172A] mt-1">
                    &ldquo;My scholarship has been approved, but the amount has not been credited
                    to my account.&rdquo;
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="bg-white border border-[#E2E8F0] rounded-md p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <FileCheck2 className="w-4 h-4 text-[#17324D] shrink-0" />
                      <div>
                        <div className="text-xs font-semibold text-[#0F172A]">
                          1. Received by Student Affairs
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          Initial intake logged under CC-1042
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-num text-[11px] text-[#64748B]">09:15</span>
                  </div>

                  <div className="bg-[#EDF7F6] border border-[#99D5D0] rounded-md p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <ArrowRightLeft className="w-4 h-4 text-[#247C78] shrink-0" />
                      <div>
                        <div className="text-xs font-semibold text-[#17324D]">
                          2. Internally Transferred → Finance Department
                        </div>
                        <div className="text-[11px] text-[#1C6360]">
                          Same Case ID · Original concern &amp; history preserved
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-num text-[11px] font-semibold text-[#247C78]">
                      0 Re-submissions
                    </span>
                  </div>

                  <div className="bg-white border border-[#E2E8F0] rounded-md p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-[#27845A] shrink-0" />
                      <div>
                        <div className="text-xs font-semibold text-[#0F172A]">
                          3. Finance Department Reviewing Disbursement
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          Student tracks live progress on one timeline
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-[#27845A]">Active</span>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0]">
                  <span className="text-xs text-[#64748B]">
                    Try this exact workflow across all 3 role views:
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => goRolePortal('student')}
                      className="text-xs font-semibold text-[#17324D] hover:text-[#247C78] underline"
                    >
                      Student View
                    </button>
                    <span className="text-[#CBD5E1]">·</span>
                    <button
                      type="button"
                      onClick={() => goRolePortal('department')}
                      className="text-xs font-semibold text-[#17324D] hover:text-[#247C78] underline"
                    >
                      Department View
                    </button>
                    <span className="text-[#CBD5E1]">·</span>
                    <button
                      type="button"
                      onClick={() => goRolePortal('management')}
                      className="text-xs font-semibold text-[#17324D] hover:text-[#247C78] underline"
                    >
                      Analytics
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Department Overview */}
      <section
        id="departments"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#247C78]">
              Connected University Offices
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#17324D] mt-1.5">
              Six departments working as one support desk
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Students never need to pick from this list — CampusConnect coordinates behind the
              scenes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => goRolePortal('department')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#CBD5E1] bg-white hover:bg-[#E8F0F5] text-sm font-semibold text-[#17324D] transition-colors"
          >
            Inspect Department Desks
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALL_DEPARTMENTS.map((deptName) => {
            const dept = DEPARTMENT_DIRECTORY[deptName];
            return (
              <div
                key={dept.name}
                className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-base font-bold text-[#17324D]">
                      {dept.name}
                    </h3>
                    <span className="font-mono-num text-[11px] font-medium text-[#247C78] bg-[#EDF7F6] px-2 py-0.5 rounded">
                      {dept.slaHours}h SLA
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1">Lead: {dept.lead}</p>
                  <p className="text-sm text-[#334155] mt-2.5 leading-relaxed">
                    {dept.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex flex-wrap gap-1.5">
                  {dept.handles.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] px-2 py-0.5 rounded bg-[#F5F7F8] border border-[#E2E8F0] text-[#334155]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-[#17324D] text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="font-heading font-bold text-base">CampusConnect</div>
            <div className="text-xs text-[#CBD5E1] mt-0.5">
              One concern. One connected university. One resolution journey.
            </div>
          </div>
          <div className="text-xs text-[#CBD5E1] sm:text-right">
            <div>National-Level University Innovation Competition Prototype</div>
            <div className="text-[#94A3B8] mt-0.5">
              Frontend-only simulation powered by deterministic routing &amp; browser localStorage.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
