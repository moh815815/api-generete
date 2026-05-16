import { success, error } from '../utils/response.js'

export async function listWebhooks(request, env, user) {
  try {
    const { results } = await env.DB.prepare(
      'SELECT * FROM webhooks WHERE user_id = ? ORDER BY created_at DESC'
    ).bind(user.id).all()
    return success(results || [])
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function createWebhook(request, env, user) {
  try {
    const body = await request.json()
    const { url, events } = body

    if (!url) return error('رابط الويب هوك مطلوب.')
    if (!url.startsWith('https://')) return error('يجب أن يبدأ الرابط بـ https://')

    const arr = new Uint8Array(32)
    crypto.getRandomValues(arr)
    const secret = 'whsec_' + Array.from(arr, v => 'abcdefghijklmnopqrstuvwxyz0123456789'[v % 36]).join('')
    const eventsList = events || ['api.call', 'token.usage']

    const { results } = await env.DB.prepare(
      'INSERT INTO webhooks (user_id, url, events, secret) VALUES (?, ?, ?, ?) RETURNING id, user_id, url, events, is_active, created_at'
    ).bind(user.id, url, JSON.stringify(eventsList), secret).all()

    return success({ ...results?.[0], secret }, 201)
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function deleteWebhook(request, env, user, id) {
  try {
    await env.DB.prepare('DELETE FROM webhooks WHERE id = ? AND user_id = ?').bind(id, user.id).run()
    return success({ message: 'تم حذف الويب هوك' })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function testWebhook(request, env, user, id) {
  try {
    const { results } = await env.DB.prepare('SELECT * FROM webhooks WHERE id = ? AND user_id = ?').bind(id, user.id).all()
    const wh = results?.[0]
    if (!wh) return error('الويب هوك غير موجود.', 404)

    const payload = { event: 'test', data: { message: 'This is a test from API.Arab', timestamp: new Date().toISOString() } }
    const signature = btoa(wh.secret + JSON.stringify(payload))

    const response = await fetch(wh.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Arab-Signature': signature, 'User-Agent': 'API.Arab-Webhook/1.0' },
      body: JSON.stringify(payload),
    })

    await env.DB.prepare(
      'INSERT INTO webhook_logs (webhook_id, event, payload, response_status, response_body, status) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(id, 'test', JSON.stringify(payload), response.status, await response.text(), response.ok ? 'delivered' : 'failed').run()

    return success({ status: response.status, ok: response.ok })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function getWebhookLogs(request, env, user, id) {
  try {
    const { results } = await env.DB.prepare(
      'SELECT * FROM webhook_logs WHERE webhook_id = ? ORDER BY created_at DESC LIMIT 20'
    ).bind(id).all()
    return success(results || [])
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function companySettings(request, env, user) {
  try {
    if (request.method === 'GET') {
      const { results } = await env.DB.prepare(
        'SELECT * FROM company_settings WHERE user_id = ?'
      ).bind(user.id).all()
      return success(results?.[0] || null)
    }

    const body = await request.json()
    const { company_name, company_website, company_logo, tax_number, max_team_members, webhook_url, rate_limit, ip_whitelist } = body

    await env.DB.prepare(
      `INSERT INTO company_settings (user_id, company_name, company_website, company_logo, tax_number, max_team_members, webhook_url, rate_limit, ip_whitelist, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET
       company_name = ?, company_website = ?, company_logo = ?, tax_number = ?,
       max_team_members = ?, webhook_url = ?, rate_limit = ?, ip_whitelist = ?,
       updated_at = datetime('now')`
    ).bind(
      user.id, company_name, company_website, company_logo, tax_number, max_team_members || 5, webhook_url, rate_limit || 100, JSON.stringify(ip_whitelist || []),
      company_name, company_website, company_logo, tax_number, max_team_members || 5, webhook_url, rate_limit || 100, JSON.stringify(ip_whitelist || [])
    ).run()

    return success({ message: 'تم حفظ إعدادات الشركة' })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function generateCompanyApiKey(request, env, user) {
  try {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    const arr = new Uint8Array(64)
    crypto.getRandomValues(arr)
    const apiKey = 'comp_' + Array.from(arr, v => chars[v % chars.length]).join('')

    await env.DB.prepare(
      'INSERT INTO api_keys (user_id, name, key, permissions) VALUES (?, ?, ?, ?)'
    ).bind(user.id, 'Company API Key', apiKey, 'read,write').run()

    return success({ apiKey, message: 'تم إنشاء مفتاح الشركة. احتفظ به في مكان آمن.' }, 201)
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function bulkCreateApis(request, env, user) {
  try {
    const body = await request.json()
    const { endpoints } = body

    if (!endpoints || !Array.isArray(endpoints) || endpoints.length === 0) {
      return error('يرجى توفير مصفوفة من APIs.')
    }
    if (endpoints.length > 50) return error('الحد الأقصى 50 API في الطلب الواحد.')

    const results = []
    for (const ep of endpoints) {
      const fullPath = `/api/v1/${user.id}/${(ep.path || '').replace(/^\//, '')}`
      const { results: inserted } = await env.DB.prepare(
        'INSERT INTO api_endpoints (user_id, name, description, method, path, response_type, response_template, status_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id, name, path, method'
      ).bind(user.id, ep.name || 'Bulk API', ep.description || '', (ep.method || 'GET').toUpperCase(),
            fullPath, 'json', ep.response_template || '{"message": "ok"}', ep.status_code || 200).all()
      if (inserted?.[0]) results.push(inserted[0])
    }

    return success({ created: results.length, endpoints: results }, 201)
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}
