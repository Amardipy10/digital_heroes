import { supabaseAdmin, getUser, isAdmin, handleCors, errorResponse } from './_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const user = await getUser(req);
  if (!user || !(await isAdmin(user.id))) return errorResponse(res, 403, 'Admin access required');

  const path = req.url.split('?')[0];

  // ============================================
  // USERS (/api/admin/users)
  // ============================================
  if (path === '/api/admin/users') {
    if (req.method !== 'GET') return errorResponse(res, 405, 'Method not allowed');
    try {
      const { search, page = 1, limit = 50 } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);

      let query = supabaseAdmin.from('profiles').select('*, subscriptions(status, plan_type, current_period_end)', { count: 'exact' })
        .order('created_at', { ascending: false }).range(offset, offset + parseInt(limit) - 1);
      if (search) query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);

      const { data, error, count } = await query;
      if (error) throw error;

      const userIds = (data || []).map(u => u.id);
      const { data: scoreCounts } = await supabaseAdmin.from('scores').select('user_id').in('user_id', userIds.length > 0 ? userIds : ['none']);

      const scoreMap = {};
      (scoreCounts || []).forEach(s => { scoreMap[s.user_id] = (scoreMap[s.user_id] || 0) + 1; });

      const users = (data || []).map(u => ({ ...u, score_count: scoreMap[u.id] || 0, subscription: u.subscriptions?.[0] || null }));
      return res.status(200).json({ users, total: count, page: parseInt(page), limit: parseInt(limit) });
    } catch (err) { return errorResponse(res, 500, 'Failed to fetch users'); }
  }

  // ============================================
  // ANALYTICS (/api/admin/analytics)
  // ============================================
  else if (path === '/api/admin/analytics') {
    if (req.method !== 'GET') return errorResponse(res, 405, 'Method not allowed');
    try {
      const [{ count: totalUsers }, { count: activeSubscribers }, { data: charityTotal }, { data: prizeTotal }, { count: totalDraws }, { count: totalWinners }, { data: recentUsers }, { data: charityBreakdown }] = await Promise.all([
        supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }),
        supabaseAdmin.from('subscriptions').select('id', { count: 'exact', head: true }).eq('status', 'active'),
        supabaseAdmin.from('charity_contributions').select('amount'),
        supabaseAdmin.from('draw_results').select('prize_amount'),
        supabaseAdmin.from('draws').select('id', { count: 'exact', head: true }),
        supabaseAdmin.from('draw_results').select('id', { count: 'exact', head: true }).gte('match_count', 3),
        supabaseAdmin.from('profiles').select('created_at').order('created_at', { ascending: false }).limit(500),
        supabaseAdmin.from('charities').select('name, total_received').order('total_received', { ascending: false }).limit(10)
      ]);

      const totalCharity = (charityTotal || []).reduce((sum, c) => sum + c.amount, 0);
      const totalPrizes = (prizeTotal || []).reduce((sum, r) => sum + r.prize_amount, 0);

      return res.status(200).json({ totalUsers: totalUsers || 0, activeSubscribers: activeSubscribers || 0, totalCharity, totalPrizes, totalDraws: totalDraws || 0, totalWinners: totalWinners || 0, charityBreakdown: charityBreakdown || [], recentUsersCount: (recentUsers || []).length });
    } catch (err) { return errorResponse(res, 500, 'Failed to fetch analytics'); }
  }

  // ============================================
  // WINNERS (/api/admin/winners)
  // ============================================
  else if (path === '/api/admin/winners') {
    if (req.method === 'GET') {
      try {
        const { data, error } = await supabaseAdmin.from('draw_results').select('*, profiles:user_id (full_name, email), draws:draw_id (month, year, draw_date), winner_verifications (status, proof_image_url), payments (status, amount, paid_at)')
          .gte('match_count', 3).order('created_at', { ascending: false });
        if (error) throw error;
        return res.status(200).json({ winners: data || [] });
      } catch (err) { return errorResponse(res, 500, 'Failed to fetch winners'); }
    }
    
    if (req.method === 'POST') {
      try {
        const { drawResultId, action, adminNotes } = req.body;
        if (action === 'approve' || action === 'reject') {
          await supabaseAdmin.from('winner_verifications').update({ status: action === 'approve' ? 'approved' : 'rejected', admin_notes: adminNotes || null, reviewed_by: user.id, reviewed_at: new Date().toISOString() }).eq('draw_result_id', drawResultId);
          if (action === 'approve') {
            const { data: result } = await supabaseAdmin.from('draw_results').select('user_id, prize_amount').eq('id', drawResultId).single();
            if (result) await supabaseAdmin.from('payments').insert({ user_id: result.user_id, draw_result_id: drawResultId, amount: result.prize_amount, status: 'pending' });
          }
          return res.status(200).json({ message: `Winner ${action}d` });
        }
        if (action === 'mark_paid') {
          await supabaseAdmin.from('payments').update({ status: 'paid', paid_at: new Date().toISOString() }).eq('draw_result_id', drawResultId).eq('status', 'pending');
          return res.status(200).json({ message: 'Payment marked as paid' });
        }
        return errorResponse(res, 400, 'Invalid action');
      } catch (err) { return errorResponse(res, 500, 'Failed to update winner'); }
    }
  }

  return errorResponse(res, 404, 'API Route not found');
}
