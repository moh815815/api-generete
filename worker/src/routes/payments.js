import { success, error } from '../utils/response.js'

const GATEWAYS = {
  fawry: { name: 'Fawry', country: 'EG', currency: 'EGP' },
  instapay: { name: 'InstaPay', country: 'EG', currency: 'EGP' },
  vodafone_cash: { name: 'Vodafone Cash', country: 'EG', currency: 'EGP' },
  mada: { name: 'Mada', country: 'SA', currency: 'SAR' },
  sadad: { name: 'SADAD', country: 'SA', currency: 'SAR' },
  stc_pay: { name: 'STC Pay', country: 'SA', currency: 'SAR' },
  knet: { name: 'KNET', country: 'KW', currency: 'KWD' },
  benefit: { name: 'BenefitPay', country: 'BH', currency: 'BHD' },
  nps: { name: 'NPS', country: 'QA', currency: 'QAR' },
  oman_net: { name: 'OmanNet', country: 'OM', currency: 'OMR' },
  e_fawateer: { name: 'eFAWATEERcom', country: 'JO', currency: 'JOD' },
  amex: { name: 'American Express', country: 'AE', currency: 'AED' },
  apple_pay: { name: 'Apple Pay', country: 'AE', currency: 'AED' },
  paypal: { name: 'PayPal', country: 'INTL', currency: 'USD' },
  stripe: { name: 'Stripe', country: 'INTL', currency: 'USD' },
}

export async function listGateways(request, env) {
  try {
    const { results } = await env.DB.prepare(
      'SELECT * FROM payment_methods WHERE is_active = 1 ORDER BY country ASC'
    ).all()

    const grouped = {}
    for (const gw of results || []) {
      if (!grouped[gw.country]) grouped[gw.country] = { country: gw.country, gateways: [] }
      grouped[gw.country].gateways.push(gw)
    }

    return success(Object.values(grouped))
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function createPayment(request, env, user) {
  try {
    const body = await request.json()
    const { planId, interval, paymentMethod } = body

    if (!planId || !paymentMethod) return error('معرّف الباقة وطريقة الدفع مطلوبان.')

    const { results: planResults } = await env.DB.prepare(
      'SELECT * FROM plans WHERE id = ? AND is_active = 1'
    ).bind(planId).all()
    const plan = planResults?.[0]
    if (!plan) return error('الباقة غير موجودة.', 404)

    const price = interval === 'yearly' ? plan.price_yearly : plan.price_monthly
    if (price <= 0) return error('هذه الباقة مجانية.')

    const gateway = GATEWAYS[paymentMethod]
    if (!gateway) return error('طريقة الدفع غير مدعومة.')

    const invoiceNumber = `INV-${Date.now()}-${user.id}`
    const taxAmount = price * 0.15
    const totalAmount = price + taxAmount

    // Create payment record
    const { results: paymentResults } = await env.DB.prepare(
      'INSERT INTO payments (user_id, amount, currency, payment_method, status, notes) VALUES (?, ?, ?, ?, ?, ?) RETURNING *'
    ).bind(user.id, price, gateway.currency, paymentMethod, 'pending', `Plan: ${plan.name}, Interval: ${interval}`).all()
    const payment = paymentResults?.[0]

    // Create invoice
    await env.DB.prepare(
      'INSERT INTO invoices (user_id, payment_id, invoice_number, amount, tax_amount, total_amount, currency, due_date) VALUES (?, ?, ?, ?, ?, ?, ?, datetime(\'now\', \'+7 days\'))'
    ).bind(user.id, payment.id, invoiceNumber, price, taxAmount, totalAmount, gateway.currency).run()

    const gatewayInfo = {
      fawry: { type: 'reference_number', instructions: 'ادفع عبر فوري في أي فرع أو من خلال الموقع الإلكتروني', reference: `FW-${payment.id}-${Date.now()}` },
      instapay: { type: 'wallet', instructions: 'ادفع عبر إنستا باي على الرقم', wallet: '01000000000' },
      vodafone_cash: { type: 'wallet', instructions: 'ادفع عبر فودافون كاش على الرقم', wallet: '01000000000' },
      mada: { type: 'card', instructions: 'ادفع عبر بطاقة مدى البنكية' },
      sadad: { type: 'sadad', instructions: 'ادفع عبر نظام سداد', sadad_id: `SD-${payment.id}` },
      stc_pay: { type: 'wallet', instructions: 'ادفع عبر محفظة STC Pay', wallet: '0500000000' },
      knet: { type: 'card', instructions: 'ادفع عبر بطاقة KNET البنكية' },
      benefit: { type: 'wallet', instructions: 'ادفع عبر تطبيق BenefitPay' },
      paypal: { type: 'redirect', instructions: 'سيتم تحويلك إلى PayPal لإتمام الدفع' },
      stripe: { type: 'redirect', instructions: 'سيتم تحويلك إلى Stripe لإتمام الدفع' },
    }

    return success({
      payment: {
        id: payment.id,
        amount: price,
        currency: gateway.currency,
        totalAmount,
        taxAmount,
        status: 'pending',
        invoiceNumber,
      },
      gateway: {
        code: paymentMethod,
        name: gateway.name,
        info: gatewayInfo[paymentMethod] || { type: 'redirect', instructions: 'اتبع التعليمات لإتمام الدفع' },
      },
    }, 201)
  } catch (e) {
    return error('حدث خطأ في إنشاء الدفع: ' + e.message, 500)
  }
}

export async function confirmArabPayment(request, env, user, paymentId) {
  try {
    const { results } = await env.DB.prepare(
      'SELECT * FROM payments WHERE id = ? AND user_id = ?'
    ).bind(paymentId, user.id).all()
    const payment = results?.[0]
    if (!payment) return error('الدفعة غير موجودة.', 404)

    if (payment.status === 'completed') return error('الدفعة مكتملة بالفعل.')

    const transactionId = `TXN-${Date.now()}-${payment.id}`
    await env.DB.prepare(
      "UPDATE payments SET status = 'completed', transaction_id = ?, updated_at = datetime('now') WHERE id = ?"
    ).bind(transactionId, paymentId).run()

    await env.DB.prepare(
      "UPDATE invoices SET status = 'paid', paid_at = datetime('now') WHERE payment_id = ?"
    ).bind(paymentId).run()

    // Extract plan info from notes
    const notes = payment.notes || ''
    const planMatch = notes.match(/Plan: ([^,]+)/)
    const planName = planMatch ? planMatch[1] : 'Starter'
    const intervalMatch = notes.match(/Interval: ([^,]+)/)
    const interval = intervalMatch ? intervalMatch[1] : 'monthly'

    const { results: planResults } = await env.DB.prepare(
      'SELECT * FROM plans WHERE name = ? OR name_ar = ?'
    ).bind(planName, planName).all()
    const plan = planResults?.[0]

    if (plan) {
      const existingSub = await env.DB.prepare(
        'SELECT * FROM subscriptions WHERE user_id = ? AND status = ? ORDER BY id DESC LIMIT 1'
      ).bind(user.id, 'active').all().then(r => r.results?.[0])

      if (existingSub) {
        await env.DB.prepare(
          "UPDATE subscriptions SET plan_type = ?, tokens_limit = ?, api_limit = ?, tokens_used = 0, updated_at = datetime('now') WHERE id = ?"
        ).bind(plan.name, plan.tokens_limit, plan.api_limit, existingSub.id).run()
      }
    }

    await env.DB.prepare(
      'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)'
    ).bind(user.id, 'payment_completed', 'payment', paymentId, JSON.stringify({ transactionId, plan: planName })).run()

    return success({ message: 'تم تأكيد الدفع بنجاح! تم ترقية خطتك.', transactionId })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function getPaymentHistory(request, env, user) {
  try {
    const { results } = await env.DB.prepare(
      'SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 20'
    ).bind(user.id).all()
    return success(results || [])
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function getInvoices(request, env, user) {
  try {
    const { results } = await env.DB.prepare(
      'SELECT i.*, p.payment_method, p.status as payment_status FROM invoices i LEFT JOIN payments p ON i.payment_id = p.id WHERE i.user_id = ? ORDER BY i.created_at DESC'
    ).bind(user.id).all()
    return success(results || [])
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}
