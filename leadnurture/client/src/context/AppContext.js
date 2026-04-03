import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { leadsAPI, getAuthStatus, automationAPI } from '../services/api';

const AppContext = createContext({});

export function AppProvider({ children }) {
  const [leads, setLeads] = useState([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [connections, setConnections] = useState({ gmail: false, outlook: false, salesforce: false });
  const [queue, setQueue] = useState([]);
  const [automationSettings, setAutomationSettings] = useState({});
  const [activeTab, setActiveTab] = useState('dashboard');

  const loadLeads = useCallback(async () => {
    setLeadsLoading(true);
    try {
      const data = await leadsAPI.getAll();
      setLeads(data.leads || []);
    } catch (err) {
      console.error('Failed to load leads:', err.message);
    } finally {
      setLeadsLoading(false);
    }
  }, []);

  const loadConnections = useCallback(async () => {
    try {
      const data = await getAuthStatus();
      setConnections(data);
    } catch {}
  }, []);

  const loadQueue = useCallback(async () => {
    try {
      const data = await automationAPI.getQueue();
      setQueue(data.queue || []);
    } catch {}
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const data = await automationAPI.getSettings();
      setAutomationSettings(data);
    } catch {}
  }, []);

  useEffect(() => {
    loadConnections();
    loadQueue();
    loadSettings();
    // Check URL params for OAuth callback
    const params = new URLSearchParams(window.location.search);
    if (params.get('connected')) {
      loadConnections();
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [loadConnections, loadQueue, loadSettings]);

  useEffect(() => {
    if (connections.salesforce) loadLeads();
  }, [connections.salesforce, loadLeads]);

  return (
    <AppContext.Provider value={{
      leads, leadsLoading, loadLeads,
      connections, loadConnections,
      queue, setQueue, loadQueue,
      automationSettings, setAutomationSettings, loadSettings,
      activeTab, setActiveTab
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
