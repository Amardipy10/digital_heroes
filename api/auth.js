import { supabaseAdmin, getUser, handleCors, errorResponse } from './_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const path = req.url.split('?')[0];

  // ============================================
  // SIGNUP (/api/auth/signup)
  // ============================================
  if (path === '/api/auth/signup') {
    if (req.method !== 'POST') return errorResponse(res, 405, 'Method not allowed');
    try {
      const { email, password, fullName, charityId } = req.body;
      if (!email || !password || !fullName) return errorResponse(res, 400, 'Required fields missing');
      if (password.length < 6) return errorResponse(res, 400, 'Password too short');

      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email, password, email_confirm: true, user_metadata: { full_name: fullName },
      });
      if (authError) return errorResponse(res, 400, authError.message);

      const { error: profileError } = await supabaseAdmin.from('profiles').insert({
        id: authData.user.id, email, full_name: fullName, selected_charity_id: charityId || null, role: 'user',
      });
      if (profileError) console.error('Profile creation error:', profileError);

      return res.status(201).json({ message: 'Account created', user: { id: authData.user.id, email } });
    } catch (err) {
      return errorResponse(res, 500, 'Internal server error');
    }
  }

  // ============================================
  // LOGIN (/api/auth/login)
  // ============================================
  else if (path === '/api/auth/login') {
    if (req.method !== 'POST') return errorResponse(res, 405, 'Method not allowed');
    try {
      const { email, password } = req.body;
      if (!email || !password) return errorResponse(res, 400, 'Credentials required');

      const { data, error } = await supabaseAdmin.auth.signInWithPassword({ email, password });
      if (error) return errorResponse(res, 401, error.message);

      const { data: profile } = await supabaseAdmin.from('profiles').select('*').eq('id', data.user.id).single();
      return res.status(200).json({ session: data.session, user: data.user, profile });
    } catch (err) {
      return errorResponse(res, 500, 'Internal server error');
    }
  }

  // ============================================
  // ME (/api/auth/me)
  // ============================================
  else if (path === '/api/auth/me') {
    if (req.method !== 'GET') return errorResponse(res, 405, 'Method not allowed');
    try {
      const user = await getUser(req);
      if (!user) return errorResponse(res, 401, 'Unauthorized');

      const { data: profile, error } = await supabaseAdmin.from('profiles').select('*').eq('id', user.id).single();
      if (error) return errorResponse(res, 404, 'Profile not found');

      const { data: subscription } = await supabaseAdmin.from('subscriptions').select('*').eq('user_id', user.id).eq('status', 'active').single();
      return res.status(200).json({ user, profile, subscription: subscription || null });
    } catch (err) {
      return errorResponse(res, 500, 'Internal server error');
    }
  }

  return errorResponse(res, 404, 'API Route not found');
}
