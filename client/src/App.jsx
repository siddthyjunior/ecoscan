import { Navigate, Route, Routes } from 'react-router-dom';
import { WalletProvider } from './context/WalletContext';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { RewardsPage } from './pages/RewardsPage';
import { ScannerPage } from './pages/ScannerPage';

export default function App() {
  return (
    <WalletProvider>
      <AppLayout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/scanner" element={<ScannerPage />} />
          <Route path="/rewards" element={<RewardsPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </WalletProvider>
  );
}
