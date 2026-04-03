const { google } = require('googleapis');

function getGmailClient(session) {
  if (!session.googleTokens) throw new Error('Gmail not authenticated');
  const auth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  auth.setCredentials(session.googleTokens);
  return google.gmail({ version: 'v1', auth });
}

async function getEmailHistory(session, contactEmail, maxResults = 20) {
  const gmail = getGmailClient(session);
  const res = await gmail.users.messages.list({
    userId: 'me',
    q: `from:${contactEmail} OR to:${contactEmail}`,
    maxResults
  });
  if (!res.data.messages) return [];
  const threads = await Promise.all(
    res.data.messages.slice(0, 10).map(m => getMessageDetail(gmail, m.id))
  );
  return threads.filter(Boolean).sort((a, b) => b.date - a.date);
}

async function getMessageDetail(gmail, messageId) {
  try {
    const msg = await gmail.users.messages.get({ userId: 'me', id: messageId, format: 'metadata',
      metadataHeaders: ['Subject', 'From', 'To', 'Date'] });
    const headers = msg.data.payload.headers;
    const get = name => (headers.find(h => h.name === name) || {}).value || '';
    return {
      id: messageId,
      subject: get('Subject'),
      from: get('From'),
      to: get('To'),
      date: parseInt(msg.data.internalDate),
      snippet: msg.data.snippet,
      source: 'gmail'
    };
  } catch { return null; }
}

async function sendEmail(session, to, subject, body) {
  const gmail = getGmailClient(session);
  const message = [`To: ${to}`, `Subject: ${subject}`, 'Content-Type: text/plain; charset=utf-8', '', body].join('\n');
  const encoded = Buffer.from(message).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  await gmail.users.messages.send({ userId: 'me', requestBody: { raw: encoded } });
  return { ok: true };
}

module.exports = { getEmailHistory, sendEmail };
