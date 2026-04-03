const jsforce = require('jsforce');

function getSFConnection(session) {
  if (!session.salesforce) throw new Error('Salesforce not authenticated');
  return new jsforce.Connection({
    accessToken: session.salesforce.accessToken,
    instanceUrl: session.salesforce.instanceUrl
  });
}

async function getLeads(session) {
  const conn = getSFConnection(session);
  const result = await conn.query(`
    SELECT Id, FirstName, LastName, Company, Email, Phone, Industry,
           LeadSource, Description, Status, Rating,
           LastModifiedDate, CreatedDate,
           NumberOfEmployees, AnnualRevenue, Title, Website
    FROM Lead
    WHERE IsConverted = false
    ORDER BY LastModifiedDate DESC
    LIMIT 100
  `);
  return result.records.map(normalizeLeadRecord);
}

async function getLead(session, id) {
  const conn = getSFConnection(session);
  const record = await conn.sobject('Lead').retrieve(id);
  return normalizeLeadRecord(record);
}

async function updateLeadStatus(session, id, status) {
  const conn = getSFConnection(session);
  await conn.sobject('Lead').update({ Id: id, Status: status });
  return { ok: true };
}

async function getLeadActivities(session, leadId) {
  const conn = getSFConnection(session);
  const result = await conn.query(`
    SELECT Id, Subject, Description, ActivityDate, Type, Status
    FROM Task
    WHERE WhoId = '${leadId}'
    ORDER BY ActivityDate DESC
    LIMIT 20
  `);
  return result.records;
}

async function logActivity(session, leadId, subject, description, type = 'Email') {
  const conn = getSFConnection(session);
  await conn.sobject('Task').create({
    WhoId: leadId,
    Subject: subject,
    Description: description,
    Type: type,
    Status: 'Completed',
    ActivityDate: new Date().toISOString().split('T')[0]
  });
  return { ok: true };
}

function normalizeLeadRecord(r) {
  return {
    id: r.Id,
    name: `${r.FirstName || ''} ${r.LastName || ''}`.trim(),
    firstName: r.FirstName,
    lastName: r.LastName,
    email: r.Email,
    phone: r.Phone,
    company: r.Company,
    industry: r.Industry,
    source: r.LeadSource,
    description: r.Description,
    status: r.Status,
    rating: r.Rating,
    title: r.Title,
    website: r.Website,
    employees: r.NumberOfEmployees,
    revenue: r.AnnualRevenue,
    lastModified: r.LastModifiedDate,
    createdDate: r.CreatedDate
  };
}

module.exports = { getLeads, getLead, updateLeadStatus, getLeadActivities, logActivity, getSFConnection };
