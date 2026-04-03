import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { leadsAPI, aiAPI } from '../services/api';

function scoreColor(s) { return s >= 70 ? 'var(--hot)' : s >= 45 ? 'var(--warm)' : 'var(--cold)'; }
function initials(name = '') { return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(); }
const AV = [['rgba(124,109,250,0.18)','#9d91fb'],['rgba(255,107,107,0.15)','#ff6b6b'],['rgba(74,222,128,0.15)','#4ade80'],['rgba(245,166,35,0.15)','#f5a623'],['rgba(244,114,182,0.15)','#f472b6'],['rgba(91,156,246,0.15)','#5b9cf6']];
function avatarColor(name = '') { return AV[name.charCodeAt(0) % AV.length]; }

// ── Demo data ─────────────────────────────────────────────────────────────────
const DEMO_LEADS = [
  {
    id: '1', name: 'Elena Torres', company: 'Stratum Inc.', industry: 'SaaS', stage: 'Proposal',
    source: 'Outbound', score: 91, temperature: 'hot', email: 'elena@stratum.io', phone: '+44 7700 900111',
    company_info: {
      website: 'stratum.io', location: 'London, UK', employees: '51–200',
      crm: 'Salesforce', telephony: 'RingCentral', texting: 'Intercom',
      tech_stack: ['Salesforce', 'RingCentral', 'Intercom', 'Slack', 'HubSpot'],
      pain_points: ['Manual sales follow-up taking too long', 'Low email open rates', 'No visibility into lead engagement'],
      case_study: { title: 'How TechCorp 3× their demo-to-close rate', relevance: 'Similar SaaS company, same Salesforce stack, struggled with same follow-up latency problem.' },
    },
    emailHistory: [
      { dir: 'You → Elena, 5 days ago', subj: 'Proposal follow-up', snip: 'Hi Elena, just checking in on the proposal we sent over last week...' },
      { dir: 'Elena → You, 8 days ago', subj: 'Re: Demo recap', snip: 'Thanks for the demo, really impressive. Can you send over pricing details?' },
      { dir: 'You → Elena, 10 days ago', subj: 'Demo recap + next steps', snip: 'Great speaking with you today. As discussed I\'ve attached the full deck...' }
    ],
    dms: [{ name: 'Carlos Mendez', title: 'CEO', src: 'Apollo' }, { name: 'Rachel Ford', title: 'CFO', src: 'Apollo' }],
    suggested_email: null,
  },
  {
    id: '2', name: 'Diana Osei', company: 'BrightCo', industry: 'Marketing', stage: 'Engaged',
    source: 'Referral', score: 78, temperature: 'hot', email: 'diana@brightco.com', phone: '+44 7700 900222',
    company_info: {
      website: 'brightco.com', location: 'Manchester, UK', employees: '11–50',
      crm: 'HubSpot', telephony: 'Aircall', texting: 'ActiveCampaign',
      tech_stack: ['HubSpot', 'Aircall', 'ActiveCampaign', 'Zapier', 'Notion'],
      pain_points: ['Inconsistent outreach cadence', 'Team not following up with warm leads', 'Reporting gaps in campaign ROI'],
      case_study: { title: 'Marketing agency 2× pipeline in 90 days', relevance: 'HubSpot shop of similar size — they solved the same cadence consistency problem.' },
    },
    emailHistory: [
      { dir: 'You → Diana, 3 days ago', subj: 'Resources for your Q3 evaluation', snip: 'Diana, I wanted to share a couple of case studies that are directly relevant...' },
      { dir: 'You → Diana, 9 days ago', subj: 'Following up on our call', snip: 'Great chatting last week. As promised here\'s the onboarding overview...' },
      { dir: 'Diana → You, 11 days ago', subj: 'Re: Introduction', snip: 'Hi, yes happy to learn more. What does onboarding look like for a team our size?' }
    ],
    dms: [{ name: 'Samuel Osei', title: 'COO', src: 'Apollo' }, { name: 'Nina Clarke', title: 'Head of Growth', src: 'Salesforce' }],
    suggested_email: null,
  },
  {
    id: '3', name: 'Ryan Patel', company: 'Greenway', industry: 'CleanTech', stage: 'Engaged',
    source: 'Inbound', score: 74, temperature: 'hot', email: 'ryan@greenway.io', phone: '+44 7700 900333',
    company_info: {
      website: 'greenway.io', location: 'Bristol, UK', employees: '51–200',
      crm: 'Pipedrive', telephony: 'Dialpad', texting: 'Twilio',
      tech_stack: ['Pipedrive', 'Dialpad', 'Twilio', 'Greenhouse', 'Jira'],
      pain_points: ['Field teams not captured in CRM', 'Project handoffs losing customer context', 'Pricing communication inconsistent'],
      case_study: { title: 'CleanTech firm closes £2M contract using AI nurturing', relevance: 'Pipedrive shop in same sector — pricing communication was their #1 pain too.' },
    },
    emailHistory: [
      { dir: 'You → Ryan, 4 days ago', subj: 'Post-demo follow-up', snip: 'Ryan, great session yesterday. Attaching the pricing sheet you asked about...' }
    ],
    dms: [{ name: 'Arjun Singh', title: 'CTO', src: 'Apollo' }],
    suggested_email: null,
  },
  {
    id: '4', name: 'Priya Nair', company: 'CloudBase', industry: 'SaaS', stage: 'Contacted',
    source: 'LinkedIn', score: 68, temperature: 'warm', email: 'priya.niar@cloudbase.dev', phone: '+44 7700 900444',
    company_info: {
      website: 'cloudbase.dev', location: 'Edinburgh, UK', employees: '11–50',
      crm: 'Zoho CRM', telephony: 'JustCall', texting: 'Intercom',
      tech_stack: ['Zoho CRM', 'JustCall', 'Intercom', 'Linear', 'Figma'],
      pain_points: ['Too many tools, no single source of truth', 'Sales & CS teams not aligned on lead status', 'Manual reporting eating team time'],
      case_study: { title: 'Dev-tools startup unified their stack in 60 days', relevance: 'Zoho shop that migrated — their tool sprawl problem matches exactly.' },
    },
    emailHistory: [
      { dir: 'You → Priya, 7 days ago', subj: 'Following up from LinkedIn', snip: 'Hi Priya, you mentioned interest in our enterprise tier...' },
      { dir: 'Priya → You, 9 days ago', subj: 'Re: Connection', snip: 'Hi, yes I saw your post. Would love a quick demo call to see if it fits.' }
    ],
    dms: [{ name: 'Alex Chen', title: 'CTO', src: 'Apollo' }],
    suggested_email: 'priya.nair@cloudbase.dev',
  },
  {
    id: '5', name: 'Marcus Lee', company: 'NovaTech', industry: 'Hardware', stage: 'Contacted',
    source: 'Event', score: 64, temperature: 'warm', email: 'marcus@novatech.com', phone: '+44 7700 900555',
    company_info: {
      website: 'novatech.com', location: 'Birmingham, UK', employees: '201–500',
      crm: 'Salesforce', telephony: 'Cisco Webex', texting: 'Twilio',
      tech_stack: ['Salesforce', 'Cisco Webex', 'Twilio', 'SAP', 'Jira'],
      pain_points: ['Long B2B sales cycles with poor mid-funnel visibility', 'Field sales not logging activity in CRM', 'No automated follow-up after trade events'],
      case_study: { title: 'Hardware company shortens 6-month sales cycle to 90 days', relevance: 'Same Salesforce + trade-event sourcing model. Automated event follow-up was the key.' },
    },
    emailHistory: [
      { dir: 'You → Marcus, 12 days ago', subj: 'Great meeting at DevSummit', snip: 'Marcus, really enjoyed our conversation. Following up as promised...' },
      { dir: 'Marcus → You, 14 days ago', subj: 'Re: DevSummit', snip: 'Thanks for stopping by. Send me some info and I\'ll share with the team.' }
    ],
    dms: [{ name: 'Priya Sharma', title: 'VP Engineering', src: 'Apollo' }],
    suggested_email: null,
  },
  {
    id: '6', name: 'Sarah Kim', company: 'Apex Retail', industry: 'Retail', stage: 'New',
    source: 'Website', score: 45, temperature: 'warm', email: 'sarah@apexretail.com', phone: '+44 7700 900666',
    company_info: {
      website: 'apexretail.com', location: 'Leeds, UK', employees: '51–200',
      crm: 'Zoho CRM', telephony: 'None detected', texting: 'Klaviyo',
      tech_stack: ['Zoho CRM', 'Klaviyo', 'Shopify', 'Meta Ads', 'Google Analytics'],
      pain_points: ['Post-purchase customer engagement is low', 'Manual loyalty workflows', 'No B2B outreach automation'],
      case_study: { title: 'Retail chain automates B2B follow-up, adds £400k ARR', relevance: 'Zoho + Shopify stack — their customer retention gap mirrors this one.' },
    },
    emailHistory: [
      { dir: 'Inbound, 1 day ago', subj: 'Website enquiry form', snip: 'We are looking for a solution to automate our customer outreach process...' }
    ],
    dms: [{ name: 'James Park', title: 'Director of Ops', src: 'Apollo' }],
    suggested_email: null,
  },
  {
    id: '7', name: 'Tom Vega', company: 'Self-employed', industry: 'Consulting', stage: 'New',
    source: 'Referral', score: 22, temperature: 'cold', email: 'tom@vegaconsults.com', phone: '+44 7700 900777',
    company_info: {
      website: 'vegaconsults.com', location: 'Remote', employees: '1',
      crm: 'None', telephony: 'None', texting: 'None',
      tech_stack: ['Notion', 'Gmail', 'Calendly', 'Stripe'],
      pain_points: ['No system for managing prospects', 'Losing track of warm leads', 'All follow-up manual'],
      case_study: { title: 'Solo consultant 3× their client base using automated nurture', relevance: 'No CRM, Gmail-native — identical stack and problem set.' },
    },
    emailHistory: [
      { dir: 'You → Tom, 31 days ago', subj: 'Introduction', snip: 'Hi Tom, David mentioned you might be interested in our tools for consultants...' }
    ],
    dms: [],
    suggested_email: null,
  },
];

// ── Sentiment analyser (simple rule-based, replace with AI call in prod) ──────
function analyseSentiment(emailHistory) {
  const positive = ['impressive', 'great', 'love', 'yes', 'happy', 'interested', 'looking forward', 'sounds good', 'perfect'];
  const negative = ['not sure', 'maybe later', 'too expensive', 'not a priority', 'busy', 'no budget'];
  const allText = emailHistory.map(e => (e.snip || e.snippet || '')).join(' ').toLowerCase();
  const posHits = positive.filter(w => allText.includes(w)).length;
  const negHits = negative.filter(w => allText.includes(w)).length;
  if (posHits > negHits) return { label: 'Positive', color: 'var(--green)', bg: 'rgba(74,222,128,0.1)', note: 'Customer language signals genuine interest and openness.' };
  if (negHits > posHits) return { label: 'Cautious', color: 'var(--warm)', bg: 'rgba(245,166,35,0.1)', note: 'Some hesitation detected. Address objections directly.' };
  return { label: 'Neutral', color: 'var(--cold)', bg: 'rgba(91,156,246,0.1)', note: 'No strong signals yet. Focus on value-led messaging.' };
}

function closureProbability(lead) {
  if (lead.score >= 85) return { pct: 78, label: 'High', color: 'var(--green)' };
  if (lead.score >= 70) return { pct: 55, label: 'Moderate–High', color: 'var(--warm)' };
  if (lead.score >= 50) return { pct: 35, label: 'Moderate', color: 'var(--warm)' };
  if (lead.score >= 35) return { pct: 18, label: 'Low–Moderate', color: 'var(--cold)' };
  return { pct: 8, label: 'Low', color: 'var(--hot)' };
}

// ── AI insight panel (per-lead expand) ───────────────────────────────────────
function AIInsightPanel({ lead, onDraftMessage, onNextAction }) {
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const sentiment = analyseSentiment(lead.emailHistory || []);
  const closure = closureProbability(lead);

  async function fetchNextAction() {
    if (aiData) return;
    setLoading(true);
    try {
      const res = await aiAPI.nextAction({ lead, emailHistory: lead.emailHistory || [] });
      setAiData(res.action);
    } catch {
      setAiData({ action: 'Send a personalised follow-up referencing your last interaction.', reason: 'AI unavailable — connect Anthropic API key.', channel: 'email', urgency: 'medium' });
    }
    setLoading(false);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div style={{ background: sentiment.bg, border: `1px solid ${sentiment.color}33`, borderRadius: 'var(--radius)', padding: '12px 14px' }}>
          <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Sentiment</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: sentiment.color, marginBottom: 3 }}>{sentiment.label}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text2)', lineHeight: 1.5 }}>{sentiment.note}</div>
        </div>
        <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '12px 14px' }}>
          <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Closure probability</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: closure.color, marginBottom: 4 }}>{closure.pct}% · {closure.label}</div>
          <div style={{ height: 4, background: 'var(--bg4)', borderRadius: 99 }}>
            <div style={{ width: `${closure.pct}%`, height: 4, borderRadius: 99, background: closure.color }}></div>
          </div>
        </div>
      </div>

      {aiData && (
        <div style={{ background: 'var(--accent-bg)', border: '1px solid var(--accent-border)', borderRadius: 'var(--radius)', padding: '12px 14px' }}>
          <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>AI next action</div>
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)', marginBottom: 3 }}>{aiData.action}</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>{aiData.reason}</div>
          <div style={{ marginTop: 6, display: 'flex', gap: 6, alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: 'var(--text3)' }}>Suggested channel:</span>
            <span className={`badge badge-${aiData.channel === 'call' ? 'email' : aiData.channel || 'email'}`}>{aiData.channel || 'email'}</span>
            {aiData.urgency && <span style={{ fontSize: 11, color: aiData.urgency === 'high' ? 'var(--hot)' : aiData.urgency === 'medium' ? 'var(--warm)' : 'var(--cold)' }}>· {aiData.urgency} urgency</span>}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="btn btn-primary btn-sm" onClick={() => onDraftMessage(lead)}>✦ Draft message</button>
        <button className="btn btn-secondary btn-sm" onClick={() => { fetchNextAction(); onNextAction && onNextAction(); }}>
          {loading ? 'Thinking...' : '⟡ Get next action'}
        </button>
      </div>
    </div>
  );
}

// ── Company intelligence panel ────────────────────────────────────────────────
function CompanyIntelPanel({ lead }) {
  const ci = lead.company_info;
  if (!ci) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '12px 14px' }}>
        <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Company details</div>
        {[
          ['Website', ci.website ? <a href={`https://${ci.website}`} target="_blank" rel="noreferrer" style={{ color: 'var(--accent2)', textDecoration: 'none' }}>{ci.website}</a> : '—'],
          ['Location', ci.location],
          ['Employees', ci.employees],
        ].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text2)' }}>{k}</span>
            <span style={{ color: 'var(--text)', fontWeight: 500 }}>{v}</span>
          </div>
        ))}
      </div>

      <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '12px 14px' }}>
        <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Tech stack detected</div>
        {[
          ['CRM', ci.crm],
          ['Telephony', ci.telephony],
          ['Messaging/SMS', ci.texting],
        ].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text2)' }}>{k}</span>
            <span style={{ color: v === 'Salesforce' || v === 'HubSpot' ? 'var(--accent2)' : 'var(--text)', fontWeight: 500 }}>{v}</span>
          </div>
        ))}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
          {ci.tech_stack.map(t => (
            <span key={t} style={{ fontSize: 11, background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 99, padding: '2px 9px', color: 'var(--text2)' }}>{t}</span>
          ))}
        </div>
      </div>

      <div style={{ background: 'rgba(255,107,107,0.07)', border: '1px solid rgba(255,107,107,0.15)', borderRadius: 'var(--radius)', padding: '12px 14px' }}>
        <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Industry pain points</div>
        {ci.pain_points.map((p, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, padding: '4px 0', fontSize: 12.5, borderBottom: '1px solid rgba(255,107,107,0.1)' }}>
            <span style={{ color: 'var(--hot)', flexShrink: 0 }}>▸</span>
            <span style={{ color: 'var(--text2)' }}>{p}</span>
          </div>
        ))}
      </div>

      {ci.case_study && (
        <div style={{ background: 'var(--accent-bg)', border: '1px solid var(--accent-border)', borderRadius: 'var(--radius)', padding: '12px 14px' }}>
          <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Relevant case study</div>
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--accent2)', marginBottom: 4 }}>{ci.case_study.title}</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>{ci.case_study.relevance}</div>
          <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }}>Use in next message ↗</button>
        </div>
      )}
    </div>
  );
}

// ── Main Leads page ───────────────────────────────────────────────────────────
export default function LeadsPage() {
  const { leads: apiLeads, leadsLoading, setActiveTab } = useApp();
  const [filter, setFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  const [activeInnerTab, setActiveInnerTab] = useState({});
  const [detailCache, setDetailCache] = useState({});
  const [loadingDetail, setLoadingDetail] = useState(null);

  const leads = apiLeads.length > 0 ? apiLeads : DEMO_LEADS;
  const filtered = filter === 'all' ? leads : leads.filter(l => l.temperature === filter);

  async function toggleLead(lead) {
    if (expandedId === lead.id) { setExpandedId(null); return; }
    setExpandedId(lead.id);
    if (!detailCache[lead.id] && apiLeads.length > 0) {
      setLoadingDetail(lead.id);
      try {
        const data = await leadsAPI.getOne(lead.id);
        setDetailCache(c => ({ ...c, [lead.id]: data }));
      } catch {}
      setLoadingDetail(null);
    }
  }

  function getInnerTab(id) { return activeInnerTab[id] || 'intel'; }
  function setInnerTab(id, tab) { setActiveInnerTab(p => ({ ...p, [id]: tab })); }

  function getDetail(lead) {
    return detailCache[lead.id] || { lead, emailHistory: lead.emailHistory || [], decisionMakers: lead.dms || [] };
  }

  function handleDraftMessage(lead) {
    setActiveTab('compose');
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Leads & decision makers</div>
          <div className="page-sub">{leads.length} leads · click any row to expand full intelligence</div>
        </div>
      </div>

      <div className="page-body">
        <div className="filter-row" style={{ marginBottom: 16 }}>
          {['all','hot','warm','cold'].map(f => (
            <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span style={{ marginLeft: 5, opacity: 0.6 }}>
                {f === 'all' ? leads.length : leads.filter(l => l.temperature === f).length}
              </span>
            </button>
          ))}
        </div>

        {leadsLoading && <div className="loading">Loading leads from Salesforce...</div>}

        <div className="card">
          <div className="card-body">
            {filtered.map(lead => {
              const [bg, tc] = avatarColor(lead.name);
              const detail = getDetail(lead);
              const isExpanded = expandedId === lead.id;
              const innerTab = getInnerTab(lead.id);

              return (
                <React.Fragment key={lead.id}>
                  <div className={`lead-row ${isExpanded ? 'expanded' : ''}`} onClick={() => toggleLead(lead)}>
                    <div className="avatar" style={{ background: bg, color: tc }}>{initials(lead.name)}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="lead-name">{lead.name}</div>
                      <div className="lead-meta">{lead.company} · {lead.stage || lead.status} · {lead.industry}</div>
                    </div>
                    {lead.suggested_email && (
                      <span title={`Possible correct email: ${lead.suggested_email}`} style={{ fontSize: 11, background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.25)', color: 'var(--warm)', borderRadius: 99, padding: '2px 8px', cursor: 'default' }}>
                        ⚠ Check email
                      </span>
                    )}
                    <span className={`badge badge-${lead.temperature}`}>{lead.temperature?.charAt(0).toUpperCase() + lead.temperature?.slice(1)}</span>
                    <div className="score-wrap">
                      <span className="score-num" style={{ color: scoreColor(lead.score) }}>{lead.score}</span>
                      <div className="score-bar"><div className="score-fill" style={{ width: `${lead.score}%`, background: scoreColor(lead.score) }}></div></div>
                    </div>
                    <span style={{ fontSize: 14, color: 'var(--text3)', marginLeft: 4 }}>{isExpanded ? '▲' : '▼'}</span>
                  </div>

                  {isExpanded && (
                    <div style={{ background: 'var(--bg3)', borderBottom: '1px solid var(--border)', padding: '0' }}>
                      {loadingDetail === lead.id ? (
                        <div style={{ padding: 20, color: 'var(--text2)', fontSize: 13 }}>Fetching intelligence...</div>
                      ) : (
                        <>
                          {/* inner tab bar */}
                          <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border)', padding: '0 20px' }}>
                            {[
                              { id: 'intel', label: 'Company intel' },
                              { id: 'history', label: `Email history (${(detail.emailHistory || []).length})` },
                              { id: 'dms', label: `Decision makers (${(detail.decisionMakers || lead.dms || []).length})` },
                              { id: 'ai', label: 'AI insights' },
                            ].map(t => (
                              <button
                                key={t.id}
                                onClick={e => { e.stopPropagation(); setInnerTab(lead.id, t.id); }}
                                style={{
                                  padding: '10px 16px', fontSize: 12.5, fontWeight: innerTab === t.id ? 600 : 400,
                                  color: innerTab === t.id ? 'var(--text)' : 'var(--text2)',
                                  background: 'none', border: 'none', borderBottom: `2px solid ${innerTab === t.id ? 'var(--accent2)' : 'transparent'}`,
                                  cursor: 'pointer', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap',
                                  marginBottom: -1,
                                }}
                              >{t.label}</button>
                            ))}
                          </div>

                          <div style={{ padding: 20 }}>
                            {/* Contact info row — always visible */}
                            <div style={{ display: 'flex', gap: 20, marginBottom: 16, flexWrap: 'wrap' }}>
                              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                <span style={{ fontSize: 12, color: 'var(--text3)' }}>Email</span>
                                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{lead.email}</span>
                                {lead.suggested_email && (
                                  <span style={{ fontSize: 11.5, color: 'var(--warm)', background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.2)', borderRadius: 6, padding: '2px 8px' }}>
                                    ⚠ Possible typo — did you mean <strong>{lead.suggested_email}</strong>?
                                  </span>
                                )}
                              </div>
                              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                <span style={{ fontSize: 12, color: 'var(--text3)' }}>Phone</span>
                                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{lead.phone || '—'}</span>
                              </div>
                              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                <span style={{ fontSize: 12, color: 'var(--text3)' }}>Source</span>
                                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{lead.source}</span>
                              </div>
                            </div>

                            {/* Tab content */}
                            {innerTab === 'intel' && (
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                <CompanyIntelPanel lead={lead} />
                                <AIInsightPanel lead={lead} onDraftMessage={handleDraftMessage} onNextAction={() => {}} />
                              </div>
                            )}

                            {innerTab === 'history' && (
                              <div>
                                <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 10 }}>Pulled from Gmail + Outlook + Salesforce</div>
                                {(detail.emailHistory || []).length === 0
                                  ? <div style={{ fontSize: 13, color: 'var(--text3)', padding: '12px 0' }}>No email history found for {lead.email}</div>
                                  : (detail.emailHistory || []).map((h, i) => (
                                    <div key={i} className="hist-item">
                                      <div className="hist-dir">{h.dir || `${h.from} · ${new Date(h.date).toLocaleDateString()}`}</div>
                                      <div className="hist-subj">{h.subj || h.subject}</div>
                                      <div className="hist-snip">{h.snip || h.snippet}</div>
                                    </div>
                                  ))}
                                <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={e => { e.stopPropagation(); handleDraftMessage(lead); }}>
                                  ✦ Draft message based on history
                                </button>
                              </div>
                            )}

                            {innerTab === 'dms' && (
                              <div>
                                <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 10 }}>Decision makers at {lead.company} via Apollo.io</div>
                                {(detail.decisionMakers || lead.dms || []).length === 0
                                  ? <div style={{ fontSize: 13, color: 'var(--text3)', padding: '12px 0' }}>No decision makers detected yet</div>
                                  : (detail.decisionMakers || lead.dms || []).map((dm, i) => {
                                    const [dbg, dtc] = avatarColor(dm.name);
                                    return (
                                      <div key={i} className="dm-item">
                                        <div className="dm-av" style={{ background: dbg, color: dtc }}>{initials(dm.name)}</div>
                                        <div style={{ flex: 1 }}>
                                          <div className="dm-name">{dm.name}</div>
                                          <div className="dm-title">{dm.title}</div>
                                        </div>
                                        <span className="dm-src">{dm.src || dm.source}</span>
                                        <button className="btn btn-ghost btn-sm" onClick={e => { e.stopPropagation(); handleDraftMessage(lead); }}>Draft intro ↗</button>
                                      </div>
                                    );
                                  })}
                              </div>
                            )}

                            {innerTab === 'ai' && (
                              <div style={{ maxWidth: 600 }}>
                                <AIInsightPanel lead={lead} onDraftMessage={handleDraftMessage} onNextAction={() => {}} />
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
