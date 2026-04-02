import { supabaseAdmin, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  if (req.method !== 'POST') {
    return errorResponse(res, 405, 'Method not allowed');
  }

  try {
    const { email, password, fullName, charityId } = req.body;

    if (!email || !password || !fullName) {
      return errorResponse(res, 400, 'Email, password, and full name are required');
    }

    if (password.length < 6) {
      return errorResponse(res, 400, 'Password must be at least 6 characters');
    }

    // Create auth user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

    if (authError) {
      return errorResponse(res, 400, authError.message);
    }

    // Create profile
    const { error: profileError } = await supabaseAdmin.from('profiles').insert({
      id: authData.user.id,
      email,
      full_name: fullName,
      selected_charity_id: charityId || null,
      role: 'user',
    });

    if (profileError) {
      console.error('Profile creation error:', profileError);
    }

    return res.status(201).json({
      message: 'Account created successfully',
      user: { id: authData.user.id, email },
    });
  } catch (err) {
    console.error('Signup error:', err);
    return errorResponse(res, 500, 'Internal server error');
  }
}
