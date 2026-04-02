import { supabaseAdmin, getUser, handleCors, errorResponse } from './_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const user = await getUser(req);
  if (!user) return errorResponse(res, 401, 'Unauthorized');

  const pathSegments = req.url.split('?')[0].split('/').filter(Boolean);
  const idMatch = pathSegments.length > 2 ? pathSegments[2] : null;

  // ============================================
  // GET OR POST SCORES (/api/scores)
  // ============================================
  if (!idMatch) {
    if (req.method === 'GET') {
      try {
        const { data, error } = await supabaseAdmin.from('scores').select('*').eq('user_id', user.id).order('played_date', { ascending: false }).limit(5);
        if (error) throw error;
        return res.status(200).json({ scores: data });
      } catch (err) {
        return errorResponse(res, 500, 'Failed to fetch scores');
      }
    }
    
    if (req.method === 'POST') {
      try {
        const { score, played_date } = req.body;
        const scoreNum = parseInt(score, 10);
        if (isNaN(scoreNum) || scoreNum < 1 || scoreNum > 45) return errorResponse(res, 400, 'Score must be between 1 and 45');
        if (!played_date) return errorResponse(res, 400, 'Played date is required');
        if (new Date(played_date) > new Date()) return errorResponse(res, 400, 'Date cannot be in the future');

        const { data: existing } = await supabaseAdmin.from('scores').select('id, played_date').eq('user_id', user.id).order('played_date', { ascending: true });
        if (existing && existing.length >= 5) {
          const oldestId = existing[0].id;
          await supabaseAdmin.from('scores').delete().eq('id', oldestId);
        }

        const { data, error } = await supabaseAdmin.from('scores').insert({ user_id: user.id, score: scoreNum, played_date }).select().single();
        if (error) throw error;
        return res.status(201).json({ message: existing?.length >= 5 ? 'Score added (oldest replaced)' : 'Score added', score: data });
      } catch (err) {
        return errorResponse(res, 500, 'Failed to add score');
      }
    }
  }

  // ============================================
  // PUT OR DELETE SCORE (/api/scores/[id])
  // ============================================
  else if (idMatch) {
    if (req.method === 'PUT') {
      try {
        const { score, played_date } = req.body;
        const scoreNum = parseInt(score, 10);
        if (isNaN(scoreNum) || scoreNum < 1 || scoreNum > 45) return errorResponse(res, 400, 'Invalid score');
        
        const updates = {};
        if (score !== undefined) updates.score = scoreNum;
        if (played_date) updates.played_date = played_date;

        const { data, error } = await supabaseAdmin.from('scores').update(updates).eq('id', idMatch).eq('user_id', user.id).select().single();
        if (error) throw error;
        return res.status(200).json({ score: data });
      } catch (err) {
        return errorResponse(res, 500, 'Failed to update score');
      }
    }
    
    if (req.method === 'DELETE') {
      try {
        const { error } = await supabaseAdmin.from('scores').delete().eq('id', idMatch).eq('user_id', user.id);
        if (error) throw error;
        return res.status(200).json({ message: 'Score deleted' });
      } catch (err) {
        return errorResponse(res, 500, 'Failed to delete score');
      }
    }
  }

  return errorResponse(res, 405, 'Method not allowed');
}
