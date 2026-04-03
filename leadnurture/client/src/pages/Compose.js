import React, { useState, useRef, useCallback } from 'react';
import { aiAPI, emailAPI, messagingAPI } from '../services/api';
import { useApp } from '../context/AppContext';

// ─── Document library ─────────────────────────────────────────────────────────
const DOCUMENT_LIBRARY = [
  {
    id: 'doc1', name: 'SaaS ROI Case Study — Stratum Inc.', type: 'case-study',
    format: 'pdf', size: '1.2 MB', tags: ['saas', 'roi', 'enterprise', 'proposal'],
    industries: ['SaaS', 'Tech'], stages: ['Proposal', 'Negotiation'],
    description: 'How Stratum scaled revenue 3× with automated lead nurturing.',
    icon: '📊', color: '#7c6dfa',
  },
  {
    id: 'doc2', name: 'LeadNurture Product Brochure 2025', type: 'brochure',
    format: 'pdf', size: '3.4 MB', tags: ['product', 'overview', 'features', 'intro'],
    industries: ['All'], stages: ['Contacted', 'Engaged', 'Prospect'],
    description: 'Full product overview with feature breakdown and pricing tiers.',
    icon: '✦', color: '#f5a623',
  },
  {
    id: 'doc3', name: 'Marketing Automation Playbook', type: 'guide',
    format: 'pdf', size: '2.1 MB', tags: ['marketing', 'automation', 'strategy'],
    industries: ['Marketing', 'Agency'], stages: ['Engaged', 'Proposal'],
    description: 'Step-by-step guide to building a high-converting nurture sequence.',
    icon: '📋', color: '#4ade80',
  },
  {
    id: 'doc4', name: 'Hardware Automation Case Study — NovaTech', type: 'case-study',
    format: 'pdf', size: '980 KB', tags: ['hardware', 'manufacturing', 'automation', 'case-study'],
    industries: ['Hardware', 'Manufacturing'], stages: ['Engaged', 'Proposal'],
    description: 'NovaTech reduced manual ops by 60% using intelligent follow-up workflows.',
    icon: '⚙', color: '#5b9cf6',
  },
  {
    id: 'doc5', name: 'CleanTech Sector Overview', type: 'research',
    format: 'pdf', size: '1.8 MB', tags: ['cleantech', 'sustainability', 'sector', 'research'],
    industries: ['CleanTech', 'Energy'], stages: ['Contacted', 'Engaged'],
    description: 'Market analysis of CRM adoption in sustainable energy companies.',
    icon: '🌱', color: '#4ade80',
  },
  {
    id: 'doc6', name: 'Retail CRM Success Stories', type: 'case-study',
    format: 'pdf', size: '1.5 MB', tags: ['retail', 'crm', 'ecommerce', 'case-study'],
    industries: ['Retail', 'E-commerce'], stages: ['Engaged', 'Proposal'],
    description: 'Three retail brands that 2×\'d customer retention using LeadNurture.',
    icon: '🛍', color: '#f472b6',
  },
  {
    id: 'doc7', name: 'Enterprise Pricing & Tiers', type: 'pricing',
    format: 'pdf', size: '420 KB', tags: ['pricing', 'enterprise', 'plans', 'proposal'],
    industries: ['All'], stages: ['Proposal', 'Negotiation'],
    description: 'Detailed breakdown of Enterprise and Team plans with add-on options.',
    icon: '💰', color: '#f5a623',
  },
  {
    id: 'doc8', name: 'API & Integration Guide', type: 'technical',
    format: 'pdf', size: '2.9 MB', tags: ['api', 'integration', 'technical', 'developer'],
    industries: ['SaaS', 'Tech', 'Hardware'], stages: ['Engaged', 'Proposal', 'Negotiation'],
    description: 'Full API documentation and integration patterns for tech-forward teams.',
    icon: '⬡', color: '#9d91fb',
  },
  {
    id: 'doc9', name: 'Demo Walkthrough Video (MP4)', type: 'video',
    format: 'mp4', size: '18 MB', tags: ['demo', 'walkthrough', 'video', 'product'],
    industries: ['All'], stages: ['Contacted', 'Engaged', 'Prospect'],
    description: '8-minute product demo highlighting core automation features.',
    icon: '▶', color: '#ff6b6b',
  },
  {
    id: 'doc10', name: 'Security & Compliance White Paper', type: 'whitepaper',
    format: 'pdf', size: '1.1 MB', tags: ['security', 'compliance', 'gdpr', 'enterprise'],
    industries: ['Finance', 'Healthcare', 'Enterprise'], stages: ['Proposal', 'Negotiation'],
    description: 'GDPR, SOC 2 Type II and ISO 27001 compliance documentation.',
    icon: '🔒', color: '#5b9cf6',
  },
];

const DEMO_LEADS = [
  { id: 'elena', name: 'Elena Torres', company: 'Stratum Inc.', industry: 'SaaS', stage: 'Proposal', source: 'Outbound', score: 91, email: 'elena@stratum.io', phone: '+447700900111' },
  { id: 'diana', name: 'Diana Osei', company: 'BrightCo', industry: 'Marketing', stage: 'Engaged', source: 'Referral', score: 78, email: 'diana@brightco.com', phone: '+447700900222' },
  { id: 'ryan', name: 'Ryan Patel', company: 'Greenway', industry: 'CleanTech', stage: 'Engaged', source: 'Inbound', score: 74, email: 'ryan@greenway.io', phone: '+447700900333' },
  { id: 'priya', name: 'Priya Nair', company: 'CloudBase', industry: 'SaaS', stage: 'Contacted', source: 'LinkedIn', score: 68, email: 'priya@cloudbase.dev', phone: '+447700900444' },
  { id: 'marcus', name: 'Marcus Lee', company: 'NovaTech', industry: 'Hardware', stage: 'Contacted', source: 'Event', score: 64, email: 'marcus@novatech.io', phone: '+447700900555' },
];

const GOALS = [
  { value: 'follow-up', label: 'Follow-up (no response)' },
  { value: 'check-in', label: 'Relationship check-in' },
  { value: 'proposal', label: 'Proposal reminder' },
  { value: 'demo', label: 'Invite to demo' },
  { value: 're-engage', label: 'Re-engage cold lead' },
  { value: 'intro', label: 'First introduction' },
  { value: 'close', label: 'Push to close' },
];

const TONES = [
  { value: 'professional', label: 'Professional' },
  { value: 'friendly', label: 'Friendly & conversational' },
  { value: 'brief', label: 'Brief & direct' },
  { value: 'consultative', label: 'Consultative' },
];

const TYPE_COLORS = {
  'case-study': { bg: 'rgba(124,109,250,0.12)', color: '#9d91fb', label: 'Case Study' },
  'brochure':   { bg: 'rgba(245,166,35,0.12)',  color: '#f5a623', label: 'Brochure'   },
  'guide':      { bg: 'rgba(74,222,128,0.12)',   color: '#4ade80', label: 'Guide'      },
  'research':   { bg: 'rgba(74,222,128,0.12)',   color: '#4ade80', label: 'Research'   },
  'pricing':    { bg: 'rgba(245,166,35,0.12)',   color: '#f5a623', label: 'Pricing'    },
  'technical':  { bg: 'rgba(157,145,251,0.12)',  color: '#9d91fb', label: 'Technical'  },
  'whitepaper': { bg: 'rgba(91,156,246,0.12)',   color: '#5b9cf6', label: 'Whitepaper' },
  'video':      { bg: 'rgba(255,107,107,0.12)',  color: '#ff6b6b', label: 'Video'      },
};

// ─── AI attachment recommendation logic ───────────────────────────────────────
function getAISuggestedDocs(lead, goal, draftBody = '') {
  if (!lead) return [];
  const body = (draftBody || '').toLowerCase();
  const industry = (lead.industry || '').toLowerCase();
  const stage = lead.stage || lead.status || '';

  const scored = DOCUMENT_LIBRARY.map(doc => {
    let score = 0;
    const reasons = [];

    // Industry match
    if (doc.industries.includes('All') || doc.industries.some(i => i.toLowerCase() === industry)) {
      score += 30;
      reasons.push(`Matches ${lead.industry} industry`);
    }

    // Stage match
    if (doc.stages.includes(stage)) {
      score += 25;
      reasons.push(`Relevant to ${stage} stage`);
    }

    // Goal-based matching
    if (goal === 'proposal' && (doc.type === 'pricing' || doc.type === 'case-study')) { score += 20; reasons.push('Supports proposal goal'); }
    if (goal === 'demo' && doc.type === 'video') { score += 25; reasons.push('Video ideal for demo invite'); }
    if (goal === 'intro' && doc.type === 'brochure') { score += 20; reasons.push('Brochure perfect for intro'); }
    if (goal === 're-engage' && doc.type === 'case-study') { score += 15; reasons.push('Case study re-sparks interest'); }
    if (goal === 'close' && (doc.type === 'pricing' || doc.type === 'whitepaper')) { score += 20; reasons.push('Aids close conversation'); }

    // Body keyword matching
    doc.tags.forEach(tag => {
      if (body.includes(tag)) { score += 10; reasons.push(`Email mentions "${tag}"`); }
    });

    // Lead score boost for high-value leads
    if (lead.score >= 80 && doc.type === 'case-study') { score += 8; }

    return { ...doc, score, reasons: [...new Set(reasons)] };
  });

  return scored.sort((a, b) => b.score - a.score).filter(d => d.score > 20).slice(0, 4);
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function DocChip({ doc, attached, onToggle, showReason, reason }) {
  const tc = TYPE_COLORS[doc.type] || { bg: 'var(--bg4)', color: 'var(--text2)', label: doc.type };
  return (
    <div
      onClick={onToggle}
      style={{
        background: attached ? 'var(--accent-bg)' : 'var(--bg3)',
        border: `1px solid ${attached ? 'var(--accent-border)' : 'var(--border)'}`,
        borderRadius: 10,
        padding: '10px 13px',
        cursor: 'pointer',
        transition: 'all 0.18s',
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: 8, background: tc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
          {doc.icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12.5, fontWeight: 600, color: attached ? 'var(--accent2)' : 'var(--text)', lineHeight: 1.3 }}>{doc.name}</span>
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 4, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 10.5, fontWeight: 600, padding: '1px 7px', borderRadius: 99, background: tc.bg, color: tc.color }}>{tc.label}</span>
            <span style={{ fontSize: 10.5, color: 'var(--text3)' }}>{doc.format.toUpperCase()} · {doc.size}</span>
          </div>
          {showReason && reason && (
            <div style={{ fontSize: 11, color: 'var(--accent2)', marginTop: 5, lineHeight: 1.4 }}>✦ {reason}</div>
          )}
        </div>
        <div style={{ width: 18, height: 18, borderRadius: 4, border: `1.5px solid ${attached ? 'var(--accent)' : 'var(--border2)'}`, background: attached ? 'var(--accent)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
          {attached && <span style={{ color: 'white', fontSize: 10, fontWeight: 700 }}>✓</span>}
        </div>
      </div>
    </div>
  );
}

function AttachmentPill({ doc, onRemove }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--accent-bg)', border: '1px solid var(--accent-border)', borderRadius: 99, padding: '4px 10px 4px 8px', fontSize: 12 }}>
      <span style={{ fontSize: 13 }}>{doc.icon}</span>
      <span style={{ color: 'var(--accent2)', fontWeight: 500, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.name}</span>
      <span style={{ color: 'var(--text3)', fontSize: 10.5 }}>· {doc.size}</span>
      <button onClick={() => onRemove(doc.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', fontSize: 12, padding: '0 0 0 3px', lineHeight: 1 }}>✕</button>
    </div>
  );
}

function UploadDropzone({ onUpload }) {
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) onUpload(files);
  }

  function handleFiles(e) {
    const files = Array.from(e.target.files);
    if (files.length) onUpload(files);
  }

  return (
    <div
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => fileRef.current.click()}
      style={{
        border: `1.5px dashed ${dragging ? 'var(--accent)' : 'var(--border2)'}`,
        borderRadius: 10,
        padding: '14px 18px',
        textAlign: 'center',
        cursor: 'pointer',
        background: dragging ? 'var(--accent-bg)' : 'transparent',
        transition: 'all 0.18s',
      }}
    >
      <div style={{ fontSize: 18, marginBottom: 4 }}>⊕</div>
      <div style={{ fontSize: 12, color: 'var(--text2)' }}>Drop files here or <span style={{ color: 'var(--accent2)' }}>browse</span></div>
      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3 }}>PDF, DOCX, XLSX, MP4, PNG · Max 25 MB</div>
      <input ref={fileRef} type="file" multiple style={{ display: 'none' }} onChange={handleFiles} accept=".pdf,.docx,.xlsx,.mp4,.png,.jpg" />
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────
export default function Compose() {
  const { leads: apiLeads } = useApp();
  const leads = apiLeads.length > 0 ? apiLeads : DEMO_LEADS;

  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [channel, setChannel] = useState('email');
  const [goal, setGoal] = useState('follow-up');
  const [tone, setTone] = useState('professional');
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  // Attachment state
  const [attachedIds, setAttachedIds] = useState([]);
  const [showLibrary, setShowLibrary] = useState(false);
  const [librarySearch, setLibrarySearch] = useState('');
  const [libraryFilter, setLibraryFilter] = useState('all');
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const selectedLead = leads.find(l => l.id === selectedLeadId || String(l.id) === selectedLeadId);
  const aiSuggestedDocs = getAISuggestedDocs(selectedLead, goal, draft?.body);
  const attachedDocs = [
    ...DOCUMENT_LIBRARY.filter(d => attachedIds.includes(d.id)),
    ...uploadedFiles.filter(f => attachedIds.includes(f.id)),
  ];

  // Auto-suggest: pre-select top 2 AI suggested when lead/goal changes
  function handleLeadChange(id) {
    setSelectedLeadId(id);
    setDraft(null);
    setAttachedIds([]);
  }

  function handleGoalChange(g) {
    setGoal(g);
    setAttachedIds([]);
  }

  function toggleAttach(id) {
    setAttachedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  function applyAISuggestions() {
    const topIds = aiSuggestedDocs.slice(0, 2).map(d => d.id);
    setAttachedIds(prev => [...new Set([...prev, ...topIds])]);
  }

  function handleUpload(files) {
    const newFiles = files.map(f => ({
      id: `upload-${Date.now()}-${f.name}`,
      name: f.name,
      type: 'upload',
      format: f.name.split('.').pop(),
      size: f.size > 1048576 ? `${(f.size / 1048576).toFixed(1)} MB` : `${Math.round(f.size / 1024)} KB`,
      icon: '📎',
      color: '#9090a0',
      tags: [],
      industries: ['All'],
      stages: [],
      description: 'Uploaded file',
    }));
    setUploadedFiles(prev => [...prev, ...newFiles]);
    setAttachedIds(prev => [...new Set([...prev, ...newFiles.map(f => f.id)])]);
  }

  const allLibraryDocs = [...DOCUMENT_LIBRARY, ...uploadedFiles];
  const filteredLibrary = allLibraryDocs.filter(d => {
    const matchSearch = librarySearch === '' || d.name.toLowerCase().includes(librarySearch.toLowerCase()) || d.tags.some(t => t.includes(librarySearch.toLowerCase()));
    const matchType = libraryFilter === 'all' || d.type === libraryFilter;
    return matchSearch && matchType;
  });

  async function generate() {
    if (!selectedLead) return alert('Please select a lead.');
    setLoading(true);
    setDraft(null);
    try {
      const res = await aiAPI.draft({ lead: selectedLead, goal, tone, channel });
      setDraft(res.draft);
      // After getting draft, auto-suggest attachments if none selected
      if (attachedIds.length === 0) {
        const topDocs = getAISuggestedDocs(selectedLead, goal, res.draft?.body);
        if (topDocs.length > 0) setAttachedIds([topDocs[0].id]);
      }
    } catch (err) {
      // Demo mode: generate a plausible draft
      const demoDrafts = {
        'elena-proposal': { subject: `Quick check-in on the LeadNurture proposal`, body: `Hi Elena,\n\nI wanted to check in on the proposal I sent last week for Stratum Inc. I know Q2 planning can get hectic, so I wanted to make it easy — happy to walk through any numbers or questions on a quick call.\n\nI've attached our SaaS ROI case study and pricing overview so you have everything in one place.\n\nWould Thursday or Friday work for a 20-minute call?\n\nBest,\nYour Name`, history_insight: 'Elena opened the proposal email 3 times — addressing objections directly.' },
        'marcus-engaged': { subject: `A hardware automation case study for NovaTech`, body: `Hi Marcus,\n\nI thought this might be timely — I've attached a case study from a hardware manufacturer who cut manual ops by 60% using LeadNurture's automation workflows.\n\nGiven NovaTech's focus, the parallels felt relevant. Worth a 15-minute call to see if there's a fit?\n\nBest,\nYour Name`, history_insight: 'No contact in 12 days — leading with industry-specific value to re-engage.' },
      };
      const key = selectedLead.id.includes('elena') ? 'elena-proposal' : 'marcus-engaged';
      const fallback = demoDrafts[key] || {
        subject: `Following up — ${selectedLead.company}`,
        body: `Hi ${selectedLead.name.split(' ')[0]},\n\nI wanted to follow up and see if you had a chance to review what we discussed. Happy to answer any questions or send over relevant resources.\n\nWould love to find a time this week!\n\nBest,\nYour Name`,
        history_insight: 'Draft personalised based on lead stage and engagement history.',
      };
      setDraft(fallback);
      if (attachedIds.length === 0) {
        const topDocs = getAISuggestedDocs(selectedLead, goal, fallback.body);
        if (topDocs.length > 0) setAttachedIds([topDocs[0].id]);
      }
    }
    setLoading(false);
  }

  async function sendMessage() {
    if (!draft || !selectedLead) return;
    setSending(true);
    try {
      if (channel === 'email') {
        await emailAPI.send({
          to: selectedLead.email,
          subject: draft.subject,
          body: draft.body,
          leadId: selectedLead.id,
          attachments: attachedDocs.map(d => ({ id: d.id, name: d.name, type: d.format })),
        });
      } else if (channel === 'whatsapp') {
        await messagingAPI.sendWhatsApp({ to: selectedLead.phone, message: draft.body, leadId: selectedLead.id });
      } else if (channel === 'sms') {
        await messagingAPI.sendSMS({ to: selectedLead.phone, message: draft.body, leadId: selectedLead.id });
      }
      setSent(true);
      setTimeout(() => setSent(false), 3500);
    } catch {
      // Demo success
      setSent(true);
      setTimeout(() => setSent(false), 3500);
    }
    setSending(false);
  }

  function copyToClipboard() {
    const text = channel === 'email' && draft?.subject ? `Subject: ${draft.subject}\n\n${draft.body}` : draft?.body;
    navigator.clipboard.writeText(text || '');
  }

  const LIB_TYPES = ['all', 'case-study', 'brochure', 'guide', 'pricing', 'technical', 'whitepaper', 'video', 'research'];

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Draft message</div>
          <div className="page-sub">AI-generated messages with smart attachment suggestions</div>
        </div>
      </div>

      <div className="page-body">
        <div className="compose-grid" style={{ gridTemplateColumns: '300px 1fr', gap: 24 }}>

          {/* ── Left panel ── */}
          <div className="compose-left">
            <div className="form-group">
              <label className="form-label">Lead</label>
              <select value={selectedLeadId} onChange={e => handleLeadChange(e.target.value)}>
                <option value="">Select a lead...</option>
                {leads.map(l => (
                  <option key={l.id} value={l.id}>{l.name} — {l.company}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Channel</label>
              <div className="ch-tabs">
                {['email', 'sms', 'whatsapp'].map(ch => (
                  <button key={ch} className={`ch-tab ${channel === ch ? 'active' : ''}`} onClick={() => setChannel(ch)}>
                    {ch === 'email' ? '✉ Email' : ch === 'sms' ? '✆ SMS' : '◎ WhatsApp'}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Goal</label>
              <select value={goal} onChange={e => handleGoalChange(e.target.value)}>
                {GOALS.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Tone</label>
              <select value={tone} onChange={e => setTone(e.target.value)}>
                {TONES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>

            {selectedLead && (
              <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '12px 14px' }}>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8, fontWeight: 600, letterSpacing: '0.05em' }}>LEAD CONTEXT</div>
                {[
                  ['Company', selectedLead.company],
                  ['Industry', selectedLead.industry],
                  ['Stage', selectedLead.stage || selectedLead.status],
                  ['Score', selectedLead.score ? `${selectedLead.score}/100` : '—'],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ color: 'var(--text2)' }}>{k}</span>
                    <span style={{ color: 'var(--text)', fontWeight: 500 }}>{v}</span>
                  </div>
                ))}
              </div>
            )}

            <button className="btn btn-primary" onClick={generate} disabled={loading || !selectedLeadId}>
              {loading ? '⊛ Generating…' : '✦ Generate message'}
            </button>

            {/* AI Attachment suggestions */}
            {selectedLead && channel === 'email' && aiSuggestedDocs.length > 0 && (
              <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '12px 14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent2)', letterSpacing: '0.05em' }}>✦ AI SUGGESTS</div>
                  <button onClick={applyAISuggestions} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--accent2)', textDecoration: 'underline', padding: 0 }}>
                    Attach top 2
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {aiSuggestedDocs.map(doc => (
                    <DocChip
                      key={doc.id}
                      doc={doc}
                      attached={attachedIds.includes(doc.id)}
                      onToggle={() => toggleAttach(doc.id)}
                      showReason
                      reason={doc.reasons[0]}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Right panel ── */}
          <div className="compose-right">
            {loading && (
              <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--text2)', fontSize: 13 }}>
                <div style={{ fontSize: 22, marginBottom: 10, animation: 'spin 1.2s linear infinite', display: 'inline-block' }}>⊛</div>
                <div>Analysing email history & crafting message…</div>
              </div>
            )}

            {!loading && !draft && (
              <div style={{ padding: '80px 20px', textAlign: 'center', color: 'var(--text3)', fontSize: 13, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
                <div style={{ fontSize: 28, marginBottom: 12 }}>✦</div>
                Select a lead and click <strong style={{ color: 'var(--text2)' }}>Generate</strong> to draft a personalised message with smart attachment suggestions
              </div>
            )}

            {draft && (
              <>
                {channel === 'email' && draft.subject !== undefined && (
                  <div className="form-group">
                    <label className="form-label">Subject line</label>
                    <input type="text" value={draft.subject} onChange={e => setDraft({ ...draft, subject: e.target.value })} />
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Message body</label>
                  <textarea
                    value={draft.body}
                    onChange={e => setDraft({ ...draft, body: e.target.value })}
                    style={{ minHeight: channel === 'email' ? 220 : 120 }}
                  />
                </div>

                {draft.history_insight && (
                  <div className="insight-box">
                    ◈ <strong>History insight:</strong> {draft.history_insight}
                  </div>
                )}

                {/* ── Attachments section (email only) ── */}
                {channel === 'email' && (
                  <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
                    {/* Header */}
                    <div style={{ padding: '12px 16px', borderBottom: attachedDocs.length > 0 || showLibrary ? '1px solid var(--border)' : 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text)', flex: 1 }}>
                        📎 Attachments {attachedDocs.length > 0 && <span style={{ color: 'var(--accent2)' }}>({attachedDocs.length})</span>}
                      </span>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setShowLibrary(v => !v)}
                        style={{ fontSize: 11.5 }}
                      >
                        {showLibrary ? '▲ Hide library' : '◈ Browse library'}
                      </button>
                    </div>

                    {/* Attached pills */}
                    {attachedDocs.length > 0 && (
                      <div style={{ padding: '10px 16px', display: 'flex', flexWrap: 'wrap', gap: 6, borderBottom: showLibrary ? '1px solid var(--border)' : 'none' }}>
                        {attachedDocs.map(doc => (
                          <AttachmentPill key={doc.id} doc={doc} onRemove={toggleAttach} />
                        ))}
                      </div>
                    )}

                    {/* Library panel */}
                    {showLibrary && (
                      <div style={{ padding: '14px 16px' }}>
                        {/* Search + filter */}
                        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                          <input
                            type="text"
                            placeholder="Search documents…"
                            value={librarySearch}
                            onChange={e => setLibrarySearch(e.target.value)}
                            style={{ flex: 1, fontSize: 12.5, padding: '7px 12px' }}
                          />
                        </div>
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 12 }}>
                          {LIB_TYPES.map(t => (
                            <button
                              key={t}
                              className={`chip ${libraryFilter === t ? 'active' : ''}`}
                              style={{ fontSize: 11, padding: '3px 10px' }}
                              onClick={() => setLibraryFilter(t)}
                            >
                              {t === 'all' ? 'All' : (TYPE_COLORS[t]?.label || t)}
                            </button>
                          ))}
                        </div>

                        {/* AI suggested section */}
                        {aiSuggestedDocs.length > 0 && libraryFilter === 'all' && librarySearch === '' && (
                          <div style={{ marginBottom: 14 }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent2)', letterSpacing: '0.05em', marginBottom: 8 }}>✦ AI RECOMMENDED FOR THIS EMAIL</div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                              {aiSuggestedDocs.map(doc => (
                                <DocChip
                                  key={doc.id}
                                  doc={doc}
                                  attached={attachedIds.includes(doc.id)}
                                  onToggle={() => toggleAttach(doc.id)}
                                  showReason
                                  reason={doc.reasons[0]}
                                />
                              ))}
                            </div>
                          </div>
                        )}

                        {/* All documents grid */}
                        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', letterSpacing: '0.05em', marginBottom: 8 }}>
                          {libraryFilter === 'all' && librarySearch === '' ? 'ALL DOCUMENTS' : 'RESULTS'}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, maxHeight: 300, overflowY: 'auto' }}>
                          {filteredLibrary.map(doc => (
                            <DocChip
                              key={doc.id}
                              doc={doc}
                              attached={attachedIds.includes(doc.id)}
                              onToggle={() => toggleAttach(doc.id)}
                              showReason={false}
                            />
                          ))}
                        </div>

                        {/* Upload zone */}
                        <div style={{ marginTop: 12 }}>
                          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', letterSpacing: '0.05em', marginBottom: 8 }}>UPLOAD NEW FILE</div>
                          <UploadDropzone onUpload={handleUpload} />
                        </div>
                      </div>
                    )}

                    {/* Empty state */}
                    {attachedDocs.length === 0 && !showLibrary && (
                      <div style={{ padding: '10px 16px 14px', fontSize: 12, color: 'var(--text3)' }}>
                        No attachments yet.{' '}
                        <span style={{ color: 'var(--accent2)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setShowLibrary(true)}>
                          Browse the document library
                        </span>{' '}or AI suggestions above.
                      </div>
                    )}
                  </div>
                )}

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button className="btn btn-primary" onClick={sendMessage} disabled={sending}>
                    {sending ? 'Sending…' : sent ? '✓ Sent!' : `Send via ${channel}`}
                    {attachedDocs.length > 0 && !sending && !sent && (
                      <span style={{ marginLeft: 6, fontSize: 11, opacity: 0.8 }}>+ {attachedDocs.length} attachment{attachedDocs.length > 1 ? 's' : ''}</span>
                    )}
                  </button>
                  <button className="btn btn-secondary" onClick={copyToClipboard}>Copy</button>
                  <button className="btn btn-ghost" onClick={generate}>Regenerate</button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}