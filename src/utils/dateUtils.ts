// [15] Centralized Date Formatting
// Uses Intl.DateTimeFormat with caching for performance

const formatters: Record<string, Intl.DateTimeFormat> = {};

const getFormatter = (options: Intl.DateTimeFormatOptions = {}) => {
  const key = JSON.stringify(options);
  if (!formatters[key]) {
    formatters[key] = new Intl.DateTimeFormat('en-GB', options);
  }
  return formatters[key];
};

export const formatDate = (date: string | Date | null): string => {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return getFormatter({
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
};

export const formatShortDate = (date: string | Date | null): string => {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return getFormatter({ day: 'numeric', month: 'short' }).format(d);
};

export const formatDayDate = (date: string | Date | null): string => {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return getFormatter({
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(d);
};

export const formatDateTime = (date: string | Date | null): string => {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return getFormatter({
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
};
