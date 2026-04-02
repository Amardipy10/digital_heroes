import { supabaseAdmin, getUser, isAdmin, handleCors, errorResponse } from './_utils.js';

function generateRandomDraw() {
  const numbers = new Set();
  while (numbers.size < 5) numbers.add(Math.floor(Math.random() * 45) + 1);
  return Array.from(numbers).sort((a, b) => a - b);
}

function generateAlgorithmicDraw(allScores) {
  if (!allScores || allScores.length === 0) return generateRandomDraw();
  const frequency = {};
  for (let i = 1; i <= 45; i++) frequency[i] = 0;
  allScores.forEach(s => { if (s >= 1 && s <= 45) frequency[s] = (frequency[s] || 0) + 1; });
  const maxFreq = Math.max(...Object.values(frequency)) + 1;
  const weighted = [];
  for (let num = 1; num <= 45; num++) {
    for (let j = 0; j < maxFreq - frequency[num]; j++) weighted.push(num);
  }
  const numbers = new Set();
  let attempts = 0;
  while (numbers.size < 5 && attempts < 1000) { numbers.add(weighted[Math.floor(Math.random() * weighted.length)]); attempts++; }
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

  const path = req.url.split('?')[0];

  // ============================================
  // INDEX (/api/draws)
  // ============================================
  if (path === '/api/draws' || path === '/api/draws/') {
    if (req.method !== 'GET') return errorResponse(res, 405, 'Method not allowed');
    try {
      const user = await getUser(req);
      const admin = user ? await isAdmin(user.id) : false;

      let query = supabaseAdmin.from('draws').select('*').order('created_at', { ascending: false });
      if (!admin) query = query.eq('status', 'published');

      const { data, error } = await query;
      if (error) throw error;

      let userEntries = [], userResults = [];
      if (user) {
        const { data: entries } = await supabaseAdmin.from('draw_entries').select('*').eq('user_id', user.id);
        userEntries = entries || [];
        const { data: results } = await supabaseAdmin.from('draw_results').select('*').eq('user_id', user.id);
        userResults = results || [];
      }

      return res.status(200).json({ draws: data, userEntries, userResults });
    } catch (err) { return errorResponse(res, 500, 'Failed to fetch draws'); }
  }

  // Admin access required for the following
  const user = await getUser(req);
  if (!user || !(await isAdmin(user.id))) return errorResponse(res, 403, 'Admin access required');

  // ============================================
  // RUN (/api/draws/run)
  // ============================================
  if (path === '/api/draws/run') {
    if (req.method !== 'POST') return errorResponse(res, 405, 'Method not allowed');
    try {
      const { drawType = 'random', month, year } = req.body;
      const { data: activeUsers } = await supabaseAdmin.from('subscriptions').select('user_id').eq('status', 'active');
      if (!activeUsers || activeUsers.length === 0) return errorResponse(res, 400, 'No active subscribers');

      const userIds = activeUsers.map(s => s.user_id);
      const { data: allScores } = await supabaseAdmin.from('scores').select('user_id, score').in('user_id', userIds);
      const userScores = {};
      (allScores || []).forEach(s => {
        if (!userScores[s.user_id]) userScores[s.user_id] = [];
        if (userScores[s.user_id].length < 5) userScores[s.user_id].push(s.score);
      });

      const eligibleUsers = Object.entries(userScores).filter(([, scores]) => scores.length === 5).map(([userId, scores]) => ({ userId, scores }));
      const allScoreValues = (allScores || []).map(s => s.score);
      const winningNumbers = drawType === 'algorithmic' ? generateAlgorithmicDraw(allScoreValues) : generateRandomDraw();

      const totalPool = activeUsers.length * Math.round(999 * 0.30);
      const [fivePool, fourPool, threePool] = [totalPool * 0.40, totalPool * 0.35, totalPool * 0.25].map(Math.round);

      const results = eligibleUsers.map(({ userId, scores }) => ({ userId, scores, ...calculateMatches(scores, winningNumbers) }));
      const winnersPerTier = {
        five: results.filter(r => r.matchCount === 5).length,
        four: results.filter(r => r.matchCount === 4).length,
        three: results.filter(r => r.matchCount === 3).length
      };

      const prizes = {
        five: winnersPerTier.five > 0 ? Math.round(fivePool / winnersPerTier.five) : 0,
        four: winnersPerTier.four > 0 ? Math.round(fourPool / winnersPerTier.four) : 0,
        three: winnersPerTier.three > 0 ? Math.round(threePool / winnersPerTier.three) : 0
      };

      const { data: draw, error: drawError } = await supabaseAdmin.from('draws').insert({
        draw_date: new Date().toISOString().split('T')[0], month: month || new Date().getMonth() + 1, year: year || new Date().getFullYear(),
        status: 'completed', draw_type: drawType, winning_numbers: winningNumbers, total_pool: totalPool,
        five_match_pool: fivePool, four_match_pool: fourPool, three_match_pool: threePool, jackpot_rollover: winnersPerTier.five === 0 ? fivePool : 0, created_by: user.id
      }).select().single();
      if (drawError) throw drawError;

      for (const result of results) {
        await supabaseAdmin.from('draw_entries').insert({ draw_id: draw.id, user_id: result.userId, entry_numbers: result.scores });
        const prize = result.matchCount === 5 ? prizes.five : (result.matchCount === 4 ? prizes.four : (result.matchCount === 3 ? prizes.three : 0));
        if (result.matchCount >= 3) {
          await supabaseAdmin.from('draw_results').insert({ draw_id: draw.id, user_id: result.userId, matched_numbers: result.matchedNumbers, match_count: result.matchCount, prize_amount: prize });
        }
      }

      return res.status(200).json({ draw, winningNumbers, results: results.filter(r => r.matchCount >= 3) });
    } catch (err) { return errorResponse(res, 500, 'Failed to run draw'); }
  }

  // ============================================
  // SIMULATE (/api/draws/simulate)
  // ============================================
  else if (path === '/api/draws/simulate') {
    if (req.method !== 'POST') return errorResponse(res, 405, 'Method not allowed');
    try {
      const { drawType = 'random' } = req.body;
      const { data: subs } = await supabaseAdmin.from('subscriptions').select('user_id').eq('status', 'active');
      const userIds = (subs || []).map(s => s.user_id);
      const { data: allScores } = await supabaseAdmin.from('scores').select('user_id, score').in('user_id', userIds.length > 0 ? userIds : ['none']);

      const userScores = {};
      (allScores || []).forEach(s => {
        if (!userScores[s.user_id]) userScores[s.user_id] = [];
        if (userScores[s.user_id].length < 5) userScores[s.user_id].push(s.score);
      });

      const eligible = Object.entries(userScores).filter(([, scores]) => scores.length === 5).map(([userId, scores]) => ({ userId, scores }));
      const allVals = (allScores || []).map(s => s.score);
      const winningNumbers = drawType === 'algorithmic' ? generateAlgorithmicDraw(allVals) : generateRandomDraw();

      const totalPool = (subs || []).length * Math.round(999 * 0.30);
      const results = eligible.map(e => ({ ...e, ...calculateMatches(e.scores, winningNumbers) })).sort((a, b) => b.matchCount - a.matchCount);

      return res.status(200).json({ simulation: true, winningNumbers, totalPool, drawType, totalEntries: eligible.length, results: results.slice(0, 20) });
    } catch (err) { return errorResponse(res, 500, 'Failed to simulate'); }
  }

  // ============================================
  // PUBLISH (/api/draws/publish)
  // ============================================
  else if (path === '/api/draws/publish') {
    if (req.method !== 'POST') return errorResponse(res, 405, 'Method not allowed');
    try {
      const { drawId } = req.body;
      const { data, error } = await supabaseAdmin.from('draws').update({ status: 'published', published_at: new Date().toISOString() }).eq('id', drawId).eq('status', 'completed').select().single();
      if (error || !data) return errorResponse(res, 404, 'Draw not found');

      const { data: winners } = await supabaseAdmin.from('draw_results').select('user_id, match_count, prize_amount').eq('draw_id', drawId);
      if (winners && winners.length > 0) {
        await supabaseAdmin.from('notifications').insert(winners.map(w => ({
          user_id: w.user_id, title: `🎉 You won in the ${data.month}/${data.year} draw!`,
          message: `You matched ${w.match_count} numbers and won £${(w.prize_amount / 100).toFixed(2)}! Upload proof to claim.`, type: 'draw_result'
        })));
      }
      return res.status(200).json({ message: 'Draw published', draw: data });
    } catch (err) { return errorResponse(res, 500, 'Failed to publish'); }
  }

  return errorResponse(res, 404, 'API Route not found');
}
