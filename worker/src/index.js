import { success, error, handleOptions } from './utils/response.js'
import { requireAuth } from './middleware/auth.js'
import { requireAdmin } from './middleware/admin.js'
import { getApiKeyByValue, getApiEndpoint, recordTokenUsage } from './db/queries.js'

import { register, login } from './routes/auth.js'
import { listApis, createApi, updateApi, removeApi, testApi } from './routes/apiGenerator.js'
import { listApiKeys, generateApiKey, removeApiKey } from './routes/apiKeys.js'
import { getCurrentSubscription, listPlans, createCheckoutSession, confirmPayment } from './routes/subscriptions.js'
import { getAnalytics, getDashboardStats } from './routes/analytics.js'
import {
  adminDashboard, listUsers, getUserDetail, toggleUserStatus, updateUserRole,
  listAllPayments, updatePlan, getSystemSettings, updateSystemSettings,
  getAdminLogs, getAllEndpoints
} from './routes/admin.js'
import {
  listGateways, createPayment, confirmArabPayment, getPaymentHistory, getInvoices
} from './routes/payments.js'
import {
  listWebhooks, createWebhook, deleteWebhook, testWebhook, getWebhookLogs,
  companySettings, generateCompanyApiKey, bulkCreateApis
} from './routes/webhooks.js'

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const path = url.pathname
    const method = request.method.toUpperCase()

    if (method === 'OPTIONS') return handleOptions()

    // Public API Gateway: Serve user-generated APIs
    const apiMatch = path.match(/^\/api\/v1\/(\d+)\/(.+)$/)
    if (apiMatch) return handleApiRequest(request, env, apiMatch[1], apiMatch[2])

    // Auth Routes
    if (path === '/api/auth/register' && method === 'POST') return register(request, env)
    if (path === '/api/auth/login' && method === 'POST') return login(request, env)

    // Public: Payment gateways
    if (path === '/api/gateways' && method === 'GET') return listGateways(request, env)
    if (path === '/api/plans' && method === 'GET') return listPlans(request, env)

    // Protected Routes
    const auth = await requireAuth(request, env)
    if (auth.response) return auth.response
    const user = auth.user

    // Dashboard
    if (path === '/api/dashboard/stats' && method === 'GET') return getDashboardStats(request, env, user)

    // API Endpoints CRUD
    if (path === '/api/endpoints' && method === 'GET') return listApis(request, env, user)
    if (path === '/api/endpoints' && method === 'POST') return createApi(request, env, user)
    if (path.match(/^\/api\/endpoints\/\d+$/) && method === 'PUT') return updateApi(request, env, user, path.split('/')[3])
    if (path.match(/^\/api\/endpoints\/\d+$/) && method === 'DELETE') return removeApi(request, env, user, path.split('/')[3])
    if (path.match(/^\/api\/endpoints\/\d+\/test$/) && method === 'GET') return testApi(request, env, user, path.split('/')[3])

    // API Keys
    if (path === '/api/keys' && method === 'GET') return listApiKeys(request, env, user)
    if (path === '/api/keys' && method === 'POST') return generateApiKey(request, env, user)
    if (path.match(/^\/api\/keys\/\d+$/) && method === 'DELETE') return removeApiKey(request, env, user, path.split('/')[3])

    // Subscription
    if (path === '/api/subscription' && method === 'GET') return getCurrentSubscription(request, env, user)
    if (path === '/api/subscription/checkout' && method === 'POST') return createCheckoutSession(request, env, user)
    if (path.match(/^\/api\/payments\/confirm\/\d+$/) && method === 'POST') return confirmPayment(request, env, user, path.split('/')[4])

    // Arab Payments
    if (path === '/api/payments' && method === 'POST') return createPayment(request, env, user)
    if (path.match(/^\/api\/payments\/\d+\/confirm$/) && method === 'POST') return confirmArabPayment(request, env, user, path.split('/')[3])
    if (path === '/api/payments/history' && method === 'GET') return getPaymentHistory(request, env, user)
    if (path === '/api/invoices' && method === 'GET') return getInvoices(request, env, user)

    // Webhooks
    if (path === '/api/webhooks' && method === 'GET') return listWebhooks(request, env, user)
    if (path === '/api/webhooks' && method === 'POST') return createWebhook(request, env, user)
    if (path.match(/^\/api\/webhooks\/\d+$/) && method === 'DELETE') return deleteWebhook(request, env, user, path.split('/')[3])
    if (path.match(/^\/api\/webhooks\/\d+\/test$/) && method === 'POST') return testWebhook(request, env, user, path.split('/')[3])
    if (path.match(/^\/api\/webhooks\/\d+\/logs$/) && method === 'GET') return getWebhookLogs(request, env, user, path.split('/')[3])

    // Company / Business API
    if (path === '/api/company/settings' && (method === 'GET' || method === 'POST')) return companySettings(request, env, user)
    if (path === '/api/company/api-key' && method === 'POST') return generateCompanyApiKey(request, env, user)
    if (path === '/api/company/bulk-apis' && method === 'POST') return bulkCreateApis(request, env, user)

    // Analytics
    if (path === '/api/analytics' && method === 'GET') return getAnalytics(request, env, user)

    // User profile
    if (path === '/api/user' && method === 'GET') return success(user)

    // ---- Admin Routes ----
    if (user.role !== 'admin' && user.role !== 'superadmin') return error('المسار غير موجود.', 404)

    if (path === '/api/admin/dashboard' && method === 'GET') return adminDashboard(request, env, user)
    if (path === '/api/admin/users' && method === 'GET') return listUsers(request, env, user)
    if (path.match(/^\/api\/admin\/users\/\d+$/) && method === 'GET') return getUserDetail(request, env, user, path.split('/')[4])
    if (path.match(/^\/api\/admin\/users\/\d+\/toggle$/) && method === 'POST') return toggleUserStatus(request, env, user, path.split('/')[4])
    if (path.match(/^\/api\/admin\/users\/\d+\/role$/) && method === 'POST') return updateUserRole(request, env, user, path.split('/')[4])
    if (path === '/api/admin/payments' && method === 'GET') return listAllPayments(request, env, user)
    if (path === '/api/admin/plans' && method === 'PUT') return updatePlan(request, env, user)
    if (path === '/api/admin/settings' && method === 'GET') return getSystemSettings(request, env, user)
    if (path === '/api/admin/settings' && method === 'POST') return updateSystemSettings(request, env, user)
    if (path === '/api/admin/logs' && method === 'GET') return getAdminLogs(request, env, user)
    if (path === '/api/admin/endpoints' && method === 'GET') return getAllEndpoints(request, env, user)

    return error('المسار غير موجود.', 404)
  }
}

async function handleApiRequest(request, env, userId, apiPath) {
  try {
    const method = request.method.toUpperCase()
    const searchPath = `/api/v1/${userId}/${apiPath}`

    const { results } = await env.DB.prepare(
      'SELECT * FROM api_endpoints WHERE user_id = ? AND path = ? AND is_active = 1'
    ).bind(parseInt(userId), searchPath).all()

    const endpoint = results?.[0]
    if (!endpoint) {
      return new Response(JSON.stringify({ error: 'API endpoint not found' }), {
        status: 404, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      })
    }

    if (endpoint.method !== method) {
      return new Response(JSON.stringify({ error: `Method ${method} not allowed. Use ${endpoint.method}` }), {
        status: 405, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      })
    }

    const apiKey = request.headers.get('X-API-Key') || request.headers.get('Authorization')?.replace('Bearer ', '')
    if (!apiKey || apiKey === 'null') {
      await recordTokenUsage(env.DB, { userId: parseInt(userId), apiKeyId: null, apiEndpointId: endpoint.id,
        tokens: 1, path: searchPath, method, statusCode: 401, ip: request.headers.get('CF-Connecting-IP') || 'unknown' })
      return new Response(JSON.stringify({ error: 'API key is required. Add X-API-Key header.' }), {
        status: 401, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      })
    }

    const keyRecord = await getApiKeyByValue(env.DB, apiKey)
    if (!keyRecord || keyRecord.user_id !== parseInt(userId)) {
      return new Response(JSON.stringify({ error: 'Invalid API key' }), {
        status: 403, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      })
    }

    await env.DB.prepare("UPDATE api_keys SET last_used = datetime('now') WHERE id = ?").bind(keyRecord.id).run()

    const { results: subResults } = await env.DB.prepare(
      'SELECT tokens_limit, tokens_used FROM subscriptions WHERE user_id = ? AND status = ? ORDER BY id DESC LIMIT 1'
    ).bind(parseInt(userId), 'active').all()

    const sub = subResults?.[0]
    if (sub && sub.tokens_limit > 0 && sub.tokens_used >= sub.tokens_limit) {
      return new Response(JSON.stringify({ error: 'Token limit exceeded. Upgrade your plan.' }), {
        status: 429, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      })
    }

    if (endpoint.delay_max > 0) {
      const delay = endpoint.delay_min + Math.floor(Math.random() * (endpoint.delay_max - endpoint.delay_min + 1))
      await new Promise(resolve => setTimeout(resolve, delay))
    }

    let responseData
    try { responseData = JSON.parse(endpoint.response_template) }
    catch { responseData = { message: endpoint.response_template } }

    const tokensUsed = 1
    await recordTokenUsage(env.DB, { userId: parseInt(userId), apiKeyId: keyRecord.id, apiEndpointId: endpoint.id,
      tokens: tokensUsed, path: searchPath, method, statusCode: endpoint.status_code || 200,
      ip: request.headers.get('CF-Connecting-IP') || 'unknown' })

    // Trigger webhooks
    triggerWebhook(env, parseInt(userId), 'api.call', { endpoint: endpoint.name, path: searchPath, method, statusCode: endpoint.status_code })

    const headers = { 'Content-Type': 'application/json', 'X-API-Arab': 'true', 'X-Tokens-Used': String(tokensUsed), 'Access-Control-Allow-Origin': '*' }
    if (endpoint.headers_config && endpoint.headers_config !== '{}') {
      try { Object.assign(headers, JSON.parse(endpoint.headers_config)) } catch {}
    }

    return new Response(JSON.stringify(responseData), {
      status: endpoint.status_code || 200, headers
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    })
  }
}

async function triggerWebhook(env, userId, event, data) {
  try {
    const { results } = await env.DB.prepare(
      'SELECT * FROM webhooks WHERE user_id = ? AND is_active = 1'
    ).bind(userId).all()

    for (const wh of results || []) {
      let events
      try { events = JSON.parse(wh.events) } catch { events = [] }
      if (!events.includes(event) && !events.includes('*')) continue

      const payload = { event, data, timestamp: new Date().toISOString() }
      const signature = btoa(wh.secret + JSON.stringify(payload))

      env.DB.prepare(
        'INSERT INTO webhook_logs (webhook_id, event, payload, response_status, response_body, status) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(wh.id, event, JSON.stringify(payload), 0, 'pending', 'pending').run()

      fetch(wh.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-API-Arab-Signature': signature, 'User-Agent': 'API.Arab-Webhook/1.0' },
        body: JSON.stringify(payload),
      }).then(async res => {
        await env.DB.prepare(
          "UPDATE webhook_logs SET response_status = ?, response_body = ?, status = 'delivered' WHERE webhook_id = ? AND status = 'pending' ORDER BY id DESC LIMIT 1"
        ).bind(res.status, await res.text(), wh.id).run()
        await env.DB.prepare("UPDATE webhooks SET last_triggered = datetime('now') WHERE id = ?").bind(wh.id).run()
      }).catch(async () => {
        await env.DB.prepare(
          "UPDATE webhook_logs SET status = 'failed' WHERE webhook_id = ? AND status = 'pending' ORDER BY id DESC LIMIT 1"
        ).bind(wh.id).run()
      })
    }
  } catch {}
}
