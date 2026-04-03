import React from 'react';
import './index.css';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import LeadsPage from './pages/Leads';
import Queue from './pages/Queue';
import Compose from './pages/Compose';
import { Actions, Automation } from './pages/ActionsAndAutomation';
import Connections from './pages/Connections';

function AppInner() {
  const { activeTab } = useApp();

  const PAGE = {
    dashboard: <Dashboard />,
    leads: <LeadsPage />,
    queue: <Queue />,
    compose: <Compose />,
    actions: <Actions />,
    automation: <Automation />,
    connections: <Connections />,
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        {PAGE[activeTab] || <Dashboard />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
