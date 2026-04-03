const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function draftMessage({ lead, emailHistory, decisionMakers, goal, tone, channel }) {
  const historyText = emailHistory.length
    ? emailHistory.slice(0, 6).map(e => `[${e.source?.toUpperCase() || 'EMAIL'}] ${e.from} → ${e.to} | "${e.subject}" | ${e.snippet}`).join('\n')
    : 'No prior email history found.';

  const dmText = decisionMakers?.length
    ? decisionMakers.map(d => `${d.name} (${d.title})`).join(', ')
    : 'None identified';

  const isShortChannel = channel === 'sms' || channel === 'whatsapp';

  const prompt = `You are an expert sales assistant. Draft a personalised outreach message.

Lead information:
- Name: ${lead.name}
- Company: ${lead.company}
- Industry: ${lead.industry || 'Unknown'}
- Deal stage: ${lead.stage || lead.status}
- Lead source: ${lead.source}
- Description: ${lead.description || 'N/A'}
- Lead score: ${lead.score || 'N/A'}/100

Email history (${emailHistory.length} messages):
${historyText}

Known decision makers at ${lead.company}: ${dmText}

Channel: ${channel}
Goal: ${goal}
Tone: ${tone}

${isShortChannel
  ? 'Write a very short, conversational message (max 2 sentences). No subject line needed.'
  : 'Write a personalised email (3-4 short paragraphs). Reference specifics from the email history where relevant.'}

Return ONLY valid JSON with no markdown or backticks:
${isShortChannel
  ? '{"body":"...","history_insight":"one sentence on how history shaped this draft"}'
  : '{"subject":"...","body":"...","history_insight":"one sentence on how history shaped this draft"}'}`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    messages: [{ role: 'user', content: prompt }]
  });

  const text = response.content[0].text.replace(/```json|```/g, '').trim();
  return JSON.parse(text);
}

async function suggestNextAction(lead, emailHistory) {
  const prompt = `You are a sales coach. Given this lead, suggest the single best next action.

Lead: ${lead.name} at ${lead.company}, stage: ${lead.stage || lead.status}, score: ${lead.score}/100
Last interaction: ${emailHistory[0]?.date ? new Date(emailHistory[0].date).toLocaleDateString() : 'unknown'}
Email history count: ${emailHistory.length}

Return ONLY valid JSON: {"action":"...","reason":"...","channel":"email|sms|whatsapp|call","urgency":"high|medium|low"}`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 300,
    messages: [{ role: 'user', content: prompt }]
  });
  const text = response.content[0].text.replace(/```json|```/g, '').trim();
  return JSON.parse(text);
}

async function buildAutoQueue(leads) {
  const prompt = `You are a sales automation assistant. Given these leads, decide which ones need a follow-up message today and draft a short subject + one-line preview for each.

Leads:
${leads.map(l => `- ${l.name} (${l.company}), stage: ${l.stage}, score: ${l.score}, last modified: ${l.lastModified}`).join('\n')}

Select leads that genuinely need follow-up today. Return ONLY valid JSON array:
[{"leadId":"...","channel":"email|sms|whatsapp","subject":"...","preview":"...","sendTime":"09:00|12:30|15:30","reason":"..."}]`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1500,
    messages: [{ role: 'user', content: prompt }]
  });
  const text = response.content[0].text.replace(/```json|```/g, '').trim();
  return JSON.parse(text);
}

module.exports = { draftMessage, suggestNextAction, buildAutoQueue };
