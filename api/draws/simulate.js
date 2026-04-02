import { supabaseAdmin, getUser, isAdmin, handleCors, errorResponse } from '../_utils.js';

// Same draw engine as run.js but returns results without persisting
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
    for (let j = 0; j < maxFreq - frequency[num]; j++) weighted.push(num);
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

function calculateMatches(entry, winning) {
  const winSet = new Set(winning);
  const matched = entry.filter(n => winSet.has(n));
  return { matchCount: matched.length, matchedNumbers: matched };
}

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
    const { drawType = 'random' } = req.body;

    // Get active subscribers
    const { data: subs } = await supabaseAdmin
      .from('subscriptions')
      .select('user_id')
      .eq('status', 'active');

    const userIds = (subs || []).map(s => s.user_id);

    // Fetch all scores
    const { data: allScores } = await supabaseAdmin
      .from('scores')
      .select('user_id, score')
      .in('user_id', userIds.length > 0 ? userIds : ['none'])
      .order('played_date', { ascending: false });

    const userScores = {};
    (allScores || []).forEach(s => {
      if (!userScores[s.user_id]) userScores[s.user_id] = [];
      if (userScores[s.user_id].length < 5) userScores[s.user_id].push(s.score);
    });

    const eligible = Object.entries(userScores)
      .filter(([, scores]) => scores.length === 5)
      .map(([userId, scores]) => ({ userId, scores }));

    const allVals = (allScores || []).map(s => s.score);
    const winningNumbers = drawType === 'algorithmic'
      ? generateAlgorithmicDraw(allVals)
      : generateRandomDraw();

    const contribution = Math.round(999 * 0.30);
    const totalPool = (subs || []).length * contribution;

    const results = eligible.map(({ userId, scores }) => {
      const { matchCount, matchedNumbers } = calculateMatches(scores, winningNumbers);
      return { userId, scores, matchCount, matchedNumbers };
    }).sort((a, b) => b.matchCount - a.matchCount);

    const winnersPerTier = {
      five: results.filter(r => r.matchCount === 5).length,
      four: results.filter(r => r.matchCount === 4).length,
      three: results.filter(r => r.matchCount === 3).length,
    };

    return res.status(200).json({
      simulation: true,
      winningNumbers,
      drawType,
      totalPool,
      fiveMatchPool: Math.round(totalPool * 0.40),
      fourMatchPool: Math.round(totalPool * 0.35),
      threeMatchPool: Math.round(totalPool * 0.25),
      winnersPerTier,
      totalEntries: eligible.length,
      totalSubscribers: (subs || []).length,
      results: results.slice(0, 20),
    });
  } catch (err) {
    console.error('Simulate error:', err);
    return errorResponse(res, 500, 'Failed to simulate draw');
  }
}
