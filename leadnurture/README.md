# LeadNurture

AI-powered lead nurturing platform with full integration across Salesforce, Gmail, Outlook, Apollo.io, WhatsApp, and SMS.

## Features

- **Lead scoring** — automated daily scoring based on stage, source, recency & engagement
- **Decision maker detection** — Apollo.io auto-identifies CEO/CTO/VP+ at each organisation
- **Email history** — pulls full thread history from Gmail + Outlook + Salesforce
- **AI message drafting** — Claude generates personalised emails, WhatsApp & SMS messages informed by email history
- **Follow-up queue** — auto-built daily queue with channel selection (email / WhatsApp / SMS)
- **Auto-send** — scheduled batch sending at 09:00, 12:30, and 15:30
- **Automation controls** — toggle each rule on/off independently

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 |
| Backend | Node.js + Express |
| AI | Anthropic Claude (claude-sonnet-4-20250514) |
| CRM | Salesforce (jsforce) |
| Email | Gmail API (googleapis) + Microsoft Graph (Outlook) |
| Decision makers | Apollo.io REST API |
| Messaging | WhatsApp Business API + Twilio SMS |
| Scheduling | node-cron |

---

## Quick start

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Configure environment

```bash
cp server/.env.example server/.env
```

Open `server/.env` and fill in your credentials (see section below).

### 3. Start the app

```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## Environment variables

### Anthropic (required)
```
ANTHROPIC_API_KEY=sk-ant-...
```
Get yours at https://console.anthropic.com

### Salesforce
Option A — OAuth (recommended):
1. Create a Connected App in Salesforce Setup
2. Set callback URL to `http://localhost:5000/auth/salesforce/callback`
3. Copy Client ID + Secret into `.env`
4. Click "Connect with OAuth" on the Connections page

Option B — Username/password:
```
SF_USERNAME=you@example.com
SF_PASSWORD=yourpassword
SF_SECURITY_TOKEN=yourtoken
```

### Gmail
1. Go to https://console.cloud.google.com
2. Create a project → Enable Gmail API
3. Create OAuth 2.0 credentials (Web Application)
4. Add `http://localhost:5000/auth/google/callback` as an authorised redirect URI
```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

### Outlook / Microsoft 365
1. Go to https://portal.azure.com → App registrations → New registration
2. Add redirect URI: `http://localhost:5000/auth/microsoft/callback`
3. Create a client secret under "Certificates & secrets"
```
MICROSOFT_CLIENT_ID=...
MICROSOFT_CLIENT_SECRET=...
MICROSOFT_TENANT_ID=...   (use "common" for multi-tenant)
```

### Apollo.io
1. Sign up at https://apollo.io
2. Go to Settings → API Keys
```
APOLLO_API_KEY=...
```

### WhatsApp Business API
1. Set up a Meta Business account and WhatsApp Business App
2. Get a permanent access token and your Phone Number ID
```
WHATSAPP_PHONE_NUMBER_ID=...
WHATSAPP_ACCESS_TOKEN=...
```

### SMS (Twilio — optional)
Uncomment the Twilio code in `server/services/whatsapp.js`
```
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_FROM_NUMBER=+1...
```

---

## Project structure

```
leadnurture/
├── server/
│   ├── index.js              # Express app + cron jobs
│   ├── routes/
│   │   ├── auth.js           # OAuth flows (Google, Microsoft, Salesforce)
│   │   ├── leads.js          # Lead fetch + scoring + detail
│   │   ├── email.js          # Send + history
│   │   ├── messaging.js      # WhatsApp + SMS
│   │   ├── ai.js             # Draft, next-action, build-queue
│   │   ├── apollo.js         # Decision maker lookup
│   │   └── automation.js     # Queue management + settings
│   └── services/
│       ├── salesforce.js     # Salesforce SOQL queries + activity logging
│       ├── gmail.js          # Gmail API wrapper
│       ├── outlook.js        # Microsoft Graph wrapper
│       ├── apollo.js         # Apollo.io people search + enrichment
│       ├── whatsapp.js       # WhatsApp Business API + SMS stub
│       ├── scoring.js        # Lead scoring algorithm
│       ├── ai.js             # Anthropic Claude integration
│       └── automation.js     # Queue builder + auto-send
├── client/
│   └── src/
│       ├── context/AppContext.js
│       ├── services/api.js
│       ├── components/Sidebar.js
│       └── pages/
│           ├── Dashboard.js
│           ├── Leads.js
│           ├── Queue.js
│           ├── Compose.js
│           ├── ActionsAndAutomation.js
│           └── Connections.js
└── package.json
```

---

## Cron schedule

| Time | Job |
|---|---|
| 06:00 | Daily lead scoring (all leads rescored) |
| 06:05 | Apollo.io DM sync |
| 08:00 | Follow-up queue built by AI |
| 09:00 | Morning send batch (hot leads, proposals) |
| 12:30 | Midday send batch (warm leads, check-ins) |
| 15:30 | Afternoon send batch (cold, re-engagement) |

---

## Production notes

- Replace the in-memory queue store in `services/automation.js` with a database (PostgreSQL recommended)
- Add proper session storage (Redis or database-backed sessions)
- Use environment-specific configs for production OAuth redirect URIs
- Consider rate limiting the AI draft endpoint
- Add webhook handler for WhatsApp message delivery receipts
