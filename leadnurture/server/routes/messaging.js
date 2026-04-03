const router = require('express').Router();
const { sendWhatsAppMessage, sendSMS } = require('../services/whatsapp');
const { logActivity } = require('../services/salesforce');

router.post('/whatsapp', async (req, res) => {
  const { to, message, leadId } = req.body;
  if (!to || !message) return res.status(400).json({ error: 'to and message are required' });
  try {
    const result = await sendWhatsAppMessage(to, message);
    if (leadId && req.session.salesforce) {
      await logActivity(req.session, leadId, 'WhatsApp message sent', message, 'Other').catch(() => {});
    }
    res.json(result);
  } catch (err) {
    console.error('WhatsApp send error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

router.post('/sms', async (req, res) => {
  const { to, message, leadId } = req.body;
  if (!to || !message) return res.status(400).json({ error: 'to and message are required' });
  try {
    const result = await sendSMS(to, message);
    if (leadId && req.session.salesforce) {
      await logActivity(req.session, leadId, 'SMS sent', message, 'Other').catch(() => {});
    }
    res.json(result);
  } catch (err) {
    console.error('SMS send error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
