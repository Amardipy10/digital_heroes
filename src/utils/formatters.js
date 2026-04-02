/**
 * Utility formatters for dates, currency, and general display
 */

/**
 * Format a date string to a readable format
 * @param {string|Date} date
 * @param {Object} options - Intl.DateTimeFormat options
 * @returns {string}
 */
export function formatDate(date, options = {}) {
  if (!date) return 'N/A';
  const d = new Date(date);
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  });
}

/**
 * Format date to relative time (e.g., "2 days ago")
 * @param {string|Date} date
 * @returns {string}
 */
export function formatRelativeTime(date) {
  if (!date) return 'N/A';
  const now = new Date();
  const d = new Date(date);
  const diff = now - d;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 30) return formatDate(date);
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} min${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
}

/**
 * Format month/year to display string
 * @param {number} month - 1-12
 * @param {number} year
 * @returns {string}
 */
export function formatMonthYear(month, year) {
  const date = new Date(year, month - 1);
  return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

/**
 * Get score color class based on value
 * @param {number} score - 1-45
 * @returns {string} CSS color variable
 */
export function getScoreColor(score) {
  if (score >= 36) return 'var(--color-secondary)';     // Excellent
  if (score >= 28) return 'var(--color-primary-light)';  // Good
  if (score >= 18) return 'var(--color-gold)';           // Average
  return 'var(--color-accent)';                          // Below average
}

/**
 * Get score label based on value
 * @param {number} score - 1-45
 * @returns {string}
 */
export function getScoreLabel(score) {
  if (score >= 36) return 'Excellent';
  if (score >= 28) return 'Good';
  if (score >= 18) return 'Average';
  return 'Needs Improvement';
}

/**
 * Get subscription status style
 * @param {string} status
 * @returns {{ color: string, label: string }}
 */
export function getSubscriptionStatus(status) {
  switch (status) {
    case 'active':
      return { color: 'success', label: 'Active' };
    case 'past_due':
      return { color: 'warning', label: 'Past Due' };
    case 'cancelled':
      return { color: 'danger', label: 'Cancelled' };
    case 'lapsed':
      return { color: 'danger', label: 'Lapsed' };
    default:
      return { color: 'warning', label: 'Inactive' };
  }
}

/**
 * Get payment status style
 * @param {string} status
 * @returns {{ color: string, label: string }}
 */
export function getPaymentStatus(status) {
  switch (status) {
    case 'paid':
      return { color: 'success', label: 'Paid' };
    case 'pending':
      return { color: 'warning', label: 'Pending' };
    default:
      return { color: 'danger', label: status };
  }
}

/**
 * Truncate text with ellipsis
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function truncateText(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * Generate initials from name
 * @param {string} name
 * @returns {string}
 */
export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
