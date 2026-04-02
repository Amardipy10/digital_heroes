import { supabaseAdmin, getUser, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  if (req.method !== 'GET') {
    return errorResponse(res, 405, 'Method not allowed');
  }

  try {
    const user = await getUser(req);
    if (!user) {
      return errorResponse(res, 401, 'Unauthorized');
    }

    const { data: profile, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      return errorResponse(res, 404, 'Profile not found');
    }

    // Also fetch subscription status
    const { data: subscription } = await supabaseAdmin
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    return res.status(200).json({
      user,
      profile,
      subscription: subscription || null,
    });
  } catch (err) {
    console.error('Me error:', err);
    return errorResponse(res, 500, 'Internal server error');
  }
}
