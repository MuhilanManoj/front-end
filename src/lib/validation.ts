/**
 * Generic input validation and sanitization utilities.
 * Add domain-specific validators below as your project grows.
 */

import { API_CONSTANTS } from '@/constants/timing';

// ─── Sanitization ────────────────────────────────────────────────────

/**
 * Sanitizes text input by:
 * 1. Removing control characters (except newlines and tabs)
 * 2. Escaping HTML entities to prevent XSS
 * 3. Trimming whitespace
 *
 * Safe for any text field before sending to API.
 *
 * @example
 * sanitizeTextInput('<script>alert("xss")</script>')
 * // Returns: '&lt;script&gt;alert("xss")&lt;/script&gt;'
 *
 * @param text - The raw user input
 * @returns Sanitized text safe for display and API calls
 */
export const sanitizeTextInput = (text: string): string => {
  if (!text || typeof text !== 'string') return '';

  // Remove dangerous control characters (but keep \n, \r, \t)
  // eslint-disable-next-line no-control-regex
  let sanitized = text.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '');

  // Escape HTML entities to prevent XSS attacks
  const htmlEscapeMap: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };

  sanitized = sanitized.replace(/[&<>"'/]/g, (char) => htmlEscapeMap[char]);

  return sanitized.trim();
};

/**
 * Strips all HTML tags from text.
 * Use this when you want to completely remove HTML markup.
 *
 * @example
 * stripHtmlTags('<p>Hello <b>World</b></p>')
 * // Returns: 'Hello World'
 */
export const stripHtmlTags = (text: string): string => {
  if (!text || typeof text !== 'string') return '';
  return text.replace(/<[^>]*>/g, '').trim();
};

// ─── Common validation patterns ──────────────────────────────────────
export const VALIDATION_PATTERNS = {
  EMAIL:        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  PHONE_IN:     /^[6789]\d{9}$/,           // Indian mobile (10 digits)
  POSTAL_IN:    /^[1-9][0-9]{5}$/,         // Indian PIN code
  UUID:         /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  URL:          /^https?:\/\/[^\s]+$/,
} as const;

// ─── Field validators ────────────────────────────────────────────────

export const validateEmail = (email: string): { isValid: boolean; error: string | null } => {
  if (!email.trim()) return { isValid: false, error: 'Email is required' };
  if (!VALIDATION_PATTERNS.EMAIL.test(email)) return { isValid: false, error: 'Invalid email format' };
  return { isValid: true, error: null };
};

export const validateRequired = (value: string, fieldName = 'This field'): { isValid: boolean; error: string | null } => {
  if (!value.trim()) return { isValid: false, error: `${fieldName} is required` };
  return { isValid: true, error: null };
};

export const validateMinLength = (value: string, min: number, fieldName = 'This field'): { isValid: boolean; error: string | null } => {
  if (value.trim().length < min) return { isValid: false, error: `${fieldName} must be at least ${min} characters` };
  return { isValid: true, error: null };
};

export const validateMaxLength = (value: string, max: number, fieldName = 'This field'): { isValid: boolean; error: string | null } => {
  if (value.trim().length > max) return { isValid: false, error: `${fieldName} must be less than ${max} characters` };
  return { isValid: true, error: null };
};

export const validateAmount = (amount: string): { isValid: boolean; error: string | null; value: number } => {
  const parsed = parseFloat(amount);
  if (isNaN(parsed)) return { isValid: false, error: 'Amount must be a valid number', value: 0 };
  if (parsed <= 0) return { isValid: false, error: 'Amount must be greater than 0', value: 0 };
  if (parsed > API_CONSTANTS.MAX_AMOUNT) return { isValid: false, error: `Amount cannot exceed ${API_CONSTANTS.MAX_AMOUNT.toLocaleString()}`, value: 0 };
  return { isValid: true, error: null, value: parsed };
};

// ─── Name utilities ──────────────────────────────────────────────────

/**
 * Capitalizes first letter of each word.
 * 2-letter words are fully capitalized (e.g. initials).
 */
export const capitalizeName = (name: string): string => {
  if (!name?.trim()) return '';
  return name.toLowerCase().split(/\s+/).filter(Boolean).map(word =>
    word.length === 2 ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
};
