import React from 'react';
import { useApp } from '../context/AppContext';

const CONNECTIONS = [
  {
    key: 'salesforce',
    label: 'Salesforce',
    icon: '☁',
    color: '#00A1E0',
    desc: 'Syncs leads, deal stages, activities and interaction history.',
    authUrl: '/auth/salesforce',
    envKeys: ['SF_USERNAME', 'SF_PASSWORD', 'SF_SECURITY_TOKEN', 'SF_CLIENT_ID', 'SF_CLIENT_SECRET'],
  },
  {
    key: 'gmail',
    label: 'Gmail',
    icon: '✉',
    color: '#EA4335',
    desc: 'Reads full email thread history for each lead.',
    authUrl: '/auth/google',
    envKeys: ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'],
  },
  {
    key: 'outlook',
    label: 'Outlook',
    icon: '✉',
    color: '#0078D4',
    desc: 'Reads full email thread history from Microsoft 365.',
    authUrl: '/auth/microsoft',
    envKeys: ['MICROSOFT_CLIENT_ID', 'MICROSOFT_CLIENT_SECRET', 'MICROSOFT_TENANT_ID'],
  },
  {
    key: 'apollo',
    label: 'Apollo.io',
    icon: '◈',
    color: '#7c6dfa',
    desc: 'Auto-detects decision makers (CEO, CTO, VP+) at each organisation.',
    envKeys: ['APOLLO_API_KEY'],
    apiKey: true,
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp Business',
    icon: '◎',
    color: '#25D366',
    desc: 'Sends WhatsApp messages via the Meta Business API.',
    envKeys: ['WHATSAPP_PHONE_NUMBER_ID', 'WHATSAPP_ACCESS_TOKEN'],
    apiKey: true,
  },
  {
    key: 'sms',
    label: 'SMS (Twilio)',
    icon: '✆',
    color: '#F22F46',
    desc: 'Sends SMS via Twilio. Swap with any SMS provider.',
    envKeys: ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM_NUMBER'],
    apiKey: true,
  },
];

export default function Connections() {
  const { connections, loadConnections } = useApp();

  function isConnected(key) {
    return connections[key] === true;
  }

  function connect(conn) {
    if (conn.authUrl) {
      window.location.href = conn.authUrl;
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Connections</div>
          <div className="page-sub">Set up your integrations — all API keys go in <code style={{ background: 'var(--bg3)', padding: '1px 6px', borderRadius: 4, fontSize: 12 }}>server/.env</code></div>
        </div>
        <button className="btn btn-ghost" onClick={loadConnections}>↻ Refresh status</button>
      </div>
      <div className="page-body">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {CONNECTIONS.map(conn => (
            <div key={conn.key} className="conn-card">
              <div className="conn-logo" style={{ background: conn.color + '18', color: conn.color, fontSize: 22 }}>
                {conn.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div className="conn-name">{conn.label}</div>
                <div className="conn-desc">{conn.desc}</div>
                <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {conn.envKeys.map(k => (
                    <code key={k} style={{ fontSize: 10.5, background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 4, padding: '1px 6px', color: 'var(--text2)', fontFamily: 'monospace' }}>{k}</code>
                  ))}
                </div>
              </div>
              <div className="conn-status">
                <span className={`badge ${isConnected(conn.key) ? 'badge-new' : 'badge-queued'}`}>
                  {isConnected(conn.key) ? '✓ Connected' : 'Not connected'}
                </span>
                {!isConnected(conn.key) && (
                  conn.authUrl
                    ? <button className="btn btn-primary btn-sm" onClick={() => connect(conn)}>Connect with OAuth</button>
                    : <span style={{ fontSize: 12, color: 'var(--text3)' }}>Add key to .env</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 28, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px 24px' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 10 }}>
            Quick setup guide
          </div>
          {[
            '1. Copy server/.env.example to server/.env',
            '2. Fill in your API keys for each service you want to connect',
            '3. For Gmail & Outlook, click "Connect with OAuth" above — it opens the provider login',
            '4. For Salesforce, either use OAuth above or add username/password/token to .env',
            '5. Restart the server (npm run server) after editing .env',
          ].map((step, i) => (
            <div key={i} style={{ fontSize: 13, color: 'var(--text2)', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>{step}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
