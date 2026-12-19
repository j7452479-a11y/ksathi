import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import MemoryLab from './pages/MemoryLab';
import GoalsManagement from './pages/GoalsManagement';
import FamilyTracking from './pages/FamilyTracking';
import SpendingAnalysis from './pages/SpendingAnalysis';
import Investments from './pages/Investments';
import Settings from './pages/Settings';

import { UserProvider } from './context/UserContext';
import { AgentProvider } from './context/AgentContext';

import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <UserProvider>
        <AgentProvider>
          <Router>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Dashboard />} />
                <Route path="memory" element={<MemoryLab />} />
                <Route path="goals" element={<GoalsManagement />} />
                <Route path="family" element={<FamilyTracking />} />
                <Route path="analysis" element={<SpendingAnalysis />} />
                <Route path="investments" element={<Investments />} />
                <Route path="settings" element={<Settings />} />
              </Route>
            </Routes>
          </Router>
        </AgentProvider>
      </UserProvider>
    </ErrorBoundary>
  );
}

export default App;
