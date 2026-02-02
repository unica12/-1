import { Lead } from '@prisma/client';

export const formatLeadNotification = (lead: Lead) => {
  const lines = [
    '🔥 New Hot Lead',
    `Lead ID: ${lead.id}`,
    lead.name ? `Name: ${lead.name}` : 'Name: pending',
    lead.phone ? `Phone: ${lead.phone}` : 'Phone: pending',
    lead.serviceNeeded ? `Service: ${lead.serviceNeeded}` : 'Service: pending',
    lead.intentScore !== null && lead.intentScore !== undefined
      ? `Intent Score: ${lead.intentScore.toFixed(2)}`
      : 'Intent Score: n/a'
  ];

  return lines.join('\n');
};
