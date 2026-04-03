const router = require('express').Router();
const { getLeads, getLead, updateLeadStatus, getLeadActivities } = require('../services/salesforce');
const { scoreAllLeads, scoreLead } = require('../services/scoring');
const { searchDecisionMakers } = require('../services/apollo');
const { getEmailHistory: getGmailHistory } = require('../services/gmail');
const { getEmailHistory: getOutlookHistory } = require('../services/outlook');

// GET /api/leads — fetch all leads with scores
router.get('/', async (req, res) => {
  try {
    let leads = [];
    if (req.session.salesforce) {
      leads = await getLeads(req.session);
    } else {
      return res.status(401).json({ error: 'Salesforce not connected' });
    }
    const scored = scoreAllLeads(leads);
    res.json({ leads: scored, total: scored.length });
  } catch (err) {
    console.error('GET /leads error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/leads/:id — single lead with email history + DMs
router.get('/:id', async (req, res) => {
  try {
    const lead = await getLead(req.session, req.params.id);

    // Fetch email history from all connected sources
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

    // Fetch Salesforce activities
    const activities = await getLeadActivities(req.session, req.params.id);

    // Fetch decision makers from Apollo
    let decisionMakers = [];
    if (lead.company) {
      decisionMakers = await searchDecisionMakers(lead.company, lead.website?.replace(/https?:\/\/(www\.)?/, '').split('/')[0]);
    }

    const scored = scoreLead(lead, emailHistory, decisionMakers.length > 0);

    res.json({ lead: { ...lead, ...scored }, emailHistory, activities, decisionMakers });
  } catch (err) {
    console.error('GET /leads/:id error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/leads/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    await updateLeadStatus(req.session, req.params.id, req.body.status);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
