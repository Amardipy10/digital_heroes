import { supabaseAdmin, getUser, isAdmin, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  // GET - List draws (public for published, all for admin)
  if (req.method === 'GET') {
    try {
      const user = await getUser(req);
      const admin = user ? await isAdmin(user.id) : false;

      let query = supabaseAdmin
        .from('draws')
        .select('*')
        .order('created_at', { ascending: false });

      if (!admin) {
        query = query.eq('status', 'published');
      }

      const { data, error } = await query;
      if (error) throw error;

      // If user is authenticated, also fetch their entries and results
      let userEntries = [];
      let userResults = [];
      if (user) {
        const { data: entries } = await supabaseAdmin
          .from('draw_entries')
          .select('*')
          .eq('user_id', user.id);
        userEntries = entries || [];

        const { data: results } = await supabaseAdmin
          .from('draw_results')
          .select('*')
          .eq('user_id', user.id);
        userResults = results || [];
      }

      return res.status(200).json({
        draws: data,
        userEntries,
        userResults,
      });
    } catch (err) {
      console.error('Draws GET error:', err);
      return errorResponse(res, 500, 'Failed to fetch draws');
    }
  }

  return errorResponse(res, 405, 'Method not allowed');
}
