const axios = require('axios');

const APOLLO_BASE = 'https://api.apollo.io/v1';
const DECISION_MAKER_TITLES = [
  'CEO', 'Chief Executive', 'COO', 'Chief Operating', 'CFO', 'Chief Financial',
  'CTO', 'Chief Technology', 'CMO', 'Chief Marketing', 'President', 'Founder',
  'Co-Founder', 'Managing Director', 'VP ', 'Vice President', 'Director',
  'Head of', 'General Manager', 'Partner', 'Principal'
];

async function searchDecisionMakers(company, domain = null) {
  try {
    const payload = {
      api_key: process.env.APOLLO_API_KEY,
      q_organization_name: company,
      person_titles: ['CEO', 'COO', 'CFO', 'CTO', 'VP', 'Director', 'Head of', 'President', 'Founder'],
      per_page: 10
    };
    if (domain) payload.q_organization_domains = [domain];

    const res = await axios.post(`${APOLLO_BASE}/mixed_people/search`, payload, {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' }
    });

    const people = res.data?.people || [];
    return people
      .filter(p => isDecisionMaker(p.title))
      .map(p => ({
        name: `${p.first_name} ${p.last_name}`.trim(),
        title: p.title,
        email: p.email,
        linkedin: p.linkedin_url,
        seniority: p.seniority,
        source: 'apollo'
      }));
  } catch (err) {
    console.error('Apollo search error:', err.response?.data || err.message);
    return [];
  }
}

async function enrichLead(email) {
  try {
    const res = await axios.post(`${APOLLO_BASE}/people/match`, {
      api_key: process.env.APOLLO_API_KEY,
      email
    });
    const p = res.data?.person;
    if (!p) return null;
    return {
      name: `${p.first_name} ${p.last_name}`.trim(),
      title: p.title,
      company: p.organization?.name,
      linkedin: p.linkedin_url,
      seniority: p.seniority,
      departments: p.departments
    };
  } catch (err) {
    console.error('Apollo enrich error:', err.message);
    return null;
  }
}

function isDecisionMaker(title) {
  if (!title) return false;
  const t = title.toLowerCase();
  return DECISION_MAKER_TITLES.some(dm => t.includes(dm.toLowerCase()));
}

async function runDMDetection() {
  // Called by cron — in production this would iterate all leads
  // and store DM results in a DB or back into Salesforce
  console.log('[Apollo] DM detection run complete (stub — wire to DB in production)');
}

module.exports = { searchDecisionMakers, enrichLead, isDecisionMaker, runDMDetection };
