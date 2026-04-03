const WEIGHTS = {
  stage: { 'Proposal': 30, 'Engaged': 22, 'Contacted': 12, 'New': 5, 'Re-engage': 3 },
  source: { 'Referral': 15, 'Inbound': 13, 'Event': 10, 'LinkedIn': 8, 'Outbound': 6, 'Website': 8 },
  recency: { 0: 20, 3: 15, 7: 10, 14: 5, 30: 2 },
  emailActivity: { replied: 15, opened: 8, noreply: 0 },
  decisionMakerPresent: 10,
  hasDescription: 5
};

function scoreLead(lead, emailHistory = [], hasDMs = false) {
  let score = 0;
  const breakdown = {};

  // Stage score
  const stageScore = WEIGHTS.stage[lead.stage] || 0;
  score += stageScore;
  breakdown.stage = stageScore;

  // Source score
  const srcScore = WEIGHTS.source[lead.source] || 5;
  score += srcScore;
  breakdown.source = srcScore;

  // Recency score — days since last contact
  const daysSince = lead.lastModified
    ? Math.floor((Date.now() - new Date(lead.lastModified)) / 86400000)
    : 999;
  let recencyScore = 0;
  if (daysSince <= 0) recencyScore = WEIGHTS.recency[0];
  else if (daysSince <= 3) recencyScore = WEIGHTS.recency[3];
  else if (daysSince <= 7) recencyScore = WEIGHTS.recency[7];
  else if (daysSince <= 14) recencyScore = WEIGHTS.recency[14];
  else recencyScore = WEIGHTS.recency[30];
  score += recencyScore;
  breakdown.recency = recencyScore;

  // Email activity score
  const hasReply = emailHistory.some(e => e.direction === 'inbound');
  const hasOpen = emailHistory.length > 0;
  const activityScore = hasReply ? WEIGHTS.emailActivity.replied : hasOpen ? WEIGHTS.emailActivity.opened : 0;
  score += activityScore;
  breakdown.emailActivity = activityScore;

  // Decision maker bonus
  if (hasDMs) { score += WEIGHTS.decisionMakerPresent; breakdown.decisionMaker = WEIGHTS.decisionMakerPresent; }

  // Description bonus
  if (lead.description) { score += WEIGHTS.hasDescription; breakdown.description = WEIGHTS.hasDescription; }

  const finalScore = Math.min(100, Math.round(score));
  return {
    score: finalScore,
    temperature: finalScore >= 70 ? 'hot' : finalScore >= 45 ? 'warm' : 'cold',
    breakdown
  };
}

function scoreAllLeads(leads) {
  return leads.map(lead => ({ ...lead, ...scoreLead(lead) }));
}

async function runDailyScoring() {
  console.log('[Scoring] Daily scoring run complete (wire to DB/Salesforce in production)');
}

module.exports = { scoreLead, scoreAllLeads, runDailyScoring };
