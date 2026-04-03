const router = require('express').Router();
const { searchDecisionMakers, enrichLead } = require('../services/apollo');

router.get('/decision-makers', async (req, res) => {
  const { company, domain } = req.query;
  if (!company) return res.status(400).json({ error: 'company is required' });
  try {
    const dms = await searchDecisionMakers(company, domain);
    res.json({ decisionMakers: dms });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/enrich', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: 'email is required' });
  try {
    const data = await enrichLead(email);
    res.json({ person: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
