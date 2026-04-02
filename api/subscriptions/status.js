import { supabaseAdmin, getUser, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  if (req.method !== 'GET') {
    return errorResponse(res, 405, 'Method not allowed');
  }

  const user = await getUser(req);
  if (!user) {
    return errorResponse(res, 401, 'Unauthorized');
  }

  try {
    const { data } = await supabaseAdmin
      .from('subscriptions')
      .select('status, plan_type, current_period_end')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    const isActive = !!data && new Date(data.current_period_end) > new Date();

    return res.status(200).json({
      isActive,
      subscription: data || null,
    });
  } catch (err) {
    return res.status(200).json({ isActive: false, subscription: null });
  }
}
