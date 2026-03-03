import toast from 'react-hot-toast';
import { TOAST_DURATION } from '@/constants/timing';

/**
 * Standardized toast utility for consistent user feedback across the app.
 *
 * Usage:
 *   showToast.success('Saved successfully');
 *   showToast.error('Something went wrong');
 *   showToast.loading('Saving...');   // returns toast ID
 *   showToast.dismiss(id);
 */

export const showToast = {
  success: (message: string) => toast.success(message, { duration: TOAST_DURATION.SUCCESS }),
  error:   (message: string) => toast.error(message,   { duration: TOAST_DURATION.ERROR }),
  warning: (message: string) => toast('⚠️ ' + message, { duration: TOAST_DURATION.WARNING }),
  info:    (message: string) => toast('ℹ️ ' + message,  { duration: TOAST_DURATION.INFO }),
  loading: (message: string) => toast.loading(message, { duration: TOAST_DURATION.LOADING }),
  dismiss: (id?: string)     => toast.dismiss(id),
  update:  (id: string, message: string, type: 'success' | 'error' = 'success') => {
    toast.dismiss(id);
    if (type === 'success') toast.success(message, { duration: TOAST_DURATION.SUCCESS });
    else toast.error(message, { duration: TOAST_DURATION.ERROR });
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
