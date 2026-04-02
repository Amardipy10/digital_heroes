import { supabaseAdmin, getUser, isAdmin, handleCors, errorResponse } from '../_utils.js';

// Draw engine logic (duplicated from frontend for server-side execution)
function generateRandomDraw() {
  const numbers = new Set();
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1);
  }
  return Array.from(numbers).sort((a, b) => a - b);
}

function generateAlgorithmicDraw(allScores) {
  if (!allScores || allScores.length === 0) return generateRandomDraw();
  const frequency = {};
  for (let i = 1; i <= 45; i++) frequency[i] = 0;
  allScores.forEach(s => {
    if (s >= 1 && s <= 45) frequency[s] = (frequency[s] || 0) + 1;
  });
  const maxFreq = Math.max(...Object.values(frequency)) + 1;
  const weighted = [];
  for (let num = 1; num <= 45; num++) {
    const weight = maxFreq - frequency[num];
    for (let j = 0; j < weight; j++) weighted.push(num);
  }
  const numbers = new Set();
  let attempts = 0;
  while (numbers.size < 5 && attempts < 1000) {
    numbers.add(weighted[Math.floor(Math.random() * weighted.length)]);
    attempts++;
  }
  while (numbers.size < 5) numbers.add(Math.floor(Math.random() * 45) + 1);
  return Array.from(numbers).sort((a, b) => a - b);
}

function calculateMatches(entryNumbers, winningNumbers) {
  const winSet = new Set(winningNumbers);
  const matched = entryNumbers.filter(n => winSet.has(n));
  return { matchCount: matched.length, matchedNumbers: matched };
}

const POOL_DISTRIBUTION = { FIVE: 0.40, FOUR: 0.35, THREE: 0.25 };
const PRIZE_POOL_PERCENTAGE = 0.30;

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  if (req.method !== 'POST') {
    return errorResponse(res, 405, 'Method not allowed');
  }

  const user = await getUser(req);
  if (!user || !(await isAdmin(user.id))) {
    return errorResponse(res, 403, 'Admin access required');
  }

  try {
    const { drawType = 'random', month, year } = req.body;
    const drawMonth = month || new Date().getMonth() + 1;
    const drawYear = year || new Date().getFullYear();

    // Get all active subscribers with scores
    const { data: activeUsers } = await supabaseAdmin
      .from('subscriptions')
      .select('user_id, plan_type')
      .eq('status', 'active');

    if (!activeUsers || activeUsers.length === 0) {
      return errorResponse(res, 400, 'No active subscribers to run a draw');
    }

    // Fetch scores for all active users
    const userIds = activeUsers.map(s => s.user_id);
    const { data: allScores } = await supabaseAdmin
      .from('scores')
      .select('user_id, score')
      .in('user_id', userIds)
      .order('played_date', { ascending: false });

    // Group scores by user (latest 5)
    const userScores = {};
    (allScores || []).forEach(s => {
      if (!userScores[s.user_id]) userScores[s.user_id] = [];
      if (userScores[s.user_id].length < 5) userScores[s.user_id].push(s.score);
    });

    // Only include users with exactly 5 scores
    const eligibleUsers = Object.entries(userScores)
      .filter(([, scores]) => scores.length === 5)
      .map(([userId, scores]) => ({ userId, scores }));

    // Generate winning numbers
    const allScoreValues = (allScores || []).map(s => s.score);
    const winningNumbers = drawType === 'algorithmic'
      ? generateAlgorithmicDraw(allScoreValues)
      : generateRandomDraw();

    // Calculate total pool
    const monthlyContribution = Math.round(999 * PRIZE_POOL_PERCENTAGE); // £9.99 * 30%
    const totalPool = activeUsers.length * monthlyContribution;
    const fiveMatchPool = Math.round(totalPool * POOL_DISTRIBUTION.FIVE);
    const fourMatchPool = Math.round(totalPool * POOL_DISTRIBUTION.FOUR);
    const threeMatchPool = Math.round(totalPool * POOL_DISTRIBUTION.THREE);

    // Calculate results for each eligible user
    const results = eligibleUsers.map(({ userId, scores }) => {
      const { matchCount, matchedNumbers } = calculateMatches(scores, winningNumbers);
      return { userId, scores, matchCount, matchedNumbers };
    });

    const winnersPerTier = {
      five: results.filter(r => r.matchCount === 5).length,
      four: results.filter(r => r.matchCount === 4).length,
      three: results.filter(r => r.matchCount === 3).length,
    };

    const prizesPerWinner = {
      five: winnersPerTier.five > 0 ? Math.round(fiveMatchPool / winnersPerTier.five) : 0,
      four: winnersPerTier.four > 0 ? Math.round(fourMatchPool / winnersPerTier.four) : 0,
      three: winnersPerTier.three > 0 ? Math.round(threeMatchPool / winnersPerTier.three) : 0,
    };

    const jackpotRollover = winnersPerTier.five === 0 ? fiveMatchPool : 0;

    // Create draw record
    const { data: draw, error: drawError } = await supabaseAdmin
      .from('draws')
      .insert({
        draw_date: new Date().toISOString().split('T')[0],
        month: drawMonth,
        year: drawYear,
        status: 'completed',
        draw_type: drawType,
        winning_numbers: winningNumbers,
        total_pool: totalPool,
        five_match_pool: fiveMatchPool,
        four_match_pool: fourMatchPool,
        three_match_pool: threeMatchPool,
        jackpot_rollover: jackpotRollover,
        created_by: user.id,
      })
      .select()
      .single();

    if (drawError) throw drawError;

    // Create entries and results
    for (const result of results) {
      await supabaseAdmin.from('draw_entries').insert({
        draw_id: draw.id,
        user_id: result.userId,
        entry_numbers: result.scores,
      });

      let prize = 0;
      if (result.matchCount === 5) prize = prizesPerWinner.five;
      else if (result.matchCount === 4) prize = prizesPerWinner.four;
      else if (result.matchCount === 3) prize = prizesPerWinner.three;

      if (result.matchCount >= 3) {
        await supabaseAdmin.from('draw_results').insert({
          draw_id: draw.id,
          user_id: result.userId,
          matched_numbers: result.matchedNumbers,
          match_count: result.matchCount,
          prize_amount: prize,
        });
      }
    }

    return res.status(200).json({
      draw,
      winningNumbers,
      totalPool,
      winnersPerTier,
      prizesPerWinner,
      jackpotRollover,
      totalEntries: eligibleUsers.length,
      results: results.filter(r => r.matchCount >= 3),
    });
  } catch (err) {
    console.error('Draw run error:', err);
    return errorResponse(res, 500, 'Failed to run draw');
  }
}
