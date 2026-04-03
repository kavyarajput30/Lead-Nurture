const router = require('express').Router();
const { draftMessage, suggestNextAction, buildAutoQueue } = require('../services/ai');
const { getEmailHistory: getGmailHistory } = require('../services/gmail');
const { getEmailHistory: getOutlookHistory } = require('../services/outlook');
const { searchDecisionMakers } = require('../services/apollo');

router.post('/draft', async (req, res) => {
  const { lead, goal, tone, channel } = req.body;
  if (!lead) return res.status(400).json({ error: 'lead is required' });
  try {
    let emailHistory = [];
    if (lead.email) {
      const [gmail, outlook] = await Promise.allSettled([
        req.session.googleTokens ? getGmailHistory(req.session, lead.email) : Promise.resolve([]),
        req.session.microsoftTokens ? getOutlookHistory(req.session, lead.email) : Promise.resolve([])
      ]);
      emailHistory = [
        ...(gmail.status === 'fulfilled' ? gmail.value : []),
        ...(outlook.status === 'fulfilled' ? outlook.value : [])
      ].sort((a, b) => b.date - a.date);
    }

    let decisionMakers = [];
    if (lead.company) {
      decisionMakers = await searchDecisionMakers(lead.company).catch(() => []);
    }

    const draft = await draftMessage({ lead, emailHistory, decisionMakers, goal, tone, channel });
    res.json({ draft, emailHistoryCount: emailHistory.length, decisionMakers });
  } catch (err) {
    console.error('AI draft error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

router.post('/next-action', async (req, res) => {
  const { lead, emailHistory = [] } = req.body;
  if (!lead) return res.status(400).json({ error: 'lead is required' });
  try {
    const action = await suggestNextAction(lead, emailHistory);
    res.json({ action });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/build-queue', async (req, res) => {
  const { leads = [] } = req.body;
  try {
    const queue = await buildAutoQueue(leads);
    res.json({ queue });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
