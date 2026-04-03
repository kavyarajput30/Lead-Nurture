import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { automationAPI } from '../services/api';

// ─── Demo data ────────────────────────────────────────────────────────────────
const DEMO_QUEUE = [
  {
    id: 'q1', leadId: '1', name: 'Elena Torres', co: 'Stratum Inc.', email: 'elena@stratum.io',
    channel: 'email', subject: 'Checking in on the proposal',
    preview: 'Hi Elena, I wanted to follow up on the proposal we sent last week — do you have any questions?',
    status: 'queued', sendTime: '09:00', reason: 'Proposal sent 5 days ago, no reply',
    sentiment: 'neutral', sentimentScore: 52, closingProbability: 61,
    deliverability: 'good', readStatus: 'opened', readCount: 3, lastOpened: '2h ago',
    linkClicks: [{ url: 'https://deck.link/proposal', label: 'Proposal deck', clicks: 2, lastClick: '1h ago' }],
    lastEmailDate: '2025-04-01T08:00:00Z',
    aiSuggestion: "Elena has opened your proposal email 3 times but hasn't replied — she's likely evaluating. Reference the specific ROI numbers from your deck and propose a 20-min call to walk through any questions.",
    autoDeleted: false,
    lastExchangeDate: null,
  },
  {
    id: 'q2', leadId: '2', name: 'Diana Osei', co: 'BrightCo', email: 'diana@brightco.com',
    channel: 'whatsapp', subject: '', preview: 'Hey Diana, just a quick nudge — did you get a chance to look at those case studies?',
    status: 'auto-deleted', sendTime: '09:00', reason: 'Opened 3 emails, no reply',
    sentiment: 'positive', sentimentScore: 74, closingProbability: 78,
    deliverability: 'good', readStatus: 'replied', readCount: 1, lastOpened: 'Today',
    linkClicks: [],
    lastEmailDate: '2025-04-01T07:45:00Z',
    aiSuggestion: "Diana already replied this morning before your scheduled follow-up — this message was automatically removed. Her reply shows strong buying intent; move her to proposal stage.",
    autoDeleted: true,
    autoDeleteReason: 'Diana replied at 07:45 — follow-up no longer needed.',
    lastExchangeDate: '2025-04-01T07:45:00Z',
  },
  {
    id: 'q3', leadId: '3', name: 'Marcus Lee', co: 'NovaTech', email: 'mlee@novatech.io',
    channel: 'email', subject: 'A case study you might find useful',
    preview: 'Marcus, I thought this hardware automation case study might resonate with your team...',
    status: 'queued', sendTime: '12:30', reason: 'No contact in 12 days',
    sentiment: 'cold', sentimentScore: 28, closingProbability: 34,
    deliverability: 'risky', readStatus: 'unread', readCount: 0, lastOpened: 'Never',
    linkClicks: [],
    lastEmailDate: '2025-03-20T10:00:00Z',
    aiSuggestion: "Marcus hasn't engaged in 12 days. Avoid generic follow-ups — lead with a short case study that mirrors NovaTech's hardware sector. Keep it under 4 sentences and end with a single low-friction question.",
    autoDeleted: false,
    lastExchangeDate: null,
  },
  {
    id: 'q4', leadId: '4', name: 'Priya Nair', co: 'CloudBase', email: 'priya@cloudbase.dev',
    channel: 'email', subject: 'Demo invite — let\'s find a time',
    preview: 'Hi Priya, would love to set up that demo call you mentioned. Are you free this week?',
    status: 'sent', sendTime: '09:30', reason: 'Demo requested, not yet scheduled',
    sentiment: 'positive', sentimentScore: 80, closingProbability: 85,
    deliverability: 'excellent', readStatus: 'clicked', readCount: 2, lastOpened: '30m ago',
    linkClicks: [
      { url: 'https://cal.link/demo', label: 'Book a slot', clicks: 3, lastClick: '28m ago' },
      { url: 'https://docs.leadnurture.io/features', label: 'Feature overview', clicks: 1, lastClick: '1h ago' },
    ],
    lastEmailDate: '2025-04-01T09:30:00Z',
    aiSuggestion: "Priya clicked the booking link 3 times but hasn't booked yet — she may be comparing slots. Send a quick 2-line nudge with a direct Calendly link as the only CTA.",
    autoDeleted: false,
    lastExchangeDate: null,
  },
  {
    id: 'q5', leadId: '5', name: 'Sarah Kim', co: 'Apex Retail', email: 'sarah@apexretail.com',
    channel: 'email', subject: 'Welcome — let\'s explore what we can do',
    preview: 'Hi Sarah, thanks for reaching out via our website. I\'d love to learn more about your goals...',
    status: 'sent', sendTime: '09:30', reason: 'New inbound lead',
    sentiment: 'positive', sentimentScore: 66, closingProbability: 55,
    deliverability: 'excellent', readStatus: 'opened', readCount: 1, lastOpened: '1h ago',
    linkClicks: [],
    lastEmailDate: '2025-04-01T09:30:00Z',
    aiSuggestion: "Sarah opened within the hour — good engagement from a new inbound. Follow up in 24–48h if no reply, referencing her retail context and leading with a quick-win use case.",
    autoDeleted: false,
    lastExchangeDate: null,
  },
  {
    id: 'q6', leadId: '6', name: 'Tom Vega', co: 'Self-employed', email: 'tom@vegaconsult.io',
    channel: 'sms', subject: '', preview: 'Hey Tom, it\'s been a while — still exploring options?',
    status: 'queued', sendTime: '15:30', reason: 'No engagement in 30 days',
    sentiment: 'cold', sentimentScore: 18, closingProbability: 21,
    deliverability: 'unknown', readStatus: 'unread', readCount: 0, lastOpened: 'Never',
    linkClicks: [],
    lastEmailDate: '2025-03-01T12:00:00Z',
    aiSuggestion: "Tom has gone dark for 30 days. This might be a re-engagement or breakup message scenario. Consider a simple 'still relevant?' one-liner — if no response within 5 days, mark as lost.",
    autoDeleted: false,
    lastExchangeDate: null,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function sentimentLabel(s) {
  if (s === 'positive') return { label: 'Positive', color: 'var(--green)', bg: 'var(--green-bg)' };
  if (s === 'neutral')  return { label: 'Neutral',  color: 'var(--warm)',  bg: 'var(--warm-bg)'  };
  return                       { label: 'Cold',     color: 'var(--cold)',  bg: 'var(--cold-bg)'  };
}
function deliverabilityLabel(d) {
  if (d === 'excellent') return { label: 'Excellent', color: 'var(--green)', dot: '#4ade80' };
  if (d === 'good')      return { label: 'Good',      color: 'var(--accent2)', dot: '#9d91fb' };
  if (d === 'risky')     return { label: 'Risky',     color: 'var(--warm)',  dot: '#f5a623' };
  return                        { label: 'Unknown',   color: 'var(--text3)', dot: '#5a5a70' };
}
function readStatusLabel(r) {
  if (r === 'clicked')  return { label: 'Link clicked', color: 'var(--accent2)', icon: '↗' };
  if (r === 'replied')  return { label: 'Replied',       color: 'var(--green)',   icon: '↩' };
  if (r === 'opened')   return { label: 'Opened',        color: 'var(--warm)',    icon: '◉' };
  return                       { label: 'Unread',        color: 'var(--text3)',   icon: '○' };
}
function probColor(p) {
  if (p >= 70) return 'var(--green)';
  if (p >= 45) return 'var(--warm)';
  return 'var(--hot)';
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function ProbBar({ value }) {
  const color = probColor(value);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 4, background: 'var(--bg4)', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{ width: `${value}%`, height: '100%', background: color, borderRadius: 99, transition: 'width 0.6s ease' }} />
      </div>
      <span style={{ fontSize: 11.5, fontWeight: 600, color, minWidth: 30 }}>{value}%</span>
    </div>
  );
}

function SentimentRing({ score }) {
  const r = 16;
  const circ = 2 * Math.PI * r;
  const s = sentimentLabel(score >= 60 ? 'positive' : score >= 40 ? 'neutral' : 'cold');
  const fill = (score / 100) * circ;
  return (
    <svg width="40" height="40" style={{ transform: 'rotate(-90deg)' }}>
      <circle cx="20" cy="20" r={r} fill="none" stroke="var(--bg4)" strokeWidth="3" />
      <circle cx="20" cy="20" r={r} fill="none" stroke={s.color} strokeWidth="3"
        strokeDasharray={`${fill} ${circ}`} strokeLinecap="round" />
      <text x="20" y="25" textAnchor="middle" fill={s.color} fontSize="9" fontWeight="700"
        style={{ transform: 'rotate(90deg) translate(0, -40px)', fontFamily: 'inherit' }}>
        {score}
      </text>
    </svg>
  );
}

function AISuggestionBox({ text, loading }) {
  if (loading) {
    return (
      <div style={{ background: 'var(--accent-bg)', border: '1px solid var(--accent-border)', borderRadius: 10, padding: '10px 14px', display: 'flex', gap: 8, alignItems: 'center' }}>
        <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block', fontSize: 12 }}>⊛</span>
        <span style={{ fontSize: 12, color: 'var(--text3)' }}>Analysing conversation…</span>
      </div>
    );
  }
  return (
    <div style={{ background: 'var(--accent-bg)', border: '1px solid var(--accent-border)', borderRadius: 10, padding: '10px 14px' }}>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 5 }}>
        <span style={{ fontSize: 11, color: 'var(--accent2)', fontWeight: 700, letterSpacing: '0.05em' }}>✦ AI SUGGESTION</span>
      </div>
      <p style={{ fontSize: 12.5, color: 'var(--text2)', lineHeight: 1.65, margin: 0 }}>{text}</p>
    </div>
  );
}

function LinkTrackingRow({ links }) {
  if (!links.length) return (
    <div style={{ fontSize: 12, color: 'var(--text3)', fontStyle: 'italic' }}>No links tracked</div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {links.map((l, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg4)', borderRadius: 8, padding: '6px 10px' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text)' }}>↗ {l.label}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1 }}>{l.url}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent2)' }}>{l.clicks}×</div>
            <div style={{ fontSize: 11, color: 'var(--text3)' }}>{l.lastClick}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Expanded detail panel ─────────────────────────────────────────────────────
function QueueItemDetail({ item, onDelete, onEdit }) {
  const sLabel = sentimentLabel(item.sentiment);
  const dLabel = deliverabilityLabel(item.deliverability);
  const rLabel = readStatusLabel(item.readStatus);

  return (
    <div style={{ background: 'var(--bg3)', borderRadius: '0 0 10px 10px', borderTop: '1px solid var(--border)', padding: '16px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
      {/* Left col */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <AISuggestionBox text={item.aiSuggestion} />

        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', letterSpacing: '0.06em', marginBottom: 8 }}>EMAIL METRICS</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {/* Read status */}
            <div style={{ background: 'var(--bg4)', borderRadius: 8, padding: '8px 10px' }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 3 }}>Read status</div>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: rLabel.color }}>
                {rLabel.icon} {rLabel.label}
              </div>
              {item.readCount > 0 && (
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{item.readCount}× · last {item.lastOpened}</div>
              )}
            </div>
            {/* Deliverability */}
            <div style={{ background: 'var(--bg4)', borderRadius: 8, padding: '8px 10px' }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 3 }}>Deliverability</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: dLabel.dot, flexShrink: 0 }} />
                <span style={{ fontSize: 12.5, fontWeight: 600, color: dLabel.color }}>{dLabel.label}</span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', letterSpacing: '0.06em', marginBottom: 8 }}>LINK TRACKING</div>
          <LinkTrackingRow links={item.linkClicks} />
        </div>
      </div>

      {/* Right col */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {/* Sentiment */}
          <div style={{ background: 'var(--bg4)', borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8 }}>Customer sentiment</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <SentimentRing score={item.sentimentScore} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: sLabel.color }}>{sLabel.label}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>Score {item.sentimentScore}/100</div>
              </div>
            </div>
          </div>
          {/* Closing probability */}
          <div style={{ background: 'var(--bg4)', borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8 }}>Closing probability</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: probColor(item.closingProbability), fontFamily: 'var(--font-display)', letterSpacing: '-0.03em', marginBottom: 6 }}>
              {item.closingProbability}%
            </div>
            <ProbBar value={item.closingProbability} />
          </div>
        </div>

        <div style={{ background: 'var(--bg4)', borderRadius: 10, padding: '12px 14px' }}>
          <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8 }}>Email preview</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.65 }}>{item.preview}</div>
          {item.subject && (
            <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border)', fontSize: 11.5, color: 'var(--text3)' }}>
              Subject: <span style={{ color: 'var(--text2)', fontStyle: 'italic' }}>{item.subject}</span>
            </div>
          )}
        </div>

        {item.autoDeleted ? (
          <div style={{ background: 'rgba(255,107,107,0.07)', border: '1px solid rgba(255,107,107,0.2)', borderRadius: 10, padding: '10px 14px' }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--hot)', marginBottom: 3 }}>⚡ Auto-removed</div>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>{item.autoDeleteReason}</div>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
            <button className="btn btn-secondary" style={{ fontSize: 12, flex: 1 }} onClick={() => onEdit(item)}>✏ Edit draft</button>
            <button className="btn btn-ghost" style={{ fontSize: 12, flex: 1, color: 'var(--hot)', borderColor: 'rgba(255,107,107,0.2)' }} onClick={() => onDelete(item.id)}>✕ Remove</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Queue row ─────────────────────────────────────────────────────────────────
function QueueRow({ item, expanded, onToggle, onDelete, onEdit }) {
  const rLabel = readStatusLabel(item.readStatus);
  const dLabel = deliverabilityLabel(item.deliverability);
  const sLabel = sentimentLabel(item.sentiment);

  const statusStyles = {
    queued:       { bg: 'var(--warm-bg)',  color: 'var(--warm)',   label: 'Queued' },
    sent:         { bg: 'var(--green-bg)', color: 'var(--green)',  label: 'Sent'   },
    'auto-deleted': { bg: 'rgba(255,107,107,0.08)', color: 'var(--hot)', label: 'Auto-removed' },
  };
  const st = statusStyles[item.status] || statusStyles.queued;

  return (
    <div style={{ borderBottom: '1px solid var(--border)' }}>
      {/* Main row */}
      <div
        className="queue-item"
        style={{ cursor: 'pointer', transition: 'background 0.15s', background: expanded ? 'var(--bg3)' : 'transparent' }}
        onClick={onToggle}
      >
        {/* Time + status */}
        <div style={{ minWidth: 52 }}>
          <div className="queue-time">{item.sendTime}</div>
          <span style={{ display: 'inline-block', marginTop: 5, fontSize: 11, fontWeight: 600, padding: '2px 7px', borderRadius: 99, background: st.bg, color: st.color }}>
            {st.label}
          </span>
        </div>

        {/* Body */}
        <div className="queue-body" style={{ flex: 1 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="queue-name">{item.name}</span>
            <span className="queue-co">· {item.co}</span>
            {/* Inline chips */}
            <span style={{ fontSize: 10.5, fontWeight: 600, padding: '1px 7px', borderRadius: 99, background: sLabel.bg, color: sLabel.color }}>{sLabel.label}</span>
            <span style={{ fontSize: 10.5, color: rLabel.color }}>{rLabel.icon} {rLabel.label}</span>
          </div>
          {item.subject && <div className="queue-subj">{item.subject}</div>}
          <div className="queue-preview">{item.preview}</div>
          <div className="queue-meta">
            <span style={{ fontSize: 11, color: 'var(--text3)' }}>via</span>
            <span className={`badge badge-${item.channel}`}>{item.channel}</span>
            {item.reason && <span style={{ fontSize: 11, color: 'var(--text3)' }}>· {item.reason}</span>}
            {item.linkClicks.length > 0 && (
              <span style={{ fontSize: 11, color: 'var(--accent2)' }}>· {item.linkClicks.reduce((a, l) => a + l.clicks, 0)} link clicks</span>
            )}
          </div>
        </div>

        {/* Right column: closing prob + deliverability + chevron */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5, minWidth: 90 }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: probColor(item.closingProbability), fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
            {item.closingProbability}%
          </div>
          <div style={{ fontSize: 10.5, color: 'var(--text3)' }}>close prob.</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: dLabel.dot }} />
            <span style={{ fontSize: 10.5, color: dLabel.color }}>{dLabel.label}</span>
          </div>
        </div>

        {/* Expand arrow */}
        <div style={{ fontSize: 12, color: 'var(--text3)', paddingTop: 4, transition: 'transform 0.2s', transform: expanded ? 'rotate(180deg)' : 'none', marginLeft: 8, userSelect: 'none' }}>▼</div>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <QueueItemDetail item={item} onDelete={onDelete} onEdit={onEdit} />
      )}
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────
export default function Queue() {
  const { queue: apiQueue, setQueue, leads } = useApp();
  const [localQueue, setLocalQueue] = useState(DEMO_QUEUE);
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [building, setBuilding] = useState(false);
  const [autoDeleteLog, setAutoDeleteLog] = useState([
    { name: 'Diana Osei', reason: 'Replied at 07:45 before scheduled send time', time: '07:45' }
  ]);
  const [showAutoLog, setShowAutoLog] = useState(false);

  const queue = apiQueue.length > 0 ? apiQueue : localQueue;
  const setQ = apiQueue.length > 0 ? setQueue : setLocalQueue;

  // Counts
  const total = queue.length;
  const queued = queue.filter(q => q.status === 'queued').length;
  const sent = queue.filter(q => q.status === 'sent').length;
  const autoDeleted = queue.filter(q => q.status === 'auto-deleted').length;
  const avgProb = Math.round(queue.filter(q => q.status !== 'auto-deleted').reduce((a, b) => a + b.closingProbability, 0) / (total - autoDeleted || 1));

  const filtered = queue.filter(item => {
    if (filter === 'all') return true;
    if (filter === 'queued') return item.status === 'queued';
    if (filter === 'sent') return item.status === 'sent';
    if (filter === 'auto-deleted') return item.status === 'auto-deleted';
    if (filter === 'hot') return item.closingProbability >= 70;
    return true;
  });

  async function buildQueue() {
    setBuilding(true);
    try {
      const res = await automationAPI.runQueue({ leads });
      if (res.queue?.length > 0) setQ(res.queue);
      else alert('Queue rebuilt — ' + (res.count || 0) + ' messages queued.');
    } catch (err) {
      alert('Queue build failed: ' + err.message);
    } finally {
      setBuilding(false);
    }
  }

  function handleDelete(id) {
    setQ(prev => prev.filter(i => i.id !== id));
  }

  function handleEdit(item) {
    alert(`Opening editor for ${item.name}'s message…`);
  }

  const FILTERS = [
    { id: 'all', label: `All (${total})` },
    { id: 'queued', label: `Queued (${queued})` },
    { id: 'sent', label: `Sent (${sent})` },
    { id: 'auto-deleted', label: `Auto-removed (${autoDeleted})` },
    { id: 'hot', label: '🔥 High probability' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Follow-up queue</div>
          <div className="page-sub">{queued} queued · {sent} sent today · {autoDeleted} auto-removed</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {autoDeleted > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={() => setShowAutoLog(v => !v)}
              style={{ color: 'var(--hot)', borderColor: 'rgba(255,107,107,0.25)' }}>
              ⚡ {autoDeleted} auto-removed
            </button>
          )}
          <button className="btn btn-secondary" onClick={buildQueue} disabled={building}>
            {building ? '⊛ Rebuilding…' : '⊛ Rebuild queue'}
          </button>
        </div>
      </div>

      <div className="page-body">

        {/* Auto-delete alert */}
        {showAutoLog && (
          <div style={{ background: 'rgba(255,107,107,0.06)', border: '1px solid rgba(255,107,107,0.18)', borderRadius: 12, padding: '14px 18px', marginBottom: 20 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--hot)', marginBottom: 10 }}>
              ⚡ Auto-removal log — messages cancelled because a reply was already received
            </div>
            {autoDeleteLog.map((log, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: 12.5, color: 'var(--text2)' }}>
                <span style={{ color: 'var(--text3)', minWidth: 36 }}>{log.time}</span>
                <span style={{ fontWeight: 500, color: 'var(--text)' }}>{log.name}</span>
                <span>{log.reason}</span>
              </div>
            ))}
          </div>
        )}

        {/* Stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 24 }}>
          {[
            { label: 'Queued', val: queued,  color: 'var(--warm)'  },
            { label: 'Sent today', val: sent, color: 'var(--green)' },
            { label: 'Auto-removed', val: autoDeleted, color: 'var(--hot)' },
            { label: 'Avg close prob', val: `${avgProb}%`, color: probColor(avgProb) },
            { label: 'Next batch', val: '12:30', color: 'var(--text)' },
          ].map((s, i) => (
            <div className="stat-card" key={i}>
              <div className="stat-label">{s.label}</div>
              <div className="stat-val" style={{ color: s.color }}>{s.val}</div>
            </div>
          ))}
        </div>

        {/* Filter chips */}
        <div className="filter-row" style={{ marginBottom: 16 }}>
          {FILTERS.map(f => (
            <button key={f.id} className={`chip ${filter === f.id ? 'active' : ''}`} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>

        {/* Queue list */}
        <div className="card" style={{ overflow: 'hidden' }}>
          <div className="card-header">
            <span className="card-title">Today's queue</span>
            <span style={{ fontSize: 12, color: 'var(--text3)' }}>Click any row to expand AI insights · Auto-removes if email exchanged before send time</span>
          </div>
          <div>
            {filtered.length === 0 && (
              <div className="empty">No items match this filter.</div>
            )}
            {filtered.map(item => (
              <QueueRow
                key={item.id}
                item={item}
                expanded={expandedId === item.id}
                onToggle={() => setExpandedId(expandedId === item.id ? null : item.id)}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))}
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 20, marginTop: 16, flexWrap: 'wrap' }}>
          {[
            { icon: '✦', label: 'AI suggestion based on last email conversation', color: 'var(--accent2)' },
            { icon: '⚡', label: 'Auto-deleted if email already exchanged before scheduled time', color: 'var(--hot)' },
            { icon: '↗', label: 'Link click tracking with per-URL counts', color: 'var(--text3)' },
          ].map((l, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--text3)' }}>
              <span style={{ color: l.color }}>{l.icon}</span> {l.label}
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .queue-item:hover { background: var(--bg3) !important; }
      `}</style>
    </div>
  );
}