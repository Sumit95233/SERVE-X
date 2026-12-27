/**
 * Escapes special regular expression characters from user-supplied query strings
 * to prevent HTTP 500 regex syntax errors and ReDoS attacks in MongoDB queries.
 */
export const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
