import { supabaseAdmin, getUser, handleCors, errorResponse } from './_utils.js';

const PLAN_PRICES = {
  monthly: { amount: 999, interval: 'month', name: 'Monthly Plan' },
  yearly: { amount: 9900, interval: 'year', name: 'Yearly Plan' },
};

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  const user = await getUser(req);
  if (!user) return errorResponse(res, 401, 'Unauthorized');

  const path = req.url.split('?')[0];

  // ============================================
  // CREATE CHECKOUT (/api/subscriptions/create-checkout)
  // ============================================
  if (path === '/api/subscriptions/create-checkout') {
    if (req.method !== 'POST') return errorResponse(res, 405, 'Method not allowed');
    try {
      const { planType } = req.body;
      if (!planType || !PLAN_PRICES[planType]) return errorResponse(res, 400, 'Invalid plan type');

      const plan = PLAN_PRICES[planType];
      const now = new Date();
      const periodEnd = new Date(now);
      if (planType === 'yearly') periodEnd.setFullYear(periodEnd.getFullYear() + 1);
      else periodEnd.setMonth(periodEnd.getMonth() + 1);

      const { data: existingSub } = await supabaseAdmin.from('subscriptions').select('id').eq('user_id', user.id).single();

      if (existingSub) {
        await supabaseAdmin.from('subscriptions').update({
          plan_type: planType, status: 'active', current_period_start: now.toISOString(), current_period_end: periodEnd.toISOString(),
          monthly_amount: plan.amount, stripe_subscription_id: `demo_sub_${Date.now()}`
        }).eq('id', existingSub.id);
      } else {
        await supabaseAdmin.from('subscriptions').insert({
          user_id: user.id, plan_type: planType, status: 'active', current_period_start: now.toISOString(),
          current_period_end: periodEnd.toISOString(), monthly_amount: plan.amount, stripe_subscription_id: `demo_sub_${Date.now()}`
        });
      }

      return res.status(200).json({ message: 'Subscription activated', subscription: { planType, status: 'active', amount: plan.amount, periodEnd: periodEnd.toISOString() } });
    } catch (err) {
      return errorResponse(res, 500, 'Internal server error');
    }
  }

  // ============================================
  // MANAGE (/api/subscriptions/manage)
  // ============================================
  else if (path === '/api/subscriptions/manage') {
    if (req.method === 'GET') {
      try {
        const { data } = await supabaseAdmin.from('subscriptions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).single();
        return res.status(200).json({ subscription: data || null });
      } catch (err) { return res.status(200).json({ subscription: null }); }
    }
    
    if (req.method === 'POST') {
      try {
        const { action } = req.body;
        if (action === 'cancel') {
          await supabaseAdmin.from('subscriptions').update({ status: 'cancelled' }).eq('user_id', user.id).eq('status', 'active');
          return res.status(200).json({ message: 'Subscription cancelled' });
        }
        if (action === 'reactivate') {
          const now = new Date(); const periodEnd = new Date(now); periodEnd.setMonth(periodEnd.getMonth() + 1);
          await supabaseAdmin.from('subscriptions').update({ status: 'active', current_period_start: now.toISOString(), current_period_end: periodEnd.toISOString() })
            .eq('user_id', user.id).in('status', ['cancelled', 'lapsed', 'inactive']);
          return res.status(200).json({ message: 'Subscription reactivated' });
        }
        return errorResponse(res, 400, 'Invalid action');
      } catch (err) { return errorResponse(res, 500, 'Failed to manage subscription'); }
    }
  }

  // ============================================
  // STATUS (/api/subscriptions/status)
  // ============================================
  else if (path === '/api/subscriptions/status') {
    if (req.method !== 'GET') return errorResponse(res, 405, 'Method not allowed');
    try {
      const { data } = await supabaseAdmin.from('subscriptions').select('status, plan_type, current_period_end').eq('user_id', user.id).eq('status', 'active').single();
      const isActive = !!data && new Date(data.current_period_end) > new Date();
      return res.status(200).json({ isActive, subscription: data || null });
    } catch (err) { return res.status(200).json({ isActive: false, subscription: null }); }
  }

  return errorResponse(res, 404, 'API Route not found');
}
