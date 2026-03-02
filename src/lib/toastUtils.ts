import toast from 'react-hot-toast';

/**
 * Standardized toast utility for consistent user feedback across the app.
 *
 * Usage:
 *   showToast.success('Saved successfully');
 *   showToast.error('Something went wrong');
 *   showToast.loading('Saving...');   // returns toast ID
 *   showToast.dismiss(id);
 */

const DURATION = {
  SUCCESS: 4000,
  ERROR:   6000,
  WARNING: 5000,
  INFO:    4000,
} as const;

export const showToast = {
  success: (message: string) => toast.success(message, { duration: DURATION.SUCCESS }),
  error:   (message: string) => toast.error(message,   { duration: DURATION.ERROR }),
  warning: (message: string) => toast('⚠️ ' + message, { duration: DURATION.WARNING }),
  info:    (message: string) => toast('ℹ️ ' + message,  { duration: DURATION.INFO }),
  loading: (message: string) => toast.loading(message, { duration: 0 }),
  dismiss: (id?: string)     => toast.dismiss(id),
  update:  (id: string, message: string, type: 'success' | 'error' = 'success') => {
    toast.dismiss(id);
    if (type === 'success') toast.success(message, { duration: DURATION.SUCCESS });
    else toast.error(message, { duration: DURATION.ERROR });
  },
};

/**
 * Extract a user-readable error message from any error object.
 */
export const getErrorMessage = (error: unknown, fallback = 'An unexpected error occurred'): string => {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message || fallback;
  if (typeof error === 'object') {
    const e = error as Record<string, unknown>;
    const detail = e?.response as Record<string, unknown> | undefined;
    if (typeof detail?.data === 'object' && detail?.data !== null) {
      const data = detail.data as Record<string, unknown>;
      if (typeof data.message === 'string') return data.message;
      if (typeof data.detail === 'string') return data.detail;
    }
    if (typeof e.message === 'string') return e.message;
  }
  return fallback;
};
