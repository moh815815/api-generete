import { success, error } from '../utils/response.js'

export async function adminDashboard(request, env, user) {
  try {
    const { results: userStats } = await env.DB.prepare(
      "SELECT COUNT(*) as total, SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active, SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins FROM users"
    ).all()
    const { results: apiStats } = await env.DB.prepare(
      'SELECT COUNT(*) as total, SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active FROM api_endpoints'
    ).all()
    const { results: paymentStats } = await env.DB.prepare(
      "SELECT COUNT(*) as total, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed, SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as revenue FROM payments"
    ).all()
    const { results: subStats } = await env.DB.prepare(
      "SELECT plan_type, COUNT(*) as count FROM subscriptions WHERE status = 'active' GROUP BY plan_type ORDER BY count DESC"
    ).all()
    const { results: recentUsers } = await env.DB.prepare(
      'SELECT id, name, email, company, role, is_active, created_at FROM users ORDER BY created_at DESC LIMIT 10'
    ).all()
    const { results: recentPayments } = await env.DB.prepare(
      'SELECT p.*, u.name as user_name FROM payments p JOIN users u ON p.user_id = u.id ORDER BY p.created_at DESC LIMIT 10'
    ).all()

    return success({
      users: userStats?.[0] || { total: 0, active: 0, admins: 0 },
      apis: apiStats?.[0] || { total: 0, active: 0 },
      payments: paymentStats?.[0] || { total: 0, completed: 0, revenue: 0 },
      subscriptions: subStats || [],
      recentUsers: recentUsers || [],
      recentPayments: recentPayments || [],
    })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function listUsers(request, env, user) {
  try {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page')) || 1
    const limit = parseInt(url.searchParams.get('limit')) || 20
    const offset = (page - 1) * limit
    const search = url.searchParams.get('search') || ''

    let query = 'SELECT id, email, name, company, phone, country, role, is_active, created_at FROM users'
    let countQuery = 'SELECT COUNT(*) as total FROM users'
    const params = []
    const countParams = []

    if (search) {
      const where = ' WHERE (name LIKE ? OR email LIKE ? OR company LIKE ?)'
      query += where
      countQuery += where
      const s = `%${search}%`
      params.push(s, s, s)
      countParams.push(s, s, s)
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?'
    params.push(limit, offset)

    const { results: users } = await env.DB.prepare(query).bind(...params).all()
    const { results: total } = await env.DB.prepare(countQuery).bind(...countParams).all()

    return success({
      users: users || [],
      total: total?.[0]?.total || 0,
      page,
      limit,
      totalPages: Math.ceil((total?.[0]?.total || 0) / limit),
    })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function getUserDetail(request, env, user, userId) {
  try {
    const { results: u } = await env.DB.prepare(
      'SELECT id, email, name, company, phone, country, role, is_active, email_verified, created_at, updated_at FROM users WHERE id = ?'
    ).bind(userId).all()

    if (!u || u.length === 0) return error('المستخدم غير موجود.', 404)

    const [subscriptions, endpoints, apiKeys, payments, usage] = await Promise.all([
      env.DB.prepare('SELECT * FROM subscriptions WHERE user_id = ? ORDER BY created_at DESC').bind(userId).all().then(r => r.results || []),
      env.DB.prepare('SELECT id, name, method, path, is_active, created_at FROM api_endpoints WHERE user_id = ?').bind(userId).all().then(r => r.results || []),
      env.DB.prepare('SELECT id, name, key, is_active, last_used, created_at FROM api_keys WHERE user_id = ?').bind(userId).all().then(r => r.results || []),
      env.DB.prepare('SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC').bind(userId).all().then(r => r.results || []),
      env.DB.prepare('SELECT COUNT(*) as total, SUM(tokens_used) as tokens FROM token_usage WHERE user_id = ?').bind(userId).all().then(r => r.results?.[0] || { total: 0, tokens: 0 }),
    ])

    return success({ user: u[0], subscriptions, endpoints, apiKeys, payments, usage })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function toggleUserStatus(request, env, user, userId) {
  try {
    const body = await request.json()
    const isActive = body.is_active !== undefined ? body.is_active : 1
    await env.DB.prepare('UPDATE users SET is_active = ?, updated_at = datetime(\'now\') WHERE id = ?').bind(isActive, userId).run()
    await env.DB.prepare(
      'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)'
    ).bind(user.id, 'toggle_user_status', 'user', userId, JSON.stringify({ is_active: isActive })).run()
    return success({ message: 'تم تحديث حالة المستخدم' })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function updateUserRole(request, env, user, userId) {
  try {
    const body = await request.json()
    const { role } = body
    if (!['user', 'admin', 'superadmin'].includes(role)) return error('صلاحية غير صالحة.')

    await env.DB.prepare('UPDATE users SET role = ?, updated_at = datetime(\'now\') WHERE id = ?').bind(role, userId).run()
    await env.DB.prepare(
      'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)'
    ).bind(user.id, 'update_user_role', 'user', userId, JSON.stringify({ role })).run()
    return success({ message: 'تم تحديث صلاحية المستخدم' })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function listAllPayments(request, env, user) {
  try {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page')) || 1
    const limit = parseInt(url.searchParams.get('limit')) || 20
    const offset = (page - 1) * limit
    const status = url.searchParams.get('status') || ''

    let query = 'SELECT p.*, u.name as user_name, u.email as user_email FROM payments p JOIN users u ON p.user_id = u.id'
    const params = []
    if (status) { query += ' WHERE p.status = ?'; params.push(status) }
    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?'
    params.push(limit, offset)

    const { results: payments } = await env.DB.prepare(query).bind(...params).all()
    return success({ payments: payments || [], page, limit })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function updatePlan(request, env, user) {
  try {
    const body = await request.json()
    const { id, name, name_ar, tokens_limit, api_limit, price_monthly, price_yearly, features, is_active } = body

    if (!id) return error('معرّف الباقة مطلوب.')

    await env.DB.prepare(
      'UPDATE plans SET name=?, name_ar=?, tokens_limit=?, api_limit=?, price_monthly=?, price_yearly=?, features=?, is_active=? WHERE id=?'
    ).bind(name, name_ar, tokens_limit, api_limit, price_monthly, price_yearly, JSON.stringify(features), is_active ?? 1, id).run()

    await env.DB.prepare(
      'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)'
    ).bind(user.id, 'update_plan', 'plan', id, JSON.stringify(body)).run()

    return success({ message: 'تم تحديث الباقة' })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function getSystemSettings(request, env, user) {
  try {
    const { results } = await env.DB.prepare('SELECT key, value FROM system_settings').all()
    const settings = {}
    for (const s of results || []) settings[s.key] = s.value
    return success(settings)
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function updateSystemSettings(request, env, user) {
  try {
    const body = await request.json()
    for (const [key, value] of Object.entries(body)) {
      await env.DB.prepare(
        'INSERT INTO system_settings (key, value, updated_at) VALUES (?, ?, datetime(\'now\')) ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = datetime(\'now\')'
      ).bind(key, String(value), String(value)).run()
    }
    await env.DB.prepare(
      'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)'
    ).bind(user.id, 'update_settings', 'system', 0, JSON.stringify(body)).run()
    return success({ message: 'تم حفظ الإعدادات' })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function getAdminLogs(request, env, user) {
  try {
    const { results } = await env.DB.prepare(
      'SELECT al.*, u.name as admin_name FROM admin_logs al JOIN users u ON al.admin_id = u.id ORDER BY al.created_at DESC LIMIT 50'
    ).all()
    return success(results || [])
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function getAllEndpoints(request, env, user) {
  try {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page')) || 1
    const limit = parseInt(url.searchParams.get('limit')) || 20
    const offset = (page - 1) * limit

    const { results: endpoints } = await env.DB.prepare(
      'SELECT ae.*, u.name as user_name, u.email as user_email FROM api_endpoints ae JOIN users u ON ae.user_id = u.id ORDER BY ae.created_at DESC LIMIT ? OFFSET ?'
    ).bind(limit, offset).all()

    return success({ endpoints: endpoints || [], page, limit })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}
