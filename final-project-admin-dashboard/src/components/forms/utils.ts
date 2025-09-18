import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { BusinessHours, ContactInfo } from "../../types";

// Extend dayjs with timezone support
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Utility functions for working with BusinessHours and ContactInfo
 */

export const businessHoursUtils = {
  /**
   * Check if a business is currently open
   */
  isCurrentlyOpen(businessHours: BusinessHours): boolean {
    const now = dayjs().tz(businessHours.timezone);
    const currentDay = now.format("dddd").toLowerCase() as keyof Omit<
      BusinessHours,
      "timezone"
    >;

    const todayHours = businessHours[currentDay];
    if (!todayHours) return false;

    const currentTime = now.format("HH:mm");
    return currentTime >= todayHours.open && currentTime <= todayHours.close;
  },

  /**
   * Get the next opening time
   */
  getNextOpeningTime(businessHours: BusinessHours): dayjs.Dayjs | null {
    const now = dayjs().tz(businessHours.timezone);
    const days = [
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
      "sunday",
    ];

    // Check today first
    const currentDay = now.format("dddd").toLowerCase() as keyof Omit<
      BusinessHours,
      "timezone"
    >;
    const todayHours = businessHours[currentDay];

    if (todayHours && now.format("HH:mm") < todayHours.open) {
      return now
        .hour(parseInt(todayHours.open.split(":")[0]))
        .minute(parseInt(todayHours.open.split(":")[1]));
    }

    // Check the rest of the week
    let checkDate = now.add(1, "day");
    for (let i = 0; i < 7; i++) {
      const dayName = checkDate.format("dddd").toLowerCase() as keyof Omit<
        BusinessHours,
        "timezone"
      >;
      const dayHours = businessHours[dayName];

      if (dayHours) {
        return checkDate
          .hour(parseInt(dayHours.open.split(":")[0]))
          .minute(parseInt(dayHours.open.split(":")[1]));
      }

      checkDate = checkDate.add(1, "day");
    }

    return null;
  },

  /**
   * Get all working days
   */
  getWorkingDays(businessHours: BusinessHours): string[] {
    const days = [
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
      "sunday",
    ];
    return days.filter(
      day => businessHours[day as keyof Omit<BusinessHours, "timezone">]
    );
  },

  /**
   * Calculate total working hours per week
   */
  getTotalWeeklyHours(businessHours: BusinessHours): number {
    const days = [
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
      "sunday",
    ];
    let totalHours = 0;

    days.forEach(day => {
      const dayHours =
        businessHours[day as keyof Omit<BusinessHours, "timezone">];
      if (dayHours) {
        const open = dayjs(dayHours.open, "HH:mm");
        const close = dayjs(dayHours.close, "HH:mm");
        totalHours += close.diff(open, "hour", true);
      }
    });

    return totalHours;
  },

  /**
   * Format business hours for display
   */
  formatForDisplay(businessHours: BusinessHours): string[] {
    const days = [
      { key: "monday", label: "Mon" },
      { key: "tuesday", label: "Tue" },
      { key: "wednesday", label: "Wed" },
      { key: "thursday", label: "Thu" },
      { key: "friday", label: "Fri" },
      { key: "saturday", label: "Sat" },
      { key: "sunday", label: "Sun" },
    ];

    return days.map(({ key, label }) => {
      const dayHours =
        businessHours[key as keyof Omit<BusinessHours, "timezone">];
      if (!dayHours) return `${label}: Closed`;
      return `${label}: ${dayHours.open} - ${dayHours.close}`;
    });
  },
};

export const contactInfoUtils = {
  /**
   * Validate an email address
   */
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Validate a phone number (basic validation)
   */
  isValidPhone(phone: string): boolean {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ""));
  },

  /**
   * Validate a social media URL
   */
  isValidSocialUrl(
    url: string,
    platform: keyof NonNullable<ContactInfo["socialMedia"]>
  ): boolean {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.toLowerCase();

      switch (platform) {
        case "facebook":
          return (
            hostname.includes("facebook.com") || hostname.includes("fb.com")
          );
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
  },

  /**
   * Get contact methods that are available
   */
  getAvailableContactMethods(contactInfo: ContactInfo): string[] {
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
  },
};
