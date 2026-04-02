import { supabaseAdmin, getUser, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const user = await getUser(req);
  if (!user) {
    return errorResponse(res, 401, 'Unauthorized');
  }

  const { id } = req.query;

  // PUT - Update a score
  if (req.method === 'PUT') {
    try {
      const { score, played_date } = req.body;
      const scoreNum = parseInt(score, 10);

      if (isNaN(scoreNum) || scoreNum < 1 || scoreNum > 45) {
        return errorResponse(res, 400, 'Score must be between 1 and 45');
      }

      const updates = {};
      if (score !== undefined) updates.score = scoreNum;
      if (played_date) updates.played_date = played_date;

      const { data, error } = await supabaseAdmin
        .from('scores')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;
      if (!data) return errorResponse(res, 404, 'Score not found');

      return res.status(200).json({ score: data });
    } catch (err) {
      console.error('Score PUT error:', err);
      return errorResponse(res, 500, 'Failed to update score');
    }
  }

  // DELETE - Remove a score
  if (req.method === 'DELETE') {
    try {
      const { error } = await supabaseAdmin
        .from('scores')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;
      return res.status(200).json({ message: 'Score deleted' });
    } catch (err) {
      console.error('Score DELETE error:', err);
      return errorResponse(res, 500, 'Failed to delete score');
    }
  }

  return errorResponse(res, 405, 'Method not allowed');
}
