import { format, parseISO } from 'date-fns';

export const formatDate = (date, formatStr = 'dd/MM/yyyy HH:mm') => {
  if (!date) return '-';
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, formatStr);
  } catch (error) {
    return '-';
  }
};

export const formatTime = (date) => {
  return formatDate(date, 'HH:mm:ss');
};

export const formatDateOnly = (date) => {
  return formatDate(date, 'dd/MM/yyyy');
};

export const formatDuration = (minutes) => {
  if (!minutes) return '0 min';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}min`;
  }
  return `${mins}min`;
};

export const formatPercentage = (value) => {
  if (value === null || value === undefined) return '0%';
  return `${Number(value).toFixed(1)}%`;
};

