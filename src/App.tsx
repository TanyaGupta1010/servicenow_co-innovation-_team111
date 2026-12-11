import React, { useEffect } from 'react';
import { ToastContainer } from './components/ToastContainer';
import { useAppRoute } from './hooks/useAppRoute';
import { PortalLayout } from './layouts/PortalLayout';
import { DepartmentCaseDetailPage } from './pages/DepartmentCaseDetailPage';
import { DepartmentDashboardPage } from './pages/DepartmentDashboardPage';
import { LandingPage } from './pages/LandingPage';
import { ManagementDashboardPage } from './pages/ManagementDashboardPage';
import { StudentCaseDetailPage } from './pages/StudentCaseDetailPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { StudentRequestsPage } from './pages/StudentRequestsPage';
import { StudentSupportChatPage } from './pages/StudentSupportChatPage';
import { CaseStoreProvider, useCaseStore } from './services/caseStore';

const AppRouter: React.FC = () => {
  const { route, navigate } = useAppRoute();
  const { activeRole, setActiveRole } = useCaseStore();

  useEffect(() => {
    if (
      (route.page === 'student-dashboard' ||
        route.page === 'student-support' ||
        route.page === 'student-requests' ||
        route.page === 'student-case-detail') &&
      activeRole !== 'student'
    ) {
      setActiveRole('student');
    } else if (
      (route.page === 'department-dashboard' ||
        route.page === 'department-case-detail') &&
      activeRole !== 'department'
    ) {
      setActiveRole('department');
    } else if (route.page === 'management' && activeRole !== 'management') {
      setActiveRole('management');
    }
  }, [activeRole, route.page, setActiveRole]);

  if (route.page === 'landing') {
    return (
      <>
        <LandingPage navigate={navigate} />
        <ToastContainer />
      </>
    );
  }

  return (
    <>
      <PortalLayout route={route} navigate={navigate}>
        {route.page === 'student-dashboard' && (
          <StudentDashboardPage navigate={navigate} />
        )}
        {route.page === 'student-support' && (
          <StudentSupportChatPage
            preselectedCategory={route.preselectedCategory}
            navigate={navigate}
          />
        )}
        {route.page === 'student-requests' && (
          <StudentRequestsPage navigate={navigate} />
        )}
        {route.page === 'student-case-detail' && (
          <StudentCaseDetailPage caseId={route.caseId} navigate={navigate} />
        )}
        {route.page === 'department-dashboard' && (
          <DepartmentDashboardPage navigate={navigate} />
        )}
        {route.page === 'department-case-detail' && (
          <DepartmentCaseDetailPage caseId={route.caseId} navigate={navigate} />
        )}
        {route.page === 'management' && (
          <ManagementDashboardPage navigate={navigate} />
        )}
      </PortalLayout>
      <ToastContainer />
    </>
  );
};

export function App() {
  return (
    <CaseStoreProvider>
      <AppRouter />
    </CaseStoreProvider>
  );
}

export default App;
