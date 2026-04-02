import { supabaseAdmin, cors } from './_utils.js';

export default async function handler(req, res) {
  cors(res);
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const event = req.body;
    const type = event.type;

    if (type === 'checkout.session.completed') {
      const session = event.data?.object;
      const userId = session?.metadata?.userId;
      const planType = session?.metadata?.planType || 'monthly';

      if (userId) {
        const now = new Date(); const periodEnd = new Date(now);
        if (planType === 'yearly') periodEnd.setFullYear(periodEnd.getFullYear() + 1);
        else periodEnd.setMonth(periodEnd.getMonth() + 1);

        await supabaseAdmin.from('subscriptions').insert({ user_id: userId, stripe_subscription_id: session.subscription || `sub_${Date.now()}`, plan_type: planType, status: 'active', current_period_start: now.toISOString(), current_period_end: periodEnd.toISOString(), monthly_amount: planType === 'yearly' ? 9900 : 999 });
        if (session.customer) await supabaseAdmin.from('profiles').update({ stripe_customer_id: session.customer }).eq('id', userId);

        const { data: profile } = await supabaseAdmin.from('profiles').select('selected_charity_id, charity_percentage').eq('id', userId).single();
        if (profile?.selected_charity_id) {
          const charityAmount = Math.round((planType === 'yearly' ? 825 : 999) * (profile.charity_percentage / 100));
          await supabaseAdmin.from('charity_contributions').insert({ user_id: userId, charity_id: profile.selected_charity_id, amount: charityAmount, month: now.getMonth() + 1, year: now.getFullYear() });
          
          supabaseAdmin.rpc('increment_charity_total', { charity_id_param: profile.selected_charity_id, amount_param: charityAmount }).catch(() => {
            supabaseAdmin.from('charities').select('total_received').eq('id', profile.selected_charity_id).single().then(({ data: charity }) => {
              if (charity) supabaseAdmin.from('charities').update({ total_received: charity.total_received + charityAmount }).eq('id', profile.selected_charity_id);
            });
          });
        }
      }
    } 
    else if (type === 'customer.subscription.updated') {
      const sub = event.data?.object;
      if (sub?.id) await supabaseAdmin.from('subscriptions').update({ status: sub.status === 'active' ? 'active' : sub.cancel_at_period_end ? 'cancelled' : sub.status, current_period_start: sub.current_period_start ? new Date(sub.current_period_start * 1000).toISOString() : undefined, current_period_end: sub.current_period_end ? new Date(sub.current_period_end * 1000).toISOString() : undefined }).eq('stripe_subscription_id', sub.id);
    }
    else if (type === 'customer.subscription.deleted') {
      const sub = event.data?.object;
      if (sub?.id) await supabaseAdmin.from('subscriptions').update({ status: 'cancelled' }).eq('stripe_subscription_id', sub.id);
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    return res.status(400).json({ error: 'Webhook error' });
  }
}
