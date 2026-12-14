import { GlobalDialogs } from './components/GlobalDialogs';
import { VerticalLayout } from './components/layouts/VerticalLayout';
import { PrototypeControls } from './components/PrototypeControls';
import { Toast } from './components/Toast';
import { AdvancesPage } from './pages/AdvancesPage';
import { ArchivePage } from './pages/ArchivePage';
import { DashboardPage } from './pages/DashboardPage';
import { HelpPage } from './pages/HelpPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { NewAdvancePage } from './pages/NewAdvancePage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { isAuthPage, isLandingPage } from './lib/navigation';
import { usePrototype } from './state/PrototypeContext';

export default function App() {
  const { page, toast, isAuthenticated } = usePrototype();

  if (isLandingPage(page)) {
    return (
      <>
        <LandingPage mode={page === 'landing-zvonko' ? 'zvonko' : 'manual'} />
        <PrototypeControls />
        {toast && <Toast message={toast.message} open={toast.open} />}
      </>
    );
  }

  if (!isAuthenticated || isAuthPage(page)) {
    const authContent =
      page === 'register' ? (
        <RegisterPage mode="register" />
      ) : page === 'register-invalid' ? (
        <RegisterPage mode="invalid-link" />
      ) : page === 'set-password' ? (
        <RegisterPage mode="set-password" />
      ) : (
        <LoginPage />
      );

    return (
      <>
        {authContent}
        <PrototypeControls />
        {toast && <Toast message={toast.message} open={toast.open} />}
      </>
    );
  }

  const content =
    page === 'dashboard' ? (
      <DashboardPage />
    ) : page === 'new-advance' ? (
      <NewAdvancePage />
    ) : page === 'advances' ? (
      <AdvancesPage />
    ) : page === 'archive' ? (
      <ArchivePage />
    ) : page === 'profile' ? (
      <ProfilePage />
    ) : (
      <HelpPage />
    );

  return (
    <>
      <VerticalLayout>{content}</VerticalLayout>
      <PrototypeControls />
      <GlobalDialogs />
      {toast && <Toast message={toast.message} open={toast.open} />}
    </>
  );
}
