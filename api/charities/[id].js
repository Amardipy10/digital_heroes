import { supabaseAdmin, getUser, isAdmin, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const { id } = req.query;

  // GET - Get single charity (public)
  if (req.method === 'GET') {
    try {
      const { data, error } = await supabaseAdmin
        .from('charities')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) return errorResponse(res, 404, 'Charity not found');
      return res.status(200).json({ charity: data });
    } catch (err) {
      return errorResponse(res, 500, 'Failed to fetch charity');
    }
  }

  // PUT - Update charity (admin)
  if (req.method === 'PUT') {
    const user = await getUser(req);
    if (!user || !(await isAdmin(user.id))) {
      return errorResponse(res, 403, 'Admin access required');
    }

    try {
      const updates = req.body;
      updates.updated_at = new Date().toISOString();

      const { data, error } = await supabaseAdmin
        .from('charities')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return res.status(200).json({ charity: data });
    } catch (err) {
      return errorResponse(res, 500, 'Failed to update charity');
    }
  }

  // DELETE - Delete charity (admin)
  if (req.method === 'DELETE') {
    const user = await getUser(req);
    if (!user || !(await isAdmin(user.id))) {
      return errorResponse(res, 403, 'Admin access required');
    }

    try {
      const { error } = await supabaseAdmin
        .from('charities')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return res.status(200).json({ message: 'Charity deleted' });
    } catch (err) {
      return errorResponse(res, 500, 'Failed to delete charity');
    }
  }

  return errorResponse(res, 405, 'Method not allowed');
}
