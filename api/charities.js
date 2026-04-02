import { supabaseAdmin, getUser, isAdmin, handleCors, errorResponse } from './_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const pathSegments = req.url.split('?')[0].split('/').filter(Boolean);
  const idMatch = pathSegments.length > 2 ? pathSegments[2] : null;

  // ============================================
  // LIST OR CREATE CHARITY (/api/charities)
  // ============================================
  if (!idMatch) {
    if (req.method === 'GET') {
      try {
        const { featured, category, search } = req.query;
        let query = supabaseAdmin.from('charities').select('*').order('created_at', { ascending: false });
        if (featured === 'true') query = query.eq('is_featured', true);
        if (category) query = query.eq('category', category);
        if (search) query = query.ilike('name', `%${search}%`);

        const { data, error } = await query;
        if (error) throw error;
        return res.status(200).json({ charities: data });
      } catch (err) { return errorResponse(res, 500, 'Failed to fetch charities'); }
    }

    if (req.method === 'POST') {
      const user = await getUser(req);
      if (!user || !(await isAdmin(user.id))) return errorResponse(res, 403, 'Admin access required');

      try {
        const { name, description, category, image_url, website_url, is_featured, upcoming_events } = req.body;
        if (!name || !description) return errorResponse(res, 400, 'Name and description required');

        const { data, error } = await supabaseAdmin.from('charities').insert({
          name, description, category, image_url, website_url, is_featured: is_featured || false, upcoming_events
        }).select().single();
        if (error) throw error;
        return res.status(201).json({ charity: data });
      } catch (err) { return errorResponse(res, 500, 'Failed to create charity'); }
    }
  }

  // ============================================
  // GET, PUT OR DELETE CHARITY (/api/charities/[id])
  // ============================================
  else if (idMatch) {
    if (req.method === 'GET') {
      try {
        const { data, error } = await supabaseAdmin.from('charities').select('*').eq('id', idMatch).single();
        if (error || !data) return errorResponse(res, 404, 'Charity not found');
        return res.status(200).json({ charity: data });
      } catch (err) { return errorResponse(res, 500, 'Failed to fetch charity'); }
    }

    const user = await getUser(req);
    if (!user || !(await isAdmin(user.id))) return errorResponse(res, 403, 'Admin access required');

    if (req.method === 'PUT') {
      try {
        const updates = req.body;
        updates.updated_at = new Date().toISOString();
        const { data, error } = await supabaseAdmin.from('charities').update(updates).eq('id', idMatch).select().single();
        if (error) throw error;
        return res.status(200).json({ charity: data });
      } catch (err) { return errorResponse(res, 500, 'Failed to update charity'); }
    }

    if (req.method === 'DELETE') {
      try {
        const { error } = await supabaseAdmin.from('charities').delete().eq('id', idMatch);
        if (error) throw error;
        return res.status(200).json({ message: 'Charity deleted' });
      } catch (err) { return errorResponse(res, 500, 'Failed to delete charity'); }
    }
  }

  return errorResponse(res, 405, 'Method not allowed');
}
