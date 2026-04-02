import { supabaseAdmin, getUser, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const user = await getUser(req);
  if (!user) {
    return errorResponse(res, 401, 'Unauthorized');
  }

  // GET - Get user's donation history
  if (req.method === 'GET') {
    try {
      const { data, error } = await supabaseAdmin
        .from('donations')
        .select(`
          *,
          charities:charity_id (name, category)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return res.status(200).json({ donations: data || [] });
    } catch (err) {
      console.error('Donations GET error:', err);
      return errorResponse(res, 500, 'Failed to fetch donations');
    }
  }

  // POST - Make a donation
  if (req.method === 'POST') {
    try {
      const { charityId, amount, isAnonymous } = req.body;

      if (!charityId || !amount) {
        return errorResponse(res, 400, 'Charity ID and amount are required');
      }

      const amountCents = Math.round(parseFloat(amount) * 100);
      if (amountCents < 100) {
        return errorResponse(res, 400, 'Minimum donation is £1.00');
      }

      // Verify charity exists
      const { data: charity, error: charityError } = await supabaseAdmin
        .from('charities')
        .select('id, name, total_received')
        .eq('id', charityId)
        .single();

      if (charityError || !charity) {
        return errorResponse(res, 404, 'Charity not found');
      }

      // Create donation record
      const { data, error } = await supabaseAdmin
        .from('donations')
        .insert({
          user_id: user.id,
          charity_id: charityId,
          amount: amountCents,
          is_anonymous: isAnonymous || false,
        })
        .select()
        .single();

      if (error) throw error;

      // Update charity total
      await supabaseAdmin
        .from('charities')
        .update({ total_received: charity.total_received + amountCents })
        .eq('id', charityId);

      return res.status(201).json({
        message: `Donation of £${(amountCents / 100).toFixed(2)} to ${charity.name} recorded`,
        donation: data,
      });
    } catch (err) {
      console.error('Donations POST error:', err);
      return errorResponse(res, 500, 'Failed to process donation');
    }
  }

  return errorResponse(res, 405, 'Method not allowed');
}
