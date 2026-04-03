const router = require('express').Router();
const { sendEmail: sendGmail } = require('../services/gmail');
const { sendEmail: sendOutlook } = require('../services/outlook');
const { logActivity } = require('../services/salesforce');

router.post('/send', async (req, res) => {
  const { to, subject, body, leadId, channel } = req.body;
  if (!to || !body) return res.status(400).json({ error: 'to and body are required' });
  try {
    let result;
    if (channel === 'gmail' || req.session.googleTokens) {
      result = await sendGmail(req.session, to, subject, body);
    } else if (channel === 'outlook' || req.session.microsoftTokens) {
      result = await sendOutlook(req.session, to, subject, body);
    } else {
      return res.status(400).json({ error: 'No email provider connected' });
    }
    if (leadId && req.session.salesforce) {
      await logActivity(req.session, leadId, subject || 'Email sent', body, 'Email').catch(() => {});
    }
    res.json(result);
  } catch (err) {
    console.error('POST /email/send error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

router.get('/history/:email', async (req, res) => {
  const { email } = req.params;
  try {
    const [gmail, outlook] = await Promise.allSettled([
      req.session.googleTokens ? require('../services/gmail').getEmailHistory(req.session, email) : Promise.resolve([]),
      req.session.microsoftTokens ? require('../services/outlook').getEmailHistory(req.session, email) : Promise.resolve([])
    ]);
    const history = [
      ...(gmail.status === 'fulfilled' ? gmail.value : []),
      ...(outlook.status === 'fulfilled' ? outlook.value : [])
    ].sort((a, b) => b.date - a.date);
    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
