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
    const { search, status, page = 1, limit = 50 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = supabaseAdmin
      .from('profiles')
      .select('*, subscriptions(status, plan_type, current_period_end)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + parseInt(limit) - 1);

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    const { data, error, count } = await query;
    if (error) throw error;

    // Fetch score counts for each user
    const userIds = (data || []).map(u => u.id);
    const { data: scoreCounts } = await supabaseAdmin
      .from('scores')
      .select('user_id')
      .in('user_id', userIds.length > 0 ? userIds : ['none']);

    const scoreMap = {};
    (scoreCounts || []).forEach(s => {
      scoreMap[s.user_id] = (scoreMap[s.user_id] || 0) + 1;
    });

    const users = (data || []).map(u => ({
      ...u,
      score_count: scoreMap[u.id] || 0,
      subscription: u.subscriptions?.[0] || null,
    }));

    return res.status(200).json({
      users,
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (err) {
    console.error('Admin users error:', err);
    return errorResponse(res, 500, 'Failed to fetch users');
  }
}
