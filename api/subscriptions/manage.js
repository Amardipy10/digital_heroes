import { supabaseAdmin, getUser, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const user = await getUser(req);
  if (!user) {
    return errorResponse(res, 401, 'Unauthorized');
  }

  // GET - Get subscription status
  if (req.method === 'GET') {
    try {
      const { data } = await supabaseAdmin
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      return res.status(200).json({ subscription: data || null });
    } catch (err) {
      return res.status(200).json({ subscription: null });
    }
  }

  // POST - Cancel subscription
  if (req.method === 'POST') {
    try {
      const { action } = req.body;

      if (action === 'cancel') {
        const { error } = await supabaseAdmin
          .from('subscriptions')
          .update({ status: 'cancelled' })
          .eq('user_id', user.id)
          .eq('status', 'active');

        if (error) throw error;
        return res.status(200).json({ message: 'Subscription cancelled' });
      }

      if (action === 'reactivate') {
        const now = new Date();
        const periodEnd = new Date(now);
        periodEnd.setMonth(periodEnd.getMonth() + 1);

        const { error } = await supabaseAdmin
          .from('subscriptions')
          .update({
            status: 'active',
            current_period_start: now.toISOString(),
            current_period_end: periodEnd.toISOString(),
          })
          .eq('user_id', user.id)
          .in('status', ['cancelled', 'lapsed', 'inactive']);

        if (error) throw error;
        return res.status(200).json({ message: 'Subscription reactivated' });
      }

      return errorResponse(res, 400, 'Invalid action');
    } catch (err) {
      console.error('Subscription manage error:', err);
      return errorResponse(res, 500, 'Failed to manage subscription');
    }
  }

  return errorResponse(res, 405, 'Method not allowed');
}
