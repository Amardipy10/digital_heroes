import { supabaseAdmin, cors } from '../_utils.js';

// Stripe would be imported in production:
// import Stripe from 'stripe';
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
// const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

const PRIZE_POOL_PERCENTAGE = 0.30;

export default async function handler(req, res) {
  cors(res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // In production, verify the Stripe webhook signature:
    // const sig = req.headers['stripe-signature'];
    // const event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);

    // For demo, parse the body directly
    const event = req.body;
    const type = event.type;

    switch (type) {
      case 'checkout.session.completed': {
        const session = event.data?.object;
        const userId = session?.metadata?.userId;
        const planType = session?.metadata?.planType || 'monthly';

        if (userId) {
          const now = new Date();
          const periodEnd = new Date(now);
          if (planType === 'yearly') {
            periodEnd.setFullYear(periodEnd.getFullYear() + 1);
          } else {
            periodEnd.setMonth(periodEnd.getMonth() + 1);
          }

          const amount = planType === 'yearly' ? 9900 : 999;

          // Create subscription
          await supabaseAdmin.from('subscriptions').insert({
            user_id: userId,
            stripe_subscription_id: session.subscription || `sub_${Date.now()}`,
            plan_type: planType,
            status: 'active',
            current_period_start: now.toISOString(),
            current_period_end: periodEnd.toISOString(),
            monthly_amount: amount,
          });

          // Update Stripe customer ID on profile
          if (session.customer) {
            await supabaseAdmin
              .from('profiles')
              .update({ stripe_customer_id: session.customer })
              .eq('id', userId);
          }

          // Calculate charity contribution
          const { data: profile } = await supabaseAdmin
            .from('profiles')
            .select('selected_charity_id, charity_percentage')
            .eq('id', userId)
            .single();

          if (profile?.selected_charity_id) {
            const monthlyAmount = planType === 'yearly' ? Math.round(9900 / 12) : 999;
            const charityAmount = Math.round(monthlyAmount * (profile.charity_percentage / 100));

            await supabaseAdmin.from('charity_contributions').insert({
              user_id: userId,
              charity_id: profile.selected_charity_id,
              amount: charityAmount,
              month: now.getMonth() + 1,
              year: now.getFullYear(),
            });

            // Update charity total
            await supabaseAdmin.rpc('increment_charity_total', {
              charity_id_param: profile.selected_charity_id,
              amount_param: charityAmount,
            }).catch(() => {
              // Fallback if RPC doesn't exist
              supabaseAdmin
                .from('charities')
                .select('total_received')
                .eq('id', profile.selected_charity_id)
                .single()
                .then(({ data: charity }) => {
                  if (charity) {
                    supabaseAdmin
                      .from('charities')
                      .update({ total_received: charity.total_received + charityAmount })
                      .eq('id', profile.selected_charity_id);
                  }
                });
            });
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data?.object;
        if (subscription?.id) {
          const status = subscription.status === 'active' ? 'active' :
                         subscription.status === 'past_due' ? 'past_due' :
                         subscription.cancel_at_period_end ? 'cancelled' : subscription.status;

          await supabaseAdmin
            .from('subscriptions')
            .update({
              status,
              current_period_start: subscription.current_period_start
                ? new Date(subscription.current_period_start * 1000).toISOString()
                : undefined,
              current_period_end: subscription.current_period_end
                ? new Date(subscription.current_period_end * 1000).toISOString()
                : undefined,
            })
            .eq('stripe_subscription_id', subscription.id);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data?.object;
        if (subscription?.id) {
          await supabaseAdmin
            .from('subscriptions')
            .update({ status: 'cancelled' })
            .eq('stripe_subscription_id', subscription.id);
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data?.object;
        // Track successful recurring payment
        if (invoice?.subscription) {
          const { data: sub } = await supabaseAdmin
            .from('subscriptions')
            .select('user_id, plan_type')
            .eq('stripe_subscription_id', invoice.subscription)
            .single();

          if (sub) {
            // Create charity contribution for this billing cycle
            const { data: profile } = await supabaseAdmin
              .from('profiles')
              .select('selected_charity_id, charity_percentage')
              .eq('id', sub.user_id)
              .single();

            if (profile?.selected_charity_id) {
              const now = new Date();
              const monthlyAmount = sub.plan_type === 'yearly' ? Math.round(9900 / 12) : 999;
              const charityAmount = Math.round(monthlyAmount * (profile.charity_percentage / 100));

              await supabaseAdmin.from('charity_contributions').insert({
                user_id: sub.user_id,
                charity_id: profile.selected_charity_id,
                amount: charityAmount,
                month: now.getMonth() + 1,
                year: now.getFullYear(),
              });
            }
          }
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${type}`);
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err);
    return res.status(400).json({ error: 'Webhook error' });
  }
}
