const axios = require('axios');

const WA_BASE = process.env.WHATSAPP_API_URL || 'https://graph.facebook.com/v18.0';

async function sendWhatsAppMessage(to, message) {
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!phoneId || !token) throw new Error('WhatsApp credentials not configured');

  // Normalize phone number — remove spaces/dashes, ensure E.164 format
  const phone = to.replace(/[\s\-\(\)]/g, '').replace(/^0/, '');

  const payload = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: phone,
    type: 'text',
    text: { preview_url: false, body: message }
  };

  const res = await axios.post(`${WA_BASE}/${phoneId}/messages`, payload, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  return { ok: true, messageId: res.data?.messages?.[0]?.id };
}

async function sendWhatsAppTemplate(to, templateName, languageCode = 'en_US', components = []) {
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phone = to.replace(/[\s\-\(\)]/g, '').replace(/^0/, '');

  const res = await axios.post(`${WA_BASE}/${phoneId}/messages`, {
    messaging_product: 'whatsapp',
    to: phone,
    type: 'template',
    template: { name: templateName, language: { code: languageCode }, components }
  }, {
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
  });
  return { ok: true, messageId: res.data?.messages?.[0]?.id };
}

async function sendSMS(to, message) {
  // Stub — wire to Twilio, AWS SNS, or similar SMS provider
  // Example with Twilio:
  // const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  // await client.messages.create({ body: message, from: process.env.TWILIO_FROM_NUMBER, to });
  console.log(`[SMS STUB] To: ${to} | Message: ${message}`);
  return { ok: true, stub: true };
}

module.exports = { sendWhatsAppMessage, sendWhatsAppTemplate, sendSMS };
