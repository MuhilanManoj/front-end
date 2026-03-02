/**
 * App-wide constants.
 * Update these values to match your product's requirements.
 */

export const TOAST_DURATION = {
  SUCCESS: 4000,
  ERROR:   6000,
  WARNING: 5000,
  INFO:    4000,
  LOADING: 0,     // No auto-dismiss for loading toasts
} as const;

export const UI_DELAY = {
  FOCUS_DELAY:           100,
  FLASH_DURATION:        500,
  FORM_SUBMISSION_DELAY: 500,
} as const;

export const PAGINATION = {
  DEFAULT_LIMIT: 10,
} as const;

export const FILE_CONSTANTS = {
  MAX_UPLOAD_SIZE_MB:    10,
  MAX_UPLOAD_SIZE_BYTES: 10 * 1024 * 1024,
} as const;

export const API_CONSTANTS = {
  MAX_AMOUNT:             10_000_000,
  MIN_AMOUNT:             0,
  MAX_DESCRIPTION_LENGTH: 200,
  MAX_NOTES_LENGTH:       500,
} as const;

export const REQUEST_TIMING = {
  TIMEOUT_MS:        15_000,
  DEBOUNCE_DELAY_MS: 400,
  MAX_RETRIES:       2,
} as const;
