import { CasePriority, CaseStatus } from '../types/campus';

export function formatDateShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  if (diffMs < 60_000) return 'Just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDateShort(iso);
}

export function getStatusBadgeClasses(status: CaseStatus): string {
  switch (status) {
    case 'Submitted':
      return 'bg-[#E8F0F5] text-[#17324D] border-[#CBD5E1]';
    case 'Assigned':
      return 'bg-[#EEF3F8] text-[#1F4266] border-[#BFDBFE]';
    case 'Under Review':
      return 'bg-[#EDF7F6] text-[#1C6360] border-[#99D5D0]';
    case 'More Information Needed':
      return 'bg-[#FEF7EA] text-[#9A6414] border-[#F3D79B]';
    case 'Resolved':
      return 'bg-[#ECF7F1] text-[#27845A] border-[#A7DEC1]';
  }
}

export function getPriorityBadgeClasses(priority: CasePriority): string {
  switch (priority) {
    case 'High':
      return 'bg-[#FDF2F2] text-[#C65353] border-[#F5C2C2]';
    case 'Medium':
      return 'bg-[#FEF7EA] text-[#9A6414] border-[#F3D79B]';
    case 'Low':
      return 'bg-[#F5F7F8] text-[#64748B] border-[#E2E8F0]';
  }
}

export function computeAverageResolutionHours(
  cases: { createdAt: string; resolvedAt?: string; status: CaseStatus }[]
): number {
  const resolved = cases.filter((c) => c.status === 'Resolved' && c.resolvedAt);
  if (resolved.length === 0) return 0;
  const totalHours = resolved.reduce((acc, c) => {
    const start = new Date(c.createdAt).getTime();
    const end = new Date(c.resolvedAt!).getTime();
    return acc + Math.max(1, (end - start) / (1000 * 60 * 60));
  }, 0);
  return Math.round((totalHours / resolved.length) * 10) / 10;
}
