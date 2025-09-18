import { BusinessHours } from "../../src/types";

// Format business hours for display
export const formatBusinessHours = (businessHours?: BusinessHours): string => {
  if (!businessHours) return "Not set";

  const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ] as const;
  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const openDays = days
    .map((day, index) => {
      const hours = businessHours[day];
      if (hours) {
        return `${dayLabels[index]}: ${hours.open}-${hours.close}`;
      }
      return null;
    })
    .filter(Boolean);

  if (openDays.length === 0) return "Closed all days";

  // If all weekdays have same hours, group them
  const weekdayHours = days.slice(0, 5).map(day => businessHours[day]);
  const allWeekdaysSame = weekdayHours.every(
    hours =>
      hours &&
      weekdayHours[0] &&
      hours.open === weekdayHours[0].open &&
      hours.close === weekdayHours[0].close
  );

  if (allWeekdaysSame && weekdayHours[0]) {
    const weekendHours = [businessHours.saturday, businessHours.sunday];
    const hasWeekend = weekendHours.some(Boolean);

    if (!hasWeekend) {
      return `Mon-Fri: ${weekdayHours[0].open}-${weekdayHours[0].close}`;
    }
  }

  return openDays.join(", ");
};

// Get business hours summary for sorting/comparison
export const getBusinessHoursSummary = (
  businessHours?: BusinessHours
): string => {
  if (!businessHours) return "";

  const formatted = formatBusinessHours(businessHours);
  return formatted === "Not set" ? "" : formatted;
};

// Check if business hours are currently open
export const isCurrentlyOpen = (businessHours?: BusinessHours): boolean => {
  if (!businessHours) return false;

  const now = new Date();
  const dayNames = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ] as const;
  const currentDay = dayNames[now.getDay()];

  const todayHours = businessHours[currentDay];
  if (!todayHours) return false;

  const currentTime = now.toTimeString().slice(0, 5); // HH:MM format
  return currentTime >= todayHours.open && currentTime <= todayHours.close;
};

// Get working days
export const getWorkingDays = (businessHours?: BusinessHours): string[] => {
  if (!businessHours) return [];

  const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ] as const;

  return days.filter(day => businessHours[day]);
};

// Calculate total working hours per week
export const getTotalWeeklyHours = (businessHours?: BusinessHours): number => {
  if (!businessHours) return 0;

  const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ] as const;

  let totalHours = 0;

  days.forEach(day => {
    const dayHours = businessHours[day];
    if (dayHours) {
      const [openHour, openMinute] = dayHours.open.split(":").map(Number);
      const [closeHour, closeMinute] = dayHours.close.split(":").map(Number);

      const openTime = openHour + openMinute / 60;
      const closeTime = closeHour + closeMinute / 60;

      totalHours += closeTime - openTime;
    }
  });

  return totalHours;
};
