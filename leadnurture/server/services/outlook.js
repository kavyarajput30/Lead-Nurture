const { Client } = require('@microsoft/microsoft-graph-client');

function getGraphClient(session) {
  if (!session.microsoftTokens) throw new Error('Outlook not authenticated');
  return Client.init({
    authProvider: done => done(null, session.microsoftTokens.accessToken)
  });
}

async function getEmailHistory(session, contactEmail, maxResults = 20) {
  const client = getGraphClient(session);
  const res = await client.api('/me/messages')
    .filter(`from/emailAddress/address eq '${contactEmail}' or toRecipients/any(r:r/emailAddress/address eq '${contactEmail}')`)
    .select('id,subject,from,toRecipients,receivedDateTime,bodyPreview')
    .orderby('receivedDateTime desc')
    .top(maxResults)
    .get();
  return (res.value || []).map(m => ({
    id: m.id,
    subject: m.subject,
    from: m.from?.emailAddress?.address,
    to: (m.toRecipients || []).map(r => r.emailAddress?.address).join(', '),
    date: new Date(m.receivedDateTime).getTime(),
    snippet: m.bodyPreview,
    source: 'outlook'
  }));
}

async function sendEmail(session, to, subject, body) {
  const client = getGraphClient(session);
  await client.api('/me/sendMail').post({
    message: {
      subject,
      body: { contentType: 'Text', content: body },
      toRecipients: [{ emailAddress: { address: to } }]
    }
  });
  return { ok: true };
}

module.exports = { getEmailHistory, sendEmail };
