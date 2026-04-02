import { supabaseAdmin, getUser, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const user = await getUser(req);
  if (!user) {
    return errorResponse(res, 401, 'Unauthorized');
  }

  // GET - List user's scores
  if (req.method === 'GET') {
    try {
      const { data, error } = await supabaseAdmin
        .from('scores')
        .select('*')
        .eq('user_id', user.id)
        .order('played_date', { ascending: false })
        .limit(5);

      if (error) throw error;
      return res.status(200).json({ scores: data });
    } catch (err) {
      console.error('Scores GET error:', err);
      return errorResponse(res, 500, 'Failed to fetch scores');
    }
  }

  // POST - Add a new score (rolling 5-score window)
  if (req.method === 'POST') {
    try {
      const { score, played_date } = req.body;

      // Validate
      const scoreNum = parseInt(score, 10);
      if (isNaN(scoreNum) || scoreNum < 1 || scoreNum > 45) {
        return errorResponse(res, 400, 'Score must be between 1 and 45');
      }
      if (!played_date) {
        return errorResponse(res, 400, 'Played date is required');
      }
      if (new Date(played_date) > new Date()) {
        return errorResponse(res, 400, 'Date cannot be in the future');
      }

      // Check existing scores count
      const { data: existing } = await supabaseAdmin
        .from('scores')
        .select('id, played_date')
        .eq('user_id', user.id)
        .order('played_date', { ascending: true });

      // If at 5 scores, delete the oldest
      if (existing && existing.length >= 5) {
        const oldestId = existing[0].id;
        await supabaseAdmin.from('scores').delete().eq('id', oldestId);
      }

      // Insert new score
      const { data, error } = await supabaseAdmin
        .from('scores')
        .insert({
          user_id: user.id,
          score: scoreNum,
          played_date,
        })
        .select()
        .single();

      if (error) throw error;

      return res.status(201).json({
        message: existing?.length >= 5 ? 'Score added (oldest replaced)' : 'Score added',
        score: data,
      });
    } catch (err) {
      console.error('Scores POST error:', err);
      return errorResponse(res, 500, 'Failed to add score');
    }
  }

  return errorResponse(res, 405, 'Method not allowed');
}
