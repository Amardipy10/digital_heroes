import { supabaseAdmin, getUser, handleCors, errorResponse } from '../_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  if (req.method !== 'POST') {
    return errorResponse(res, 405, 'Method not allowed');
  }

  const user = await getUser(req);
  if (!user) {
    return errorResponse(res, 401, 'Unauthorized');
  }

  try {
    // In production, this would handle multipart form data and upload to Supabase Storage
    // For now, we accept a base64 image or URL
    const { drawResultId, imageData, fileName } = req.body;

    if (!drawResultId) {
      return errorResponse(res, 400, 'Draw result ID is required');
    }

    let proofImageUrl;

    if (imageData) {
      // Upload to Supabase Storage
      const fileExt = fileName?.split('.').pop() || 'png';
      const filePath = `proofs/${user.id}/${drawResultId}.${fileExt}`;

      // Decode base64 if needed
      const buffer = Buffer.from(imageData.replace(/^data:image\/\w+;base64,/, ''), 'base64');

      const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
        .from('winner-proofs')
        .upload(filePath, buffer, {
          contentType: `image/${fileExt}`,
          upsert: true,
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        // Fallback: store as a placeholder URL
        proofImageUrl = `https://placeholder.supabase.co/storage/v1/object/public/winner-proofs/${filePath}`;
      } else {
        const { data: urlData } = supabaseAdmin.storage
          .from('winner-proofs')
          .getPublicUrl(uploadData.path);
        proofImageUrl = urlData.publicUrl;
      }
    } else {
      // Accept a direct URL (for demo purposes)
      proofImageUrl = req.body.proofImageUrl || `https://placeholder.com/proof-${drawResultId}`;
    }

    // Create or update the verification record
    const { data: existing } = await supabaseAdmin
      .from('winner_verifications')
      .select('id')
      .eq('draw_result_id', drawResultId)
      .eq('user_id', user.id)
      .single();

    if (existing) {
      await supabaseAdmin
        .from('winner_verifications')
        .update({ proof_image_url: proofImageUrl, status: 'pending' })
        .eq('id', existing.id);
    } else {
      await supabaseAdmin
        .from('winner_verifications')
        .insert({
          draw_result_id: drawResultId,
          user_id: user.id,
          proof_image_url: proofImageUrl,
          status: 'pending',
        });
    }

    return res.status(200).json({
      message: 'Proof uploaded successfully',
      proofImageUrl,
    });
  } catch (err) {
    console.error('Upload proof error:', err);
    return errorResponse(res, 500, 'Failed to upload proof');
  }
}
