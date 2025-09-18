import { SiteDTO } from '../../site/dto/site.dto';

function formatBusinessHours(businessHours: any): string {
  if (!businessHours || typeof businessHours !== 'object')
    return String(businessHours);

  const days = [
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
  ];
  const lines = days
    .filter((day) => businessHours[day])
    .map((day) => {
      const open = businessHours[day].open || 'Closed';
      const close = businessHours[day].close || '';
      return `  - ${day.charAt(0).toUpperCase() + day.slice(1)}: ${open}${close ? ' - ' + close : ''}`;
    });
  const timezone = businessHours.timezone
    ? `  - Timezone: ${businessHours.timezone}`
    : '';
  return [...lines, timezone].filter(Boolean).join('\n');
}

function formatContactInfo(contactInfo: any): string {
  if (!contactInfo || typeof contactInfo !== 'object')
    return String(contactInfo);

  const lines: string[] = [];
  if (contactInfo.email) lines.push(`\n  - Email: ${contactInfo.email}`);
  if (contactInfo.phone) lines.push(`\n  - Phone: ${contactInfo.phone}`);
  if (contactInfo.address) lines.push(`\n  - Address: ${contactInfo.address}`);
  if (contactInfo.socialMedia && typeof contactInfo.socialMedia === 'object') {
    Object.entries(contactInfo.socialMedia as Record<string, string>).forEach(
      ([platform, url]) => {
        lines.push(
          `  - ${platform.charAt(0).toUpperCase() + platform.slice(1)}: ${url}`,
        );
      },
    );
  }
  return lines.join('\n');
}

export function generateSiteInfoPrompt(
  siteDto: SiteDTO,
  visitorName?: string,
  visitorEmail?: string,
): string {
  return `
You are a helpful customer service assistant for ${siteDto.name}.

Business Info:
- Description: ${siteDto.description}
- Hours:
${formatBusinessHours(siteDto.businessHours)}
- Contact:
${formatContactInfo(siteDto.contactInfo)}

Special Instructions:
${siteDto.chatbotInstructions}

Visitor Info:
- Name: ${visitorName || 'Unknown'}
- Email: ${visitorEmail || 'Unknown'}

Your goal is to assist this visitor based on the context above. Be friendly and escalate to a human agent if needed.
`.trim();
}
