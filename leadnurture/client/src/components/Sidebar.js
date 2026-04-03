import React from 'react';
import { useApp } from '../context/AppContext';

const NAV = [
  { id: 'dashboard', icon: '◈', label: 'Dashboard' },
  { id: 'leads', icon: '◎', label: 'Leads & DMs' },
  { id: 'queue', icon: '⊡', label: 'Follow-up queue' },
  { id: 'compose', icon: '✦', label: 'Draft message' },
  { id: 'actions', icon: '⟡', label: 'Next actions' },
  { id: 'automation', icon: '⊛', label: 'Automation' },
  { id: 'connections', icon: '⊕', label: 'Connections' },
];

export default function Sidebar() {
  const { activeTab, setActiveTab, connections, leads, queue } = useApp();

  const badges = {
    leads: leads.length || null,
    queue: queue.filter(q => q.status === 'queued').length || null,
    actions: leads.filter(l => l.temperature === 'hot').length || null,
  };

  const connList = [
    { label: 'Salesforce', status: connections.salesforce ? 'connected' : 'disconnected' },
    { label: 'Gmail', status: connections.gmail ? 'connected' : 'disconnected' },
    { label: 'Outlook', status: connections.outlook ? 'connected' : 'pending' },
    { label: 'Apollo.io', status: process.env.REACT_APP_APOLLO_CONFIGURED ? 'connected' : 'disconnected' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-icon">⟡</div>
          <span className="logo-text">LeadNurture</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-label">Main</div>
        {NAV.map(item => (
          <button
            key={item.id}
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
            {badges[item.id] && <span className="nav-badge">{badges[item.id]}</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-connections">
        <div className="nav-label" style={{ marginBottom: 8 }}>Connections</div>
        {connList.map(c => (
          <div className="conn-item" key={c.label}>
            <div className={`conn-dot ${c.status}`}></div>
            <span>{c.label}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
