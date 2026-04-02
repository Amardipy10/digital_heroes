/**
 * Prize Pool Calculator
 * Calculates pool distribution based on active subscriber count
 */

// Prize pool distribution percentages
const POOL_DISTRIBUTION = {
  FIVE_MATCH: 0.40,   // 40% - Jackpot
  FOUR_MATCH: 0.35,   // 35%
  THREE_MATCH: 0.25,  // 25%
};

// Portion of subscription that goes to prize pool (e.g., 30%)
const PRIZE_POOL_PERCENTAGE = 0.30;

// Monthly subscription prices in cents (pence for GBP)
export const PLAN_PRICES = {
  monthly: 999,   // £9.99/month
  yearly: 9900,   // £99.00/year (£8.25/month equivalent)
};

/**
 * Calculate the monthly contribution per user to the prize pool
 * @param {string} planType - 'monthly' or 'yearly'
 * @returns {number} Amount in cents/pence
 */
export function getMonthlyPoolContribution(planType) {
  const price = planType === 'yearly' 
    ? Math.round(PLAN_PRICES.yearly / 12) 
    : PLAN_PRICES.monthly;
  return Math.round(price * PRIZE_POOL_PERCENTAGE);
}

/**
 * Calculate the charity contribution
 * @param {string} planType - 'monthly' or 'yearly'
 * @param {number} charityPercentage - User's chosen percentage (min 10%)
 * @returns {number} Amount in cents/pence
 */
export function getCharityContribution(planType, charityPercentage = 10) {
  const price = planType === 'yearly'
    ? Math.round(PLAN_PRICES.yearly / 12)
    : PLAN_PRICES.monthly;
  return Math.round(price * (charityPercentage / 100));
}

/**
 * Calculate the total prize pool for the month
 * @param {Object[]} activeSubscriptions - Array of active subscriptions
 * @param {number} jackpotRollover - Accumulated jackpot from previous months (in cents)
 * @returns {Object} Pool breakdown
 */
export function calculatePrizePool(activeSubscriptions, jackpotRollover = 0) {
  let totalPool = jackpotRollover;

  activeSubscriptions.forEach(sub => {
    totalPool += getMonthlyPoolContribution(sub.plan_type);
  });

  return {
    totalPool,
    fiveMatchPool: Math.round(totalPool * POOL_DISTRIBUTION.FIVE_MATCH),
    fourMatchPool: Math.round(totalPool * POOL_DISTRIBUTION.FOUR_MATCH),
    threeMatchPool: Math.round(totalPool * POOL_DISTRIBUTION.THREE_MATCH),
    subscriberCount: activeSubscriptions.length,
    jackpotRollover,
  };
}

/**
 * Calculate prize per winner in each tier
 * @param {Object} poolBreakdown - From calculatePrizePool
 * @param {Object} winnersPerTier - { fiveMatch: n, fourMatch: n, threeMatch: n }
 * @returns {Object} Prize amounts per winner per tier
 */
export function calculatePrizesPerWinner(poolBreakdown, winnersPerTier) {
  const { fiveMatchPool, fourMatchPool, threeMatchPool } = poolBreakdown;
  
  const fiveMatchPrize = winnersPerTier.fiveMatch > 0 
    ? Math.round(fiveMatchPool / winnersPerTier.fiveMatch) 
    : 0;
  
  const fourMatchPrize = winnersPerTier.fourMatch > 0 
    ? Math.round(fourMatchPool / winnersPerTier.fourMatch) 
    : 0;
  
  const threeMatchPrize = winnersPerTier.threeMatch > 0 
    ? Math.round(threeMatchPool / winnersPerTier.threeMatch) 
    : 0;

  // If no 5-match winner, jackpot rolls over
  const newJackpotRollover = winnersPerTier.fiveMatch === 0 ? fiveMatchPool : 0;

  return {
    fiveMatchPrize,
    fourMatchPrize,
    threeMatchPrize,
    jackpotRollover: newJackpotRollover,
  };
}

/**
 * Format amount from cents to display currency
 * @param {number} amountInCents
 * @returns {string}
 */
export function formatCurrency(amountInCents) {
  return `£${(amountInCents / 100).toFixed(2)}`;
}

/**
 * Format amount from cents to whole pounds
 * @param {number} amountInCents
 * @returns {string}
 */
export function formatCurrencyShort(amountInCents) {
  const pounds = amountInCents / 100;
  if (pounds >= 1000) {
    return `£${(pounds / 1000).toFixed(1)}k`;
  }
  return `£${pounds.toFixed(0)}`;
}
