import { supabaseAdmin, getUser, handleCors, errorResponse } from '../_utils.js';

// Stripe would be imported here in production:
// import Stripe from 'stripe';
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const PLAN_PRICES = {
  monthly: { amount: 999, interval: 'month', name: 'Monthly Plan' },
  yearly: { amount: 9900, interval: 'year', name: 'Yearly Plan' },
};

export default async function handler(req, res) {
  if (handleCors(req, res) === true) return;

  if (req.method !== 'POST') {
    return errorResponse(res, 405, 'Method not allowed');
  }

  try {
    const user = await getUser(req);
    if (!user) {
      return errorResponse(res, 401, 'Unauthorized');
    }

    const { planType } = req.body;
    if (!planType || !PLAN_PRICES[planType]) {
      return errorResponse(res, 400, 'Invalid plan type. Use "monthly" or "yearly"');
    }

    const plan = PLAN_PRICES[planType];

    // In production, create a Stripe Checkout Session:
    // const session = await stripe.checkout.sessions.create({
    //   mode: 'subscription',
    //   customer_email: user.email,
    //   line_items: [{ price: plan.priceId, quantity: 1 }],
    //   success_url: `${process.env.VITE_APP_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
    //   cancel_url: `${process.env.VITE_APP_URL}/subscribe`,
    //   metadata: { userId: user.id, planType },
    // });

    // For demo, simulate subscription activation
    const now = new Date();
    const periodEnd = new Date(now);
    if (planType === 'yearly') {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    }

    // Create/update subscription record
    const { data: existingSub } = await supabaseAdmin
      .from('subscriptions')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (existingSub) {
      await supabaseAdmin
        .from('subscriptions')
        .update({
          plan_type: planType,
          status: 'active',
          current_period_start: now.toISOString(),
          current_period_end: periodEnd.toISOString(),
          monthly_amount: plan.amount,
          stripe_subscription_id: `demo_sub_${Date.now()}`,
        })
        .eq('id', existingSub.id);
    } else {
      await supabaseAdmin.from('subscriptions').insert({
        user_id: user.id,
        plan_type: planType,
        status: 'active',
        current_period_start: now.toISOString(),
        current_period_end: periodEnd.toISOString(),
        monthly_amount: plan.amount,
        stripe_subscription_id: `demo_sub_${Date.now()}`,
      });
    }

    return res.status(200).json({
      message: 'Subscription activated (demo mode)',
      // url: session.url, // In production, return Stripe Checkout URL
      subscription: {
        planType,
        status: 'active',
        amount: plan.amount,
        periodEnd: periodEnd.toISOString(),
      },
    });
  } catch (err) {
    console.error('Create checkout error:', err);
    return errorResponse(res, 500, 'Internal server error');
  }
}
