import { supabaseAdmin, getUser, isAdmin, handleCors, errorResponse } from '../_utils.js';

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
    const { drawId } = req.body;
    if (!drawId) {
      return errorResponse(res, 400, 'Draw ID is required');
    }

    // Update draw status to published
    const { data, error } = await supabaseAdmin
      .from('draws')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
      })
      .eq('id', drawId)
      .eq('status', 'completed')
      .select()
      .single();

    if (error || !data) {
      return errorResponse(res, 404, 'Draw not found or already published');
    }

    // Create notifications for winners
    const { data: winners } = await supabaseAdmin
      .from('draw_results')
      .select('user_id, match_count, prize_amount')
      .eq('draw_id', drawId);

    if (winners && winners.length > 0) {
      const notifications = winners.map(w => ({
        user_id: w.user_id,
        title: `🎉 You won in the ${data.month}/${data.year} draw!`,
        message: `You matched ${w.match_count} numbers and won £${(w.prize_amount / 100).toFixed(2)}! Upload your proof to claim your prize.`,
        type: 'draw_result',
      }));

      await supabaseAdmin.from('notifications').insert(notifications);
    }

    return res.status(200).json({
      message: 'Draw results published',
      draw: data,
      winnersNotified: winners?.length || 0,
    });
  } catch (err) {
    console.error('Publish error:', err);
    return errorResponse(res, 500, 'Failed to publish draw');
  }
}
