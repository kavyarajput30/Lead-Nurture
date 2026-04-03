import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const MOCK_LOG = [
  { time: '06:00', title: 'Daily scoring run', detail: '24 leads rescored — 3 moved up, 1 moved down.' },
  { time: '06:05', title: 'Decision maker sync', detail: 'Apollo.io returned 4 new DMs across 3 organisations.' },
  { time: '08:00', title: 'Follow-up queue built', detail: '9 messages drafted & queued for sending.' },
  { time: '09:00', title: 'Morning batch sent', detail: '5 emails dispatched to hot & proposal-stage leads.' },
  { time: '09:30', title: 'WhatsApp batch sent', detail: '2 WhatsApp messages sent. 2 SMS queued for 12:30.' },
];

const DEMO_LEADS = [
  { id: '1', name: 'Elena Torres', company: 'Stratum Inc.', industry: 'SaaS', stage: 'Proposal', score: 91, temperature: 'hot', email: 'elena@stratum.io', source: 'Outbound', lastContact: '5 days ago' },
  { id: '2', name: 'Diana Osei', company: 'BrightCo', industry: 'Marketing', stage: 'Engaged', score: 78, temperature: 'hot', email: 'diana@brightco.com', source: 'Referral', lastContact: '3 days ago' },
  { id: '3', name: 'Ryan Patel', company: 'Greenway', industry: 'CleanTech', stage: 'Engaged', score: 74, temperature: 'hot', email: 'ryan@greenway.io', source: 'Inbound', lastContact: '4 days ago' },
  { id: '4', name: 'Priya Nair', company: 'CloudBase', industry: 'SaaS', stage: 'Contacted', score: 68, temperature: 'warm', email: 'priya@cloudbase.dev', source: 'LinkedIn', lastContact: '7 days ago' },
  { id: '5', name: 'Marcus Lee', company: 'NovaTech', industry: 'Hardware', stage: 'Contacted', score: 64, temperature: 'warm', email: 'marcus@novatech.com', source: 'Event', lastContact: '12 days ago' },
  { id: '6', name: 'James Wu', company: 'Finlo', industry: 'Fintech', stage: 'Contacted', score: 57, temperature: 'warm', email: 'james@finlo.io', source: 'Outbound', lastContact: '6 days ago' },
  { id: '7', name: 'Sarah Kim', company: 'Apex Retail', industry: 'Retail', stage: 'New', score: 45, temperature: 'warm', email: 'sarah@apexretail.com', source: 'Website', lastContact: '1 day ago' },
  { id: '8', name: 'Lena Park', company: 'DataSync', industry: 'Analytics', stage: 'New', score: 41, temperature: 'warm', email: 'lena@datasync.io', source: 'LinkedIn', lastContact: '2 days ago' },
  { id: '9', name: 'Omar Farooq', company: 'BuildRight', industry: 'Construction', stage: 'Contacted', score: 38, temperature: 'cold', email: 'omar@buildright.com', source: 'Referral', lastContact: '18 days ago' },
  { id: '10', name: 'Tom Vega', company: 'Self-employed', industry: 'Consulting', stage: 'New', score: 22, temperature: 'cold', email: 'tom@vegaconsults.com', source: 'Referral', lastContact: '31 days ago' },
];

const DEMO_QUEUE = [
  { leadId: '1', name: 'Elena Torres', co: 'Stratum Inc.', channel: 'email', subject: 'Checking in on the proposal', preview: 'Hi Elena, following up on the proposal we sent last week...', status: 'sent', sendTime: '09:00' },
  { leadId: '2', name: 'Diana Osei', co: 'BrightCo', channel: 'whatsapp', preview: 'Hey Diana, quick nudge on those case studies...', status: 'sent', sendTime: '09:00' },
  { leadId: '3', name: 'Marcus Lee', co: 'NovaTech', channel: 'email', subject: 'Case study for your team', preview: 'Marcus, thought this might resonate with your engineering team...', status: 'sent', sendTime: '12:30' },
  { leadId: '4', name: 'Priya Nair', co: 'CloudBase', channel: 'email', subject: 'Demo invite', preview: 'Hi Priya, would love to set up that call you mentioned...', status: 'sent', sendTime: '09:30' },
  { leadId: '5', name: 'Sarah Kim', co: 'Apex Retail', channel: 'email', subject: 'Welcome!', preview: 'Hi Sarah, thanks for reaching out via our website...', status: 'sent', sendTime: '09:30' },
  { leadId: '6', name: 'Ryan Patel', co: 'Greenway', channel: 'email', subject: 'Pricing follow-up', preview: 'Ryan, attaching the full pricing sheet you asked about...', status: 'queued', sendTime: '15:30' },
  { leadId: '7', name: 'James Wu', co: 'Finlo', channel: 'sms', preview: 'Hi James, just checking in on our last conversation...', status: 'queued', sendTime: '15:30' },
  { leadId: '8', name: 'Tom Vega', co: 'Self-employed', channel: 'sms', preview: 'Hey Tom, still exploring options for your consulting workflow?', status: 'queued', sendTime: '15:30' },
];

const STAGE_ORDER = ['New', 'Contacted', 'Engaged', 'Proposal'];
const STAGE_COLORS = { New: 'var(--cold)', Contacted: 'var(--warm)', Engaged: 'var(--accent2)', Proposal: 'var(--hot)' };

function scoreColor(s) { return s >= 70 ? 'var(--hot)' : s >= 45 ? 'var(--warm)' : 'var(--cold)'; }
function initials(name = '') { return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(); }
const AV = [['rgba(124,109,250,0.18)','#9d91fb'],['rgba(255,107,107,0.15)','#ff6b6b'],['rgba(74,222,128,0.15)','#4ade80'],['rgba(245,166,35,0.15)','#f5a623'],['rgba(244,114,182,0.15)','#f472b6'],['rgba(91,156,246,0.15)','#5b9cf6']];
function avatarColor(name = '') { return AV[name.charCodeAt(0) % AV.length]; }

function Modal({ title, subtitle, onClose, children }) {
  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 1000, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '48px 24px', overflowY: 'auto' }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{ background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 'var(--radius-xl)', width: '100%', maxWidth: 680, boxShadow: '0 24px 80px rgba(0,0,0,0.6)' }}
      >
        <div style={{ padding: '22px 26px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.02em' }}>{title}</div>
            {subtitle && <div style={{ fontSize: 12.5, color: 'var(--text2)', marginTop: 3 }}>{subtitle}</div>}
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 22, cursor: 'pointer', lineHeight: 1, padding: '0 4px' }}>×</button>
        </div>
        <div style={{ padding: '20px 26px' }}>{children}</div>
      </div>
    </div>
  );
}

function LeadMiniRow({ lead, extra }) {
  const [bg, tc] = avatarColor(lead.name);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ width: 32, height: 32, borderRadius: 8, background: bg, color: tc, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{initials(lead.name)}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{lead.name}</div>
        <div style={{ fontSize: 11.5, color: 'var(--text2)' }}>{lead.company} · {lead.stage}</div>
      </div>
      {extra}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ width: 52, height: 3, background: 'var(--bg4)', borderRadius: 99 }}>
          <div style={{ width: `${lead.score}%`, height: 3, borderRadius: 99, background: scoreColor(lead.score) }}></div>
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 12, fontWeight: 700, color: scoreColor(lead.score), minWidth: 22, textAlign: 'right' }}>{lead.score}</span>
      </div>
    </div>
  );
}

function TotalLeadsModal({ leads, onClose }) {
  const byStage = STAGE_ORDER.reduce((acc, s) => { acc[s] = leads.filter(l => l.stage === s); return acc; }, {});
  const byIndustry = leads.reduce((acc, l) => { acc[l.industry] = (acc[l.industry] || 0) + 1; return acc; }, {});
  const bySource = leads.reduce((acc, l) => { acc[l.source] = (acc[l.source] || 0) + 1; return acc; }, {});
  return (
    <Modal title={`All ${leads.length} leads`} subtitle="Full breakdown by stage, industry and source" onClose={onClose}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
        <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '14px 16px' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>By stage</div>
          {STAGE_ORDER.map(s => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: STAGE_COLORS[s], flexShrink: 0 }}></div>
              <span style={{ flex: 1, fontSize: 12.5, color: 'var(--text)' }}>{s}</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, color: STAGE_COLORS[s] }}>{byStage[s]?.length || 0}</span>
            </div>
          ))}
        </div>
        <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '14px 16px' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>By industry</div>
          {Object.entries(byIndustry).sort((a, b) => b[1] - a[1]).map(([ind, count]) => (
            <div key={ind} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)', fontSize: 12.5 }}>
              <span style={{ color: 'var(--text2)' }}>{ind}</span>
              <span style={{ fontWeight: 600, color: 'var(--text)' }}>{count}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>By source</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {Object.entries(bySource).sort((a, b) => b[1] - a[1]).map(([src, count]) => (
          <div key={src} style={{ background: 'var(--accent-bg)', border: '1px solid var(--accent-border)', borderRadius: 99, padding: '3px 12px', fontSize: 12, color: 'var(--accent2)' }}>
            {src} <strong>{count}</strong>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>All leads</div>
      {leads.map(l => (
        <LeadMiniRow key={l.id} lead={l} extra={<span style={{ fontSize: 11, color: 'var(--text3)', marginRight: 4, whiteSpace: 'nowrap' }}>{l.lastContact}</span>} />
      ))}
    </Modal>
  );
}

function HotLeadsModal({ leads, onClose }) {
  const hot = leads.filter(l => l.temperature === 'hot');
  return (
    <Modal title={`${hot.length} hot leads`} subtitle="Score ≥ 70 · Require immediate follow-up" onClose={onClose}>
      <div style={{ background: 'rgba(255,107,107,0.07)', border: '1px solid rgba(255,107,107,0.18)', borderRadius: 'var(--radius)', padding: '12px 14px', marginBottom: 18, fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>
        These leads have the highest close probability. Aim to respond within 24 hours — speed of response is the single biggest conversion factor at this stage.
      </div>
      {hot.map(l => (
        <LeadMiniRow key={l.id} lead={l}
          extra={
            <div style={{ textAlign: 'right', marginRight: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text3)' }}>Last contact</div>
              <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--hot)' }}>{l.lastContact}</div>
            </div>
          }
        />
      ))}
    </Modal>
  );
}

function AvgScoreModal({ leads, onClose }) {
  const avg = Math.round(leads.reduce((a, b) => a + (b.score || 0), 0) / leads.length);
  const buckets = [
    { label: 'Hot (70–100)', range: [70, 100], color: 'var(--hot)' },
    { label: 'Warm (45–69)', range: [45, 69], color: 'var(--warm)' },
    { label: 'Cold (0–44)', range: [0, 44], color: 'var(--cold)' },
  ];
  return (
    <Modal title={`Average score: ${avg}`} subtitle="Score distribution across all leads" onClose={onClose}>
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        {buckets.map(b => {
          const count = leads.filter(l => l.score >= b.range[0] && l.score <= b.range[1]).length;
          const pct = Math.round((count / leads.length) * 100);
          return (
            <div key={b.label} style={{ flex: 1, background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '14px 16px' }}>
              <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 4 }}>{b.label}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, color: b.color }}>{count}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)' }}>{pct}% of pipeline</div>
              <div style={{ marginTop: 8, height: 3, background: 'var(--bg4)', borderRadius: 99 }}>
                <div style={{ width: `${pct}%`, height: 3, borderRadius: 99, background: b.color }}></div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>All leads ranked by score</div>
      {[...leads].sort((a, b) => b.score - a.score).map(l => <LeadMiniRow key={l.id} lead={l} />)}
    </Modal>
  );
}

function SentModal({ queue, onClose }) {
  const sent = queue.filter(q => q.status === 'sent');
  const queued = queue.filter(q => q.status === 'queued');
  const byChannel = queue.reduce((acc, q) => { acc[q.channel] = (acc[q.channel] || 0) + 1; return acc; }, {});
  const channelColors = { email: 'var(--accent2)', whatsapp: 'var(--green)', sms: 'var(--pink)' };
  return (
    <Modal title={`${queue.length} messages this week`} subtitle={`${sent.length} sent · ${queued.length} queued`} onClose={onClose}>
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        {Object.entries(byChannel).map(([ch, count]) => (
          <div key={ch} style={{ flex: 1, background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '12px 14px' }}>
            <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 4, textTransform: 'capitalize' }}>{ch}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: channelColors[ch] || 'var(--text)' }}>{count}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Full message log</div>
      {queue.map((item, i) => (
        <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)', alignItems: 'flex-start' }}>
          <div style={{ minWidth: 42 }}>
            <div style={{ fontSize: 11, color: 'var(--text3)' }}>{item.sendTime}</div>
            <span className={`badge badge-${item.status}`} style={{ marginTop: 4, display: 'inline-block' }}>{item.status}</span>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{item.name} <span style={{ color: 'var(--text2)', fontWeight: 400 }}>· {item.co}</span></div>
            {item.subject && <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text)', marginTop: 2 }}>{item.subject}</div>}
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{item.preview}</div>
          </div>
          <span className={`badge badge-${item.channel}`} style={{ flexShrink: 0 }}>{item.channel}</span>
        </div>
      ))}
    </Modal>
  );
}

function PipelineFunnel({ leads }) {
  const stages = STAGE_ORDER.map(s => ({ stage: s, leads: leads.filter(l => l.stage === s) }));
  const max = Math.max(...stages.map(s => s.leads.length), 1);
  return (
    <div style={{ padding: '16px 20px' }}>
      {stages.map(({ stage, leads: sl }) => {
        const pct = Math.round((sl.length / max) * 100);
        return (
          <div key={stage} style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 5 }}>
              <span style={{ color: 'var(--text2)' }}>{stage}</span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: STAGE_COLORS[stage] }}>{sl.length}</span>
            </div>
            <div style={{ height: 7, background: 'var(--bg4)', borderRadius: 99 }}>
              <div style={{ width: `${pct}%`, height: 7, borderRadius: 99, background: STAGE_COLORS[stage], transition: 'width 0.5s ease' }}></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Dashboard() {
  const { leads: apiLeads, queue: apiQueue, connections } = useApp();
  const leads = apiLeads.length > 0 ? apiLeads : DEMO_LEADS;
  const queue = apiQueue.length > 0 ? apiQueue : DEMO_QUEUE;
  const [modal, setModal] = useState(null);

  const hot = leads.filter(l => l.temperature === 'hot').length;
  const avgScore = leads.length ? Math.round(leads.reduce((a, b) => a + (b.score || 0), 0) / leads.length) : 0;
  const sentCount = queue.filter(q => q.status === 'sent').length;

  const connStatus = [
    { label: 'Salesforce', ok: connections.salesforce, desc: 'Leads & activities' },
    { label: 'Gmail', ok: connections.gmail, desc: 'Email history' },
    { label: 'Outlook', ok: connections.outlook, desc: 'Email history' },
    { label: 'Apollo.io', ok: false, desc: 'Decision makers' },
    { label: 'WhatsApp', ok: false, desc: 'Messaging' },
  ];

  const stats = [
    { label: 'Total leads', val: leads.length, color: 'var(--accent2)', accent: 'accent', onClick: () => setModal('total'), hint: 'Click to see all leads' },
    { label: 'Hot leads', val: hot, color: 'var(--hot)', accent: 'hot', onClick: () => setModal('hot'), hint: 'Click to see hot leads' },
    { label: 'Avg. score', val: avgScore, color: scoreColor(avgScore), accent: 'warm', onClick: () => setModal('score'), hint: 'Click for score breakdown' },
    { label: 'Sent this week', val: sentCount, color: 'var(--green)', accent: 'green', onClick: () => setModal('sent'), hint: 'Click to see message log' },
  ];

  return (
    <div>
      {modal === 'total' && <TotalLeadsModal leads={leads} onClose={() => setModal(null)} />}
      {modal === 'hot' && <HotLeadsModal leads={leads} onClose={() => setModal(null)} />}
      {modal === 'score' && <AvgScoreModal leads={leads} onClose={() => setModal(null)} />}
      {modal === 'sent' && <SentModal queue={queue} onClose={() => setModal(null)} />}

      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-sub">Overview of your pipeline · click any metric card to drill down</div>
        </div>
      </div>

      <div className="page-body">
        <div className="stats-grid">
          {stats.map(s => (
            <div
              key={s.label}
              className={`stat-card ${s.accent}`}
              onClick={s.onClick}
              style={{ cursor: 'pointer' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border2)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.transform = ''; }}
            >
              <div className="stat-label">{s.label}</div>
              <div className="stat-val" style={{ color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 6 }}>↗ {s.hint}</div>
            </div>
          ))}
        </div>

        <div className="two-col" style={{ marginBottom: 24 }}>
          <div className="card">
            <div className="card-header"><span className="card-title">Pipeline funnel</span></div>
            <PipelineFunnel leads={leads} />
          </div>
          <div className="card">
            <div className="card-header">
              <span className="card-title">Today's automation log</span>
              <span style={{ fontSize: 11, color: 'var(--text3)' }}>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</span>
            </div>
            <div className="card-body">
              {MOCK_LOG.map((item, i) => (
                <div key={i} className="log-item">
                  <div className="log-time">{item.time}</div>
                  <div>
                    <div className="log-title">{item.title}</div>
                    <div className="log-detail">{item.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="two-col">
          <div className="card">
            <div className="card-header"><span className="card-title">Top leads by score</span></div>
            <div className="card-body">
              {[...leads].sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 6).map(l => (
                <LeadMiniRow key={l.id} lead={l}
                  extra={<span style={{ fontSize: 11, color: 'var(--text3)', marginRight: 6, whiteSpace: 'nowrap' }}>{l.source}</span>}
                />
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-header"><span className="card-title">Data sources</span></div>
            <div className="card-body">
              {connStatus.map(c => (
                <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 20px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: c.ok ? 'var(--green)' : 'var(--text3)', flexShrink: 0 }}></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{c.label}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text2)' }}>{c.desc}</div>
                  </div>
                  <span className={`badge ${c.ok ? 'badge-new' : 'badge-queued'}`}>{c.ok ? 'Connected' : 'Not set up'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
