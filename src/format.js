export function formatDateVN(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}

export function formatTimeRange(startTime, endTime) {
  return `${startTime}\u2013${endTime}`;
}

export function formatBookingSchedule(isoDate, startTime, endTime) {
  return `${formatDateVN(isoDate)} \u00b7 ${formatTimeRange(startTime, endTime)}`;
}
