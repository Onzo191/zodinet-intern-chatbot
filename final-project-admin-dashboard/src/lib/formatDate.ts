import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * @param date UTC date string or Date object
 * @param format Format string (default: 'YYYY-MM-DD HH:mm:ss')
 */
export function formatDateLocal(
  date: string | Date,
  format = "YYYY-MM-DD HH:mm:ss"
) {
  if (!date) return "";
  return dayjs.utc(date).tz(dayjs.tz.guess()).format(format);
}
