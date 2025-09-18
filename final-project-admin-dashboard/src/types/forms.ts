// Form data interfaces for type safety
import { FormInstance } from "antd/lib/form";
import { BusinessHours, ContactInfo, ISite } from "./entities";
import { UserRole } from "./enums";

// Option types for form selects
export interface SelectOption {
  label: string;
  value: string;
}

export interface TimezoneOption {
  label: string;
  value: string;
}

export interface RoleOption {
  label: string;
  value: UserRole;
}

export interface SiteFormData {
  name: string;
  url: string;
  timezone: string;
  description?: string;
  businessHours?: BusinessHours;
  contactInfo?: ContactInfo;
  enable?: boolean;
  chatbotInstructions?: string;
}

export interface BotFormData {
  chatbotInstructions?: string;
}

// Configuration tab props interfaces
export interface GeneralTabProps {
  site: ISite;
  form: FormInstance<SiteFormData>;
  businessHours: BusinessHours | undefined;
  contactInfo: ContactInfo | undefined;
  currentTimezone: string;
  canEdit?: boolean | undefined;
  onBusinessHoursChange: (hours: BusinessHours | undefined) => void;
  onContactInfoChange: (info: ContactInfo | undefined) => void;
  onTimezoneChange: (timezone: string) => void;
  onFinish?: (values: SiteFormData) => void;
}

export interface SiteConfigurationProps {
  site: ISite;
  siteForm: FormInstance<SiteFormData>;
  isUpdating: boolean;
  onSaveSiteConfig: (values: SiteFormData) => void;
}

// Form Components
export interface BusinessHoursFormProps {
  value?: BusinessHours;
  onChange?: (value: BusinessHours) => void;
  hideTimezone?: boolean;
  timezone?: string;
}

export interface ContactInfoFormProps {
  value?: ContactInfo;
  onChange?: (value: ContactInfo) => void;
}

export interface SiteConfigurationFormProps {
  initialBusinessHours?: BusinessHours;
  initialContactInfo?: ContactInfo;
  onBusinessHoursChange?: (hours: BusinessHours) => void;
  onContactInfoChange?: (info: ContactInfo) => void;
}
