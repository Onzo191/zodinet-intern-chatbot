import { ContactInfo } from "../../src/types";

// Format contact info for display
export const formatContactInfo = (contactInfo?: ContactInfo): string => {
  if (!contactInfo) return "Not set";

  const parts: string[] = [];

  if (contactInfo.email) parts.push(`Email: ${contactInfo.email}`);
  if (contactInfo.phone) parts.push(`Phone: ${contactInfo.phone}`);
  if (contactInfo.address) parts.push(`Address: ${contactInfo.address}`);

  if (contactInfo.socialMedia) {
    const social = contactInfo.socialMedia;
    const socialParts: string[] = [];
    if (social.facebook) socialParts.push("Facebook");
    if (social.twitter) socialParts.push("Twitter");
    if (social.instagram) socialParts.push("Instagram");
    if (social.linkedin) socialParts.push("LinkedIn");

    if (socialParts.length > 0) {
      parts.push(`Social: ${socialParts.join(", ")}`);
    }
  }

  return parts.length > 0 ? parts.join(" | ") : "Not set";
};

// Get contact info summary for sorting/comparison
export const getContactInfoSummary = (contactInfo?: ContactInfo): string => {
  if (!contactInfo) return "";

  // Use email as primary sort key, fallback to phone, then address
  return contactInfo.email || contactInfo.phone || contactInfo.address || "";
};

// Validate an email address
export const isValidEmail = (email?: string): boolean => {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate a phone number (basic validation)
export const isValidPhone = (phone?: string): boolean => {
  if (!phone) return false;
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ""));
};

// Validate a social media URL
export const isValidSocialUrl = (
  url?: string,
  platform?: keyof NonNullable<ContactInfo["socialMedia"]>
): boolean => {
  if (!url || !platform) return false;

  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();

    switch (platform) {
      case "facebook":
        return hostname.includes("facebook.com") || hostname.includes("fb.com");
      case "twitter":
        return hostname.includes("twitter.com") || hostname.includes("x.com");
      case "instagram":
        return hostname.includes("instagram.com");
      case "linkedin":
        return hostname.includes("linkedin.com");
      default:
        return true;
    }
  } catch {
    return false;
  }
};

// Get contact methods that are available
export const getAvailableContactMethods = (
  contactInfo?: ContactInfo
): string[] => {
  if (!contactInfo) return [];

  const methods: string[] = [];

  if (contactInfo.email) methods.push("Email");
  if (contactInfo.phone) methods.push("Phone");
  if (contactInfo.address) methods.push("Address");

  const social = contactInfo.socialMedia;
  if (social) {
    if (social.facebook) methods.push("Facebook");
    if (social.twitter) methods.push("Twitter");
    if (social.instagram) methods.push("Instagram");
    if (social.linkedin) methods.push("LinkedIn");
  }

  return methods;
};

// Check if contact info is complete (has at least email or phone)
export const isContactInfoComplete = (contactInfo?: ContactInfo): boolean => {
  if (!contactInfo) return false;
  return !!(contactInfo.email || contactInfo.phone);
};

// Get primary contact method
export const getPrimaryContactMethod = (contactInfo?: ContactInfo): string => {
  if (!contactInfo) return "None";

  if (contactInfo.email) return contactInfo.email;
  if (contactInfo.phone) return contactInfo.phone;
  if (contactInfo.address) return contactInfo.address;

  return "None";
};
