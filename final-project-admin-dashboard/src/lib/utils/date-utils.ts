export function getDurationString(startedAt?: string, closedAt?: string) {
  if (!startedAt) return "Unknown";
  const start = new Date(startedAt);
  const end = closedAt ? new Date(closedAt) : new Date();
  const diffMs = end.getTime() - start.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins} minutes`;
}
