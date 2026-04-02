/**
 * Draw Engine — Random & Algorithmic draw logic
 * Generates winning numbers for the monthly draw
 */

/**
 * Generate random draw numbers (lottery-style)
 * @returns {number[]} Array of 5 unique numbers between 1-45
 */
export function generateRandomDraw() {
  const numbers = new Set();
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1);
  }
  return Array.from(numbers).sort((a, b) => a - b);
}

/**
 * Generate algorithmic draw numbers weighted by user score frequency
 * @param {number[]} allUserScores - All scores from all users
 * @returns {number[]} Array of 5 unique numbers between 1-45
 */
export function generateAlgorithmicDraw(allUserScores) {
  if (!allUserScores || allUserScores.length === 0) {
    return generateRandomDraw();
  }

  // Calculate frequency of each score
  const frequency = {};
  for (let i = 1; i <= 45; i++) frequency[i] = 0;
  allUserScores.forEach(s => {
    if (s >= 1 && s <= 45) frequency[s] = (frequency[s] || 0) + 1;
  });

  // Create weighted array — less frequent scores have higher weight
  const maxFreq = Math.max(...Object.values(frequency)) + 1;
  const weighted = [];
  for (let num = 1; num <= 45; num++) {
    const weight = maxFreq - frequency[num]; // inverse frequency
    for (let j = 0; j < weight; j++) {
      weighted.push(num);
    }
  }

  // Pick 5 unique numbers from weighted pool
  const numbers = new Set();
  let attempts = 0;
  while (numbers.size < 5 && attempts < 1000) {
    const idx = Math.floor(Math.random() * weighted.length);
    numbers.add(weighted[idx]);
    attempts++;
  }

  // Fallback if we somehow can't get 5 unique
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1);
  }

  return Array.from(numbers).sort((a, b) => a - b);
}

/**
 * Calculate matches between user's entry numbers and winning numbers
 * @param {number[]} entryNumbers - User's 5 score numbers
 * @param {number[]} winningNumbers - Draw's winning numbers
 * @returns {{ matchCount: number, matchedNumbers: number[] }}
 */
export function calculateMatches(entryNumbers, winningNumbers) {
  const winSet = new Set(winningNumbers);
  const matchedNumbers = entryNumbers.filter(n => winSet.has(n));
  return {
    matchCount: matchedNumbers.length,
    matchedNumbers
  };
}

/**
 * Get the tier name based on match count
 * @param {number} matchCount
 * @returns {string|null}
 */
export function getMatchTier(matchCount) {
  switch (matchCount) {
    case 5: return '5-Number Match';
    case 4: return '4-Number Match';
    case 3: return '3-Number Match';
    default: return null;
  }
}
