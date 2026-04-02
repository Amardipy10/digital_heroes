import { supabaseAdmin, getUser, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const user = await getUser(req);
  if (!user) {
    return errorResponse(res, 401, 'Unauthorized');
  }

  // GET - Get verification status for user's wins
  if (req.method === 'GET') {
    try {
      const { data, error } = await supabaseAdmin
        .from('winner_verifications')
        .select(`
          *,
          draw_results:draw_result_id (
            draw_id, match_count, prize_amount,
            draws:draw_id (month, year)
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return res.status(200).json({ verifications: data || [] });
    } catch (err) {
      console.error('Verify GET error:', err);
      return errorResponse(res, 500, 'Failed to fetch verifications');
    }
  }

  // POST - Submit verification (with proof image URL)
  if (req.method === 'POST') {
    try {
      const { drawResultId, proofImageUrl } = req.body;

      if (!drawResultId || !proofImageUrl) {
        return errorResponse(res, 400, 'Draw result ID and proof image URL are required');
      }

      // Verify this draw result belongs to the user
      const { data: result } = await supabaseAdmin
        .from('draw_results')
        .select('id, user_id')
        .eq('id', drawResultId)
        .eq('user_id', user.id)
        .single();

      if (!result) {
        return errorResponse(res, 404, 'Draw result not found');
      }

      // Check if already submitted
      const { data: existing } = await supabaseAdmin
        .from('winner_verifications')
        .select('id')
        .eq('draw_result_id', drawResultId)
        .single();

      if (existing) {
        return errorResponse(res, 400, 'Verification already submitted');
      }

      const { data, error } = await supabaseAdmin
        .from('winner_verifications')
        .insert({
          draw_result_id: drawResultId,
          user_id: user.id,
          proof_image_url: proofImageUrl,
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;

      return res.status(201).json({
        message: 'Verification submitted',
        verification: data,
      });
    } catch (err) {
      console.error('Verify POST error:', err);
      return errorResponse(res, 500, 'Failed to submit verification');
    }
  }

  return errorResponse(res, 405, 'Method not allowed');
}
