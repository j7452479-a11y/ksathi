import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import GoalsManagement from './pages/GoalsManagement';
import FamilyTracking from './pages/FamilyTracking';
import SpendingAnalysis from './pages/SpendingAnalysis';
import Investments from './pages/Investments';
import Settings from './pages/Settings';

import { UserProvider } from './context/UserContext';

import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <UserProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="goals" element={<GoalsManagement />} />
              <Route path="family" element={<FamilyTracking />} />
              <Route path="analysis" element={<SpendingAnalysis />} />
              <Route path="investments" element={<Investments />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
        </Router>
      </UserProvider>
    </ErrorBoundary>
  );
}

export default App;
