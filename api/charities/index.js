import { supabaseAdmin, getUser, isAdmin, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  // GET - List charities (public)
  if (req.method === 'GET') {
    try {
      const { featured, category, search } = req.query;
      let query = supabaseAdmin
        .from('charities')
        .select('*')
        .order('created_at', { ascending: false });

      if (featured === 'true') query = query.eq('is_featured', true);
      if (category) query = query.eq('category', category);
      if (search) query = query.ilike('name', `%${search}%`);

      const { data, error } = await query;
      if (error) throw error;

      return res.status(200).json({ charities: data });
    } catch (err) {
      console.error('Charities GET error:', err);
      return errorResponse(res, 500, 'Failed to fetch charities');
    }
  }

  // POST - Create charity (admin only)
  if (req.method === 'POST') {
    const user = await getUser(req);
    if (!user || !(await isAdmin(user.id))) {
      return errorResponse(res, 403, 'Admin access required');
    }

    try {
      const { name, description, category, image_url, website_url, is_featured, upcoming_events } = req.body;

      if (!name || !description) {
        return errorResponse(res, 400, 'Name and description are required');
      }

      const { data, error } = await supabaseAdmin
        .from('charities')
        .insert({
          name,
          description,
          category: category || null,
          image_url: image_url || null,
          website_url: website_url || null,
          is_featured: is_featured || false,
          upcoming_events: upcoming_events || null,
        })
        .select()
        .single();

      if (error) throw error;
      return res.status(201).json({ charity: data });
    } catch (err) {
      console.error('Charities POST error:', err);
      return errorResponse(res, 500, 'Failed to create charity');
    }
  }

  return errorResponse(res, 405, 'Method not allowed');
}
