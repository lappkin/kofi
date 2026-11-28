import { GlobalDialogs } from './components/GlobalDialogs';
import { HorizontalLayout } from './components/layouts/HorizontalLayout';
import { VerticalLayout } from './components/layouts/VerticalLayout';
import { PrototypeControls } from './components/PrototypeControls';
import { Toast } from './components/Toast';
import { AdvancesPage } from './pages/AdvancesPage';
import { ArchivePage } from './pages/ArchivePage';
import { DashboardPage } from './pages/DashboardPage';
import { HelpPage } from './pages/HelpPage';
import { NewAdvancePage } from './pages/NewAdvancePage';
import { usePrototype } from './state/PrototypeContext';

export default function App() {
  const { navVariant, page, toast } = usePrototype();
  const Layout = navVariant === 'vertical' ? VerticalLayout : HorizontalLayout;

  const content =
    page === 'dashboard' ? (
      <DashboardPage />
    ) : page === 'new-advance' ? (
      <NewAdvancePage />
    ) : page === 'advances' ? (
      <AdvancesPage />
    ) : page === 'archive' ? (
      <ArchivePage />
    ) : (
      <HelpPage />
    );

  return (
    <>
      <Layout>{content}</Layout>
      <PrototypeControls />
      <GlobalDialogs />
      {toast && <Toast message={toast.message} open={toast.open} />}
    </>
  );
}
