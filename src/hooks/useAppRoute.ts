import { useCallback, useEffect, useState } from 'react';
import { ConcernCategory } from '../types/campus';

export type AppRoute =
  | { page: 'landing' }
  | { page: 'student-dashboard' }
  | { page: 'student-support'; preselectedCategory?: ConcernCategory }
  | { page: 'student-requests' }
  | { page: 'student-case-detail'; caseId: string }
  | { page: 'department-dashboard' }
  | { page: 'department-case-detail'; caseId: string }
  | { page: 'management' };

function parseHash(hash: string): AppRoute {
  const clean = hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = clean.split('?');
  const segments = pathPart.split('/').filter(Boolean);

  if (segments.length === 0) return { page: 'landing' };

  if (segments[0] === 'student') {
    if (segments[1] === 'support') {
      const params = new URLSearchParams(queryPart || '');
      const cat = params.get('category') as ConcernCategory | null;
      return { page: 'student-support', preselectedCategory: cat ?? undefined };
    }
    if (segments[1] === 'requests') {
      if (segments[2]) {
        return { page: 'student-case-detail', caseId: decodeURIComponent(segments[2]) };
      }
      return { page: 'student-requests' };
    }
    return { page: 'student-dashboard' };
  }

  if (segments[0] === 'department') {
    if (segments[1] === 'cases' && segments[2]) {
      return { page: 'department-case-detail', caseId: decodeURIComponent(segments[2]) };
    }
    return { page: 'department-dashboard' };
  }

  if (segments[0] === 'management') {
    return { page: 'management' };
  }

  return { page: 'landing' };
}

export function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'landing':
      return '#/';
    case 'student-dashboard':
      return '#/student';
    case 'student-support':
      return route.preselectedCategory
        ? `#/student/support?category=${encodeURIComponent(route.preselectedCategory)}`
        : '#/student/support';
    case 'student-requests':
      return '#/student/requests';
    case 'student-case-detail':
      return `#/student/requests/${encodeURIComponent(route.caseId)}`;
    case 'department-dashboard':
      return '#/department';
    case 'department-case-detail':
      return `#/department/cases/${encodeURIComponent(route.caseId)}`;
    case 'management':
      return '#/management';
  }
}

export function useAppRoute() {
  const [route, setRoute] = useState<AppRoute>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
      if (typeof window.scrollTo === 'function') {
        try {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        } catch {
          // Ignore in test environments
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((target: AppRoute) => {
    setRoute(target);
    const nextHash = routeToHash(target);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  return { route, navigate };
}
