import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { automationAPI } from '../services/api';

const DEMO_ACTIONS = [
  { leadName: 'Elena Torres', company: 'Stratum Inc.', action: 'Send a gentle nudge email today — proposal sent 5 days ago with no reply.', reason: 'Score 91. Decision makers identified (CEO, CFO). High close probability.', channel: 'email', urgency: 'high' },
  { leadName: 'Diana Osei', company: 'BrightCo', action: 'Try a short phone call — she has opened your last 3 emails without replying.', reason: 'Score 78. Breaking the email pattern with a call often unlocks engagement.', channel: 'call', urgency: 'high' },
  { leadName: 'Ryan Patel', company: 'Greenway', action: 'Send pricing sheet follow-up — he asked detailed questions during the demo.', reason: 'Score 74. Demo was 4 days ago. Interest is still warm.', channel: 'email', urgency: 'medium' },
  { leadName: 'Marcus Lee', company: 'NovaTech', action: 'Send a value-add email with a relevant hardware case study.', reason: 'Score 64. No contact in 12 days. A useful resource keeps you top of mind.', channel: 'email', urgency: 'medium' },
  { leadName: 'Sarah Kim', company: 'Apex Retail', action: 'Send welcome email within 24 hours of inbound enquiry.', reason: 'Score 45. New inbound lead — fast response improves conversion rate significantly.', channel: 'email', urgency: 'medium' },
  { leadName: 'Tom Vega', company: 'Self-employed', action: 'Consider a re-engagement SMS or archive — 30 days of no interaction.', reason: 'Score 22. Low engagement. Short, casual SMS works better than formal email here.', channel: 'sms', urgency: 'low' },
];

export function Actions() {
  const { leads } = useApp();

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Next actions</div>
          <div className="page-sub">AI-prioritised actions based on score, stage & email history</div>
        </div>
      </div>
      <div className="page-body">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Priority actions for today</span>
            <span style={{ fontSize: 12, color: 'var(--text3)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginRight: 12 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--hot)', display: 'inline-block' }}></span> High
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginRight: 12 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--warm)', display: 'inline-block' }}></span> Medium
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--cold)', display: 'inline-block' }}></span> Low
              </span>
            </span>
          </div>
          <div className="card-body">
            {DEMO_ACTIONS.map((a, i) => (
              <div key={i} className="action-card">
                <div className={`action-urgency urgency-${a.urgency}`}></div>
                <div style={{ flex: 1 }}>
                  <div className="action-title">{a.leadName} <span style={{ fontWeight: 400, color: 'var(--text2)' }}>· {a.company}</span></div>
                  <div className="action-reason" style={{ color: 'var(--text)', marginTop: 3 }}>{a.action}</div>
                  <div className="action-reason">{a.reason}</div>
                  <div className="action-ch">
                    Suggested channel: <span className={`badge badge-${a.channel === 'call' ? 'email' : a.channel}`} style={{ marginLeft: 4 }}>{a.channel}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <button className="btn btn-primary btn-sm">Draft ↗</button>
                  <button className="btn btn-ghost btn-sm">Dismiss</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Automation() {
  const { automationSettings, setAutomationSettings } = useApp();

  const settings = Object.keys(automationSettings).length > 0 ? automationSettings : {
    dailyScoring: true, dmDetection: true, autoDraft: true,
    autoSend: true, reEngageCold: true, channelAutoSelect: true
  };

  const RULES = [
    { key: 'dailyScoring', label: 'Daily lead scoring', desc: 'Rescores all leads at 06:00 using stage, source, engagement & history.' },
    { key: 'dmDetection', label: 'Decision maker detection', desc: 'Apollo.io syncs new decision makers for each organisation daily.' },
    { key: 'autoDraft', label: 'Auto-draft follow-ups', desc: 'AI drafts personalised messages using full email history at 08:00.' },
    { key: 'autoSend', label: 'Auto-send (no approval)', desc: 'Queued messages sent automatically at scheduled batch times.' },
    { key: 'reEngageCold', label: 'Re-engage cold leads', desc: 'Triggers re-engagement sequence after 30 days of no interaction.' },
    { key: 'channelAutoSelect', label: 'Channel auto-select', desc: 'Picks email, SMS or WhatsApp based on interaction history & stage.' },
  ];

  async function toggleRule(key) {
    const updated = { ...settings, [key]: !settings[key] };
    setAutomationSettings(updated);
    try {
      await automationAPI.updateSettings(updated);
    } catch {}
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Automation</div>
          <div className="page-sub">Configure which processes run automatically</div>
        </div>
      </div>
      <div className="page-body">
        <div className="two-col">
          <div className="card">
            <div className="card-header"><span className="card-title">Automation rules</span></div>
            <div style={{ padding: '0 20px' }}>
              {RULES.map(r => (
                <div key={r.key} className="toggle-wrap">
                  <div className="toggle-info">
                    <div className="toggle-label">{r.label}</div>
                    <div className="toggle-desc">{r.desc}</div>
                  </div>
                  <button
                    className={`toggle ${settings[r.key] ? 'on' : 'off'}`}
                    onClick={() => toggleRule(r.key)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div className="card-header"><span className="card-title">Send schedule</span></div>
              <div style={{ padding: '0 20px' }}>
                {[
                  { batch: 'Morning batch', desc: 'Hot leads & proposals', time: '09:00' },
                  { batch: 'Midday batch', desc: 'Warm leads & check-ins', time: '12:30' },
                  { batch: 'Afternoon batch', desc: 'Cold & re-engagement', time: '15:30' },
                ].map(b => (
                  <div key={b.batch} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '13px 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text)' }}>{b.batch}</div>
                      <div style={{ fontSize: 12, color: 'var(--text2)' }}>{b.desc}</div>
                    </div>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, color: 'var(--accent2)' }}>{b.time}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-header"><span className="card-title">Scoring weights</span></div>
              <div style={{ padding: '0 20px' }}>
                {[
                  { factor: 'Deal stage', weight: 30 },
                  { factor: 'Email reply', weight: 15 },
                  { factor: 'Recency', weight: 20 },
                  { factor: 'Lead source', weight: 15 },
                  { factor: 'Decision maker', weight: 10 },
                  { factor: 'Has description', weight: 5 },
                ].map(s => (
                  <div key={s.factor} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: 13, color: 'var(--text2)', flex: 1 }}>{s.factor}</span>
                    <div style={{ width: 80, height: 3, background: 'var(--bg4)', borderRadius: 99 }}>
                      <div style={{ width: `${s.weight * 3.3}%`, height: 3, borderRadius: 99, background: 'var(--accent)' }}></div>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', minWidth: 24, textAlign: 'right' }}>{s.weight}pts</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
