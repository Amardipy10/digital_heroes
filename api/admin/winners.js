import { supabaseAdmin, getUser, isAdmin, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const user = await getUser(req);
  if (!user || !(await isAdmin(user.id))) {
    return errorResponse(res, 403, 'Admin access required');
  }

  // GET - List all winners with verification status
  if (req.method === 'GET') {
    try {
      const { data, error } = await supabaseAdmin
        .from('draw_results')
        .select(`
          *,
          profiles:user_id (full_name, email),
          draws:draw_id (month, year, draw_date),
          winner_verifications (status, proof_image_url),
          payments (status, amount, paid_at)
        `)
        .gte('match_count', 3)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return res.status(200).json({ winners: data || [] });
    } catch (err) {
      console.error('Admin winners error:', err);
      return errorResponse(res, 500, 'Failed to fetch winners');
    }
  }

  // POST - Update winner verification / payment status
  if (req.method === 'POST') {
    try {
      const { drawResultId, action, adminNotes } = req.body;

      if (action === 'approve' || action === 'reject') {
        const { error } = await supabaseAdmin
          .from('winner_verifications')
          .update({
            status: action === 'approve' ? 'approved' : 'rejected',
            admin_notes: adminNotes || null,
            reviewed_by: user.id,
            reviewed_at: new Date().toISOString(),
          })
          .eq('draw_result_id', drawResultId);

        if (error) throw error;

        // If approved, create payment record
        if (action === 'approve') {
          const { data: result } = await supabaseAdmin
            .from('draw_results')
            .select('user_id, prize_amount')
            .eq('id', drawResultId)
            .single();

          if (result) {
            await supabaseAdmin.from('payments').insert({
              user_id: result.user_id,
              draw_result_id: drawResultId,
              amount: result.prize_amount,
              status: 'pending',
            });
          }
        }

        return res.status(200).json({ message: `Winner ${action}d` });
      }

      if (action === 'mark_paid') {
        const { error } = await supabaseAdmin
          .from('payments')
          .update({
            status: 'paid',
            paid_at: new Date().toISOString(),
          })
          .eq('draw_result_id', drawResultId)
          .eq('status', 'pending');

        if (error) throw error;
        return res.status(200).json({ message: 'Payment marked as paid' });
      }

      return errorResponse(res, 400, 'Invalid action');
    } catch (err) {
      console.error('Admin winners POST error:', err);
      return errorResponse(res, 500, 'Failed to update winner');
    }
  }

  return errorResponse(res, 405, 'Method not allowed');
}
