import { success, error } from '../utils/response.js'
import { getSubscription, getPlans, upgradeSubscription, createPayment } from '../db/queries.js'

export async function getCurrentSubscription(request, env, user) {
  try {
    const sub = await getSubscription(env.DB, user.id)
    if (!sub) {
      return success(null)
    }
    return success(sub)
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function listPlans(request, env) {
  try {
    const plans = await getPlans(env.DB)
    return success(plans)
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function createCheckoutSession(request, env, user) {
  try {
    const body = await request.json()
    const { planId, interval } = body

    if (!planId) {
      return error('معرّف الباقة مطلوب.')
    }

    const { results } = await env.DB.prepare('SELECT * FROM plans WHERE id = ? AND is_active = 1').bind(planId).all()
    const plan = results?.[0]

    if (!plan) {
      return error('الباقة غير موجودة.', 404)
    }

    const price = interval === 'yearly' ? plan.price_yearly : plan.price_monthly

    const payment = await createPayment(env.DB, {
      userId: user.id,
      subscriptionId: null,
      amount: price,
      currency: 'USD',
      paymentMethod: 'stripe',
      transactionId: 'pending_' + Date.now(),
      status: 'pending'
    })

    return success({
      paymentId: payment.id,
      amount: price,
      currency: 'USD',
      plan: { name: plan.name, name_ar: plan.name_ar },
      checkoutUrl: `/api/payments/confirm/${payment.id}`
    })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function confirmPayment(request, env, user, paymentId) {
  try {
    const { results } = await env.DB.prepare(
      'SELECT * FROM payments WHERE id = ? AND user_id = ?'
    ).bind(paymentId, user.id).all()
    const payment = results?.[0]

    if (!payment) {
      return error('الدفعة غير موجودة.', 404)
    }

    await env.DB.prepare(
      "UPDATE payments SET status = 'completed', transaction_id = ? WHERE id = ?"
    ).bind('txn_' + Date.now(), paymentId).run()

    const { results: planResults } = await env.DB.prepare(
      'SELECT * FROM plans WHERE price_monthly = ? OR price_yearly = ?'
    ).bind(payment.amount, payment.amount).all()
    const plan = planResults?.[0]

    if (plan) {
      const existingSub = await getSubscription(env.DB, user.id)
      if (existingSub) {
        await env.DB.prepare(
          `UPDATE subscriptions SET plan_type = ?, tokens_limit = ?, api_limit = ?, tokens_used = 0, status = 'active', updated_at = datetime('now') WHERE id = ?`
        ).bind(plan.name, plan.tokens_limit, plan.api_limit, existingSub.id).run()
      }
    }

    return success({ message: 'تم تأكيد الدفع بنجاح! تم ترقية خطتك.' })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}
