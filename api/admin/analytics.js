import { supabaseAdmin, getUser, isAdmin, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const user = await getUser(req);
  if (!user || !(await isAdmin(user.id))) {
    return errorResponse(res, 403, 'Admin access required');
  }

  if (req.method !== 'GET') {
    return errorResponse(res, 405, 'Method not allowed');
  }

  try {
    // Total users
    const { count: totalUsers } = await supabaseAdmin
      .from('profiles')
      .select('id', { count: 'exact', head: true });

    // Active subscribers
    const { count: activeSubscribers } = await supabaseAdmin
      .from('subscriptions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'active');

    // Total charity donations
    const { data: charityTotal } = await supabaseAdmin
      .from('charity_contributions')
      .select('amount');
    const totalCharity = (charityTotal || []).reduce((sum, c) => sum + c.amount, 0);

    // Total prizes awarded
    const { data: prizeTotal } = await supabaseAdmin
      .from('draw_results')
      .select('prize_amount');
    const totalPrizes = (prizeTotal || []).reduce((sum, r) => sum + r.prize_amount, 0);

    // Total draws
    const { count: totalDraws } = await supabaseAdmin
      .from('draws')
      .select('id', { count: 'exact', head: true });

    // Total winners
    const { count: totalWinners } = await supabaseAdmin
      .from('draw_results')
      .select('id', { count: 'exact', head: true })
      .gte('match_count', 3);

    // Monthly user growth (last 6 months)
    const { data: recentUsers } = await supabaseAdmin
      .from('profiles')
      .select('created_at')
      .order('created_at', { ascending: false })
      .limit(500);

    // Charity distribution
    const { data: charityBreakdown } = await supabaseAdmin
      .from('charities')
      .select('name, total_received')
      .order('total_received', { ascending: false })
      .limit(10);

    return res.status(200).json({
      totalUsers: totalUsers || 0,
      activeSubscribers: activeSubscribers || 0,
      totalCharity,
      totalPrizes,
      totalDraws: totalDraws || 0,
      totalWinners: totalWinners || 0,
      charityBreakdown: charityBreakdown || [],
      recentUsersCount: (recentUsers || []).length,
    });
  } catch (err) {
    console.error('Analytics error:', err);
    return errorResponse(res, 500, 'Failed to fetch analytics');
  }
}
