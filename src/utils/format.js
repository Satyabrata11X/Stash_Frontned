export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const absSeconds = Math.abs(diffSeconds);

  if (absSeconds < 60) return 'just now';
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  const absMinutes = Math.round(absSeconds / 60);
  if (absMinutes < 60) return rtf.format(Math.round(diffSeconds / 60), 'minute');

  const absHours = Math.round(absMinutes / 60);
  if (absHours < 24) return rtf.format(Math.round(diffSeconds / 3600), 'hour');

  const absDays = Math.round(absHours / 24);
  if (absDays < 30) return rtf.format(Math.round(diffSeconds / 86400), 'day');

  return formatDate(value);
}

export function getInitials(firstName, lastName, email) {
  const f = (firstName || '').trim();
  const l = (lastName || '').trim();
  if (f && l) return `${f[0]}${l[0]}`.toUpperCase();
  if (f) return f.slice(0, 2).toUpperCase();
  if (email) return email.slice(0, 2).toUpperCase();
  return 'ST';
}

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Please check your connection and try again.';
    }
    return 'Unable to reach the STASH server. Please verify the backend is running and your connection is active.';
  }

  const { status, data } = error.response;

  if (typeof data === 'string' && data.trim()) {
    return data.trim();
  }

  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message;
    }
    // Field validation map from GlobalExceptionHandler (MethodArgumentNotValidException)
    const fieldMessages = Object.values(data).filter(
      (v) => typeof v === 'string' && v.trim()
    );
    if (fieldMessages.length > 0) {
      return fieldMessages.join(' ');
    }
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error;
    }
  }

  switch (status) {
    case 400:
      return 'Please check your input and try again.';
    case 401:
      return 'Your session has expired or your credentials are invalid.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource could not be found.';
    case 409:
      return 'This resource already exists or conflicts with existing data.';
    default:
      if (status >= 500) {
        return 'The server encountered an error. Please try again later.';
      }
      return fallback;
  }
}

export function extractFieldErrors(error) {
  const data = error?.response?.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
  if (typeof data.message === 'string' && Object.keys(data).length === 1) return {};
  const result = {};
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string' && key !== 'error' && key !== 'path' && key !== 'timestamp') {
      result[key] = value;
    }
  }
  return result;
}
