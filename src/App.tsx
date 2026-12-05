import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppStateProvider, useAppState } from './state/useAppState';
import { StudioShell } from './components/layout/StudioShell';
import { OnboardingModal } from './features/OnboardingModal';
import { OverviewPage } from './pages/OverviewPage';
import { SpeakBoothPage } from './pages/SpeakBoothPage';
import { ImmersionPage } from './pages/ImmersionPage';
import { PartnersPage } from './pages/PartnersPage';
import { ArenaPage } from './pages/ArenaPage';

function StudioRoutes(): React.JSX.Element {
  const { route } = useAppState();

  const renderPage = () => {
    switch (route) {
      case '/speak-booth':
        return <SpeakBoothPage />;
      case '/immersion':
        return <ImmersionPage />;
      case '/partners':
        return <PartnersPage />;
      case '/arena':
        return <ArenaPage />;
      case '/':
      default:
        return <OverviewPage />;
    }
  };

  return (
    <StudioShell>
      <AnimatePresence mode="wait">
        <motion.div
          key={route}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>
      <OnboardingModal />
    </StudioShell>
  );
}

export function App(): React.JSX.Element {
  return (
    <AppStateProvider>
      <StudioRoutes />
    </AppStateProvider>
  );
}

export default App;
