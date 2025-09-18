import api from './api';

export type BusinessHoursPerDay = {
  open: string;
  close: string;
};

export type SiteBusinessHours = Record<string, BusinessHoursPerDay> & {
  timezone: string;
};

export type SiteContactInfo = {
  email?: string;
  phone?: string;
  address?: string;
};

export type SiteDTO = {
  id: string;
  name: string;
  url: string;
  owner?: string;
  organization?: string;
  knowledgeBaseStatus?: string;
  logo?: string;
  enable: boolean;
  description?: string;
  businessHours?: SiteBusinessHours;
  contactInfo?: SiteContactInfo;
  chatbotInstructions?: string;
  timezone?: string;
  createdAt: string;
  updatedAt: string;
};

const SITE_ENDPOINT = '/sites/info';

export async function getSiteInfo(siteId: string): Promise<SiteDTO> {
  try {
    const res = await api.get(`${SITE_ENDPOINT}/${siteId}`);
    if (res && res.data) {
      return res.data as SiteDTO;
    } else {
      throw new Error('Get site info failed: Empty response');
    }
  } catch (error) {
    console.error('Get site info error:', error);
    throw new Error(
      `Failed to fetch site info: ${
        error instanceof Error ? error.message : 'Unknown error'
      }`,
    );
  }
}
