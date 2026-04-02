/**
 * Score Validator — Validates Stableford scores
 * Range: 1-45 points, date must not be in the future
 */

/**
 * Validate a score value
 * @param {number|string} score
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateScore(score) {
  const num = parseInt(score, 10);
  if (isNaN(num)) {
    return { valid: false, error: 'Score must be a number' };
  }
  if (num < 1 || num > 45) {
    return { valid: false, error: 'Score must be between 1 and 45 (Stableford)' };
  }
  return { valid: true };
}

/**
 * Validate a played date
 * @param {string} dateStr - ISO date string (YYYY-MM-DD)
 * @returns {{ valid: boolean, error?: string }}
 */
export function validatePlayedDate(dateStr) {
  if (!dateStr) {
    return { valid: false, error: 'Date is required' };
  }
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    return { valid: false, error: 'Invalid date format' };
  }
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  if (date > today) {
    return { valid: false, error: 'Date cannot be in the future' };
  }
  // Don't allow scores older than 1 year
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  if (date < oneYearAgo) {
    return { valid: false, error: 'Score date cannot be older than 1 year' };
  }
  return { valid: true };
}

/**
 * Validate a complete score entry
 * @param {{ score: number|string, played_date: string }} entry
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateScoreEntry(entry) {
  const errors = [];
  const scoreResult = validateScore(entry.score);
  if (!scoreResult.valid) errors.push(scoreResult.error);
  const dateResult = validatePlayedDate(entry.played_date);
  if (!dateResult.valid) errors.push(dateResult.error);
  return { valid: errors.length === 0, errors };
}

/**
 * Check if user has reached the 5-score limit
 * @param {Array} existingScores - Current scores array
 * @returns {{ atLimit: boolean, count: number }}
 */
export function checkScoreLimit(existingScores) {
  const count = existingScores?.length || 0;
  return {
    atLimit: count >= 5,
    count,
    remaining: Math.max(0, 5 - count),
  };
}
