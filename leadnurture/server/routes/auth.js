const router = require('express').Router();
const { google } = require('googleapis');
const { ConfidentialClientApplication } = require('@azure/msal-node');
const jsforce = require('jsforce');

// ── Google OAuth ─────────────────────────────────────────────────────────────
const googleOAuth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

router.get('/google', (req, res) => {
  const url = googleOAuth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/gmail.readonly', 'https://www.googleapis.com/auth/userinfo.email'],
    prompt: 'consent'
  });
  res.redirect(url);
});

router.get('/google/callback', async (req, res) => {
  try {
    const { tokens } = await googleOAuth2Client.getToken(req.query.code);
    req.session.googleTokens = tokens;
    res.redirect(`${process.env.CLIENT_URL}?connected=gmail`);
  } catch (err) {
    console.error('Google OAuth error:', err);
    res.redirect(`${process.env.CLIENT_URL}?error=gmail`);
  }
});

// ── Microsoft OAuth ──────────────────────────────────────────────────────────
const msalConfig = {
  auth: {
    clientId: process.env.MICROSOFT_CLIENT_ID,
    clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
    authority: `https://login.microsoftonline.com/${process.env.MICROSOFT_TENANT_ID}`
  }
};
const msalClient = new ConfidentialClientApplication(msalConfig);

router.get('/microsoft', async (req, res) => {
  const authUrl = await msalClient.getAuthCodeUrl({
    scopes: ['Mail.Read', 'User.Read', 'offline_access'],
    redirectUri: process.env.MICROSOFT_REDIRECT_URI
  });
  res.redirect(authUrl);
});

router.get('/microsoft/callback', async (req, res) => {
  try {
    const result = await msalClient.acquireTokenByCode({
      code: req.query.code,
      scopes: ['Mail.Read', 'User.Read', 'offline_access'],
      redirectUri: process.env.MICROSOFT_REDIRECT_URI
    });
    req.session.microsoftTokens = { accessToken: result.accessToken, account: result.account };
    res.redirect(`${process.env.CLIENT_URL}?connected=outlook`);
  } catch (err) {
    console.error('Microsoft OAuth error:', err);
    res.redirect(`${process.env.CLIENT_URL}?error=outlook`);
  }
});

// ── Salesforce OAuth ─────────────────────────────────────────────────────────
router.get('/salesforce', (req, res) => {
  const oauth2 = new jsforce.OAuth2({
    loginUrl: process.env.SF_LOGIN_URL || 'https://login.salesforce.com',
    clientId: process.env.SF_CLIENT_ID,
    clientSecret: process.env.SF_CLIENT_SECRET,
    redirectUri: `http://localhost:${process.env.PORT || 5000}/auth/salesforce/callback`
  });
  res.redirect(oauth2.getAuthorizationUrl({ scope: 'api id refresh_token' }));
});

router.get('/salesforce/callback', async (req, res) => {
  try {
    const conn = new jsforce.Connection({
      oauth2: {
        loginUrl: process.env.SF_LOGIN_URL,
        clientId: process.env.SF_CLIENT_ID,
        clientSecret: process.env.SF_CLIENT_SECRET,
        redirectUri: `http://localhost:${process.env.PORT || 5000}/auth/salesforce/callback`
      }
    });
    const userInfo = await conn.authorize(req.query.code);
    req.session.salesforce = { accessToken: conn.accessToken, instanceUrl: conn.instanceUrl, userId: userInfo.id };
    res.redirect(`${process.env.CLIENT_URL}?connected=salesforce`);
  } catch (err) {
    console.error('Salesforce OAuth error:', err);
    res.redirect(`${process.env.CLIENT_URL}?error=salesforce`);
  }
});

// ── Session status ───────────────────────────────────────────────────────────
router.get('/status', (req, res) => {
  res.json({
    gmail: !!req.session.googleTokens,
    outlook: !!req.session.microsoftTokens,
    salesforce: !!req.session.salesforce
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ ok: true });
});

module.exports = router;
