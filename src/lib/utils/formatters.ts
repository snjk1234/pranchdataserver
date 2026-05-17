/**
 * Formats an ISO date string into a highly readable human format.
 * Supports localized output.
 */
export function formatDate(dateString: string | null | undefined, locale = 'ar-EG'): string {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (e) {
    return dateString;
  }
}

/**
 * Strips serials and inputs to clear spaces and normalize casing.
 */
export function normalizeCode(str: string): string {
  return str.replace(/\s+/g, '').toUpperCase();
}

/**
 * Truncates text with an ellipsis if it exceeds the maxLength.
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}
