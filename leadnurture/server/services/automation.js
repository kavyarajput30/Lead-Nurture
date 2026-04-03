const { buildAutoQueue } = require('./ai');
const { sendWhatsAppMessage, sendSMS } = require('./whatsapp');
const { sendEmail: sendGmail } = require('./gmail');
const { sendEmail: sendOutlook } = require('./outlook');

// In-memory queue store (replace with DB in production)
let queueStore = [];
let automationSettings = {
  dailyScoring: true,
  dmDetection: true,
  autoDraft: true,
  autoSend: true,
  reEngageCold: true,
  channelAutoSelect: true
};

async function runAutoQueue(leads = [], session = {}) {
  if (!automationSettings.autoDraft) return;
  try {
    const queue = await buildAutoQueue(leads);
    queueStore = queue.map(item => ({ ...item, status: 'queued', createdAt: new Date().toISOString() }));
    if (automationSettings.autoSend) {
      await processSendBatch(queueStore, session);
    }
    return queueStore;
  } catch (err) {
    console.error('[Automation] Queue build error:', err.message);
    return [];
  }
}

async function processSendBatch(queue, session) {
  for (const item of queue.filter(i => i.status === 'queued')) {
    try {
      if (item.channel === 'whatsapp' && item.phone) {
        await sendWhatsAppMessage(item.phone, item.body || item.preview);
        item.status = 'sent';
      } else if (item.channel === 'sms' && item.phone) {
        await sendSMS(item.phone, item.body || item.preview);
        item.status = 'sent';
      } else if (item.channel === 'email' && item.email) {
        if (session.googleTokens) {
          await sendGmail(session, item.email, item.subject, item.body || item.preview);
        } else if (session.microsoftTokens) {
          await sendOutlook(session, item.email, item.subject, item.body || item.preview);
        }
        item.status = 'sent';
      }
    } catch (err) {
      console.error(`[Automation] Send failed for ${item.leadId}:`, err.message);
      item.status = 'failed';
      item.error = err.message;
    }
  }
}

function getQueue() { return queueStore; }
function getSettings() { return automationSettings; }
function updateSettings(updates) { automationSettings = { ...automationSettings, ...updates }; return automationSettings; }
function updateQueueItem(id, updates) {
  const idx = queueStore.findIndex(i => i.leadId === id);
  if (idx !== -1) queueStore[idx] = { ...queueStore[idx], ...updates };
  return queueStore[idx];
}

module.exports = { runAutoQueue, getQueue, getSettings, updateSettings, updateQueueItem };
