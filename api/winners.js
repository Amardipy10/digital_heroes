import { supabaseAdmin, getUser, handleCors, errorResponse } from './_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const user = await getUser(req);
  if (!user) return errorResponse(res, 401, 'Unauthorized');

  const path = req.url.split('?')[0];

  // ============================================
  // VERIFY (/api/winners/verify)
  // ============================================
  if (path === '/api/winners/verify') {
    if (req.method === 'GET') {
      try {
        const { data, error } = await supabaseAdmin.from('winner_verifications').select('*, draw_results:draw_result_id (draw_id, match_count, prize_amount, draws:draw_id (month, year))')
          .eq('user_id', user.id).order('created_at', { ascending: false });
        if (error) throw error;
        return res.status(200).json({ verifications: data || [] });
      } catch (err) { return errorResponse(res, 500, 'Failed to fetch verifications'); }
    }

    if (req.method === 'POST') {
      try {
        const { drawResultId, proofImageUrl } = req.body;
        if (!drawResultId || !proofImageUrl) return errorResponse(res, 400, 'Missing required fields');

        const { data: result } = await supabaseAdmin.from('draw_results').select('id, user_id').eq('id', drawResultId).eq('user_id', user.id).single();
        if (!result) return errorResponse(res, 404, 'Draw result not found');

        const { data: existing } = await supabaseAdmin.from('winner_verifications').select('id').eq('draw_result_id', drawResultId).single();
        if (existing) return errorResponse(res, 400, 'Verification already submitted');

        const { data, error } = await supabaseAdmin.from('winner_verifications').insert({ draw_result_id: drawResultId, user_id: user.id, proof_image_url: proofImageUrl, status: 'pending' }).select().single();
        if (error) throw error;
        return res.status(201).json({ message: 'Verification submitted', verification: data });
      } catch (err) { return errorResponse(res, 500, 'Failed to submit verification'); }
    }
  }

  // ============================================
  // UPLOAD PROOF (/api/winners/upload-proof)
  // ============================================
  else if (path === '/api/winners/upload-proof') {
    if (req.method !== 'POST') return errorResponse(res, 405, 'Method not allowed');
    try {
      const { drawResultId, imageData, fileName } = req.body;
      if (!drawResultId) return errorResponse(res, 400, 'Draw result ID required');

      let proofImageUrl;
      if (imageData) {
        const fileExt = fileName?.split('.').pop() || 'png';
        const buffer = Buffer.from(imageData.replace(/^data:image\/\w+;base64,/, ''), 'base64');
        const { data: uploadData, error: uploadError } = await supabaseAdmin.storage.from('winner-proofs').upload(`proofs/${user.id}/${drawResultId}.${fileExt}`, buffer, { contentType: `image/${fileExt}`, upsert: true });
        
        if (uploadError) proofImageUrl = `https://placeholder.supabase.co/storage/v1/object/public/winner-proofs/proofs/${user.id}/${drawResultId}.${fileExt}`;
        else proofImageUrl = supabaseAdmin.storage.from('winner-proofs').getPublicUrl(uploadData.path).data.publicUrl;
      } else {
        proofImageUrl = req.body.proofImageUrl || `https://placeholder.com/proof-${drawResultId}`;
      }

      const { data: existing } = await supabaseAdmin.from('winner_verifications').select('id').eq('draw_result_id', drawResultId).eq('user_id', user.id).single();
      if (existing) await supabaseAdmin.from('winner_verifications').update({ proof_image_url: proofImageUrl, status: 'pending' }).eq('id', existing.id);
      else await supabaseAdmin.from('winner_verifications').insert({ draw_result_id: drawResultId, user_id: user.id, proof_image_url: proofImageUrl, status: 'pending' });

      return res.status(200).json({ message: 'Proof uploaded', proofImageUrl });
    } catch (err) { return errorResponse(res, 500, 'Failed to upload proof'); }
  }

  return errorResponse(res, 404, 'API Route not found');
}
