import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { QuickAddProvider } from './components/QuickAdd';
import { RequireAuth } from './components/RequireAuth';
import { AuthProvider } from './hooks/useAuth';
import { HouseholdProvider } from './hooks/useHousehold';
import ExpensesPage from './pages/ExpensesPage';
import FixedCostsPage from './pages/FixedCostsPage';
import IncomePage from './pages/IncomePage';
import LoginPage from './pages/LoginPage';
import OverviewPage from './pages/OverviewPage';
import SavingsPage from './pages/SavingsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <RequireAuth>
                <HouseholdProvider>
                  <QuickAddProvider>
                    <Layout />
                  </QuickAddProvider>
                </HouseholdProvider>
              </RequireAuth>
            }
          >
            <Route index element={<OverviewPage />} />
            <Route path="inkomen" element={<IncomePage />} />
            <Route path="vaste-lasten" element={<FixedCostsPage />} />
            <Route path="sparen" element={<SavingsPage />} />
            <Route path="uitgaven" element={<ExpensesPage />} />
            <Route path="instellingen" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
