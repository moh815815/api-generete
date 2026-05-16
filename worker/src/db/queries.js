// Database query helpers

export async function getUserByEmail(db, email) {
  const { results } = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).all()
  return results?.[0] || null
}

export async function getUserById(db, id) {
  const { results } = await db.prepare('SELECT id, email, name, company, role, is_active, created_at FROM users WHERE id = ?').bind(id).all()
  return results?.[0] || null
}

export async function createUser(db, { email, passwordHash, name, company }) {
  const { results } = await db.prepare(
    'INSERT INTO users (email, password_hash, name, company) VALUES (?, ?, ?, ?) RETURNING id, email, name, company, role, created_at'
  ).bind(email, passwordHash, name, company || '').all()
  return results?.[0] || null
}

export async function getSubscription(db, userId) {
  const { results } = await db.prepare(
    'SELECT * FROM subscriptions WHERE user_id = ? AND status = ? ORDER BY id DESC LIMIT 1'
  ).bind(userId, 'active').all()
  return results?.[0] || null
}

export async function createSubscription(db, userId, planType) {
  const { results } = await db.prepare(
    'INSERT INTO subscriptions (user_id, plan_type, tokens_limit, api_limit) VALUES (?, ?, 1000, 5) RETURNING *'
  ).bind(userId, planType).all()
  return results?.[0] || null
}

export async function createFreeSubscription(db, userId) {
  const { results } = await db.prepare(
    "INSERT INTO subscriptions (user_id, plan_type, tokens_limit, api_limit, tokens_used) VALUES (?, 'free', 1000, 5, 0) RETURNING *"
  ).bind(userId).all()
  return results?.[0] || null
}

export async function getApiEndpoints(db, userId) {
  const { results } = await db.prepare(
    'SELECT * FROM api_endpoints WHERE user_id = ? ORDER BY created_at DESC'
  ).bind(userId).all()
  return results || []
}

export async function getApiEndpoint(db, id, userId) {
  const { results } = await db.prepare(
    'SELECT * FROM api_endpoints WHERE id = ? AND user_id = ?'
  ).bind(id, userId).all()
  return results?.[0] || null
}

export async function createApiEndpoint(db, data) {
  const { results } = await db.prepare(
    `INSERT INTO api_endpoints (user_id, name, description, method, path, response_type, response_template, headers_config, delay_min, delay_max, status_code)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`
  ).bind(data.user_id, data.name, data.description, data.method, data.path,
         data.response_type, data.response_template, data.headers_config,
         data.delay_min || 0, data.delay_max || 0, data.status_code || 200).all()
  return results?.[0] || null
}

export async function updateApiEndpoint(db, id, userId, data) {
  const { results } = await db.prepare(
    `UPDATE api_endpoints SET name = ?, description = ?, method = ?, path = ?,
     response_type = ?, response_template = ?, headers_config = ?,
     delay_min = ?, delay_max = ?, status_code = ?, is_active = ?,
     updated_at = datetime('now')
     WHERE id = ? AND user_id = ? RETURNING *`
  ).bind(data.name, data.description, data.method, data.path,
         data.response_type, data.response_template, data.headers_config,
         data.delay_min || 0, data.delay_max || 0, data.status_code || 200,
         data.is_active ?? 1, id, userId).all()
  return results?.[0] || null
}

export async function deleteApiEndpoint(db, id, userId) {
  await db.prepare('DELETE FROM api_endpoints WHERE id = ? AND user_id = ?').bind(id, userId).run()
  return true
}

export async function getApiKeys(db, userId) {
  const { results } = await db.prepare(
    'SELECT id, user_id, name, key, permissions, is_active, last_used, created_at, expires_at FROM api_keys WHERE user_id = ? ORDER BY created_at DESC'
  ).bind(userId).all()
  return results || []
}

export async function getApiKeyByValue(db, key) {
  const { results } = await db.prepare(
    'SELECT * FROM api_keys WHERE key = ? AND is_active = 1'
  ).bind(key).all()
  return results?.[0] || null
}

export async function createApiKey(db, { userId, name }) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const arr = new Uint8Array(48)
  crypto.getRandomValues(arr)
  const key = 'api_' + Array.from(arr, v => chars[v % chars.length]).join('')

  const expiresAt = new Date(Date.now() + 365 * 86400000).toISOString()
  const { results } = await db.prepare(
    'INSERT INTO api_keys (user_id, name, key, expires_at) VALUES (?, ?, ?, ?) RETURNING id, user_id, name, key, permissions, is_active, created_at, expires_at'
  ).bind(userId, name, key, expiresAt).all()
  return results?.[0] || null
}

export async function deleteApiKey(db, id, userId) {
  await db.prepare('DELETE FROM api_keys WHERE id = ? AND user_id = ?').bind(id, userId).run()
  return true
}

export async function getPlans(db) {
  const { results } = await db.prepare('SELECT * FROM plans WHERE is_active = 1 ORDER BY price_monthly ASC').all()
  return results || []
}

export async function getTokenUsage(db, userId, days = 30) {
  const { results } = await db.prepare(
    `SELECT DATE(timestamp) as date, SUM(tokens_used) as total_tokens, COUNT(*) as total_requests
     FROM token_usage WHERE user_id = ? AND timestamp >= datetime('now', ?)
     GROUP BY DATE(timestamp) ORDER BY date ASC`
  ).bind(userId, `-${days} days`).all()
  return results || []
}

export async function getApiUsage(db, userId) {
  const { results } = await db.prepare(
    `SELECT ae.id, ae.name, ae.path, ae.method, ae.is_active,
            COUNT(tu.id) as requests, SUM(tu.tokens_used) as tokens,
            MAX(tu.timestamp) as last_request
     FROM api_endpoints ae LEFT JOIN token_usage tu ON tu.api_endpoint_id = ae.id
     WHERE ae.user_id = ?
     GROUP BY ae.id ORDER BY requests DESC LIMIT 10`
  ).bind(userId).all()
  return results || []
}

export async function getStatusDistribution(db, userId, days = 30) {
  const { results } = await db.prepare(
    `SELECT status_code, COUNT(*) as count
     FROM token_usage WHERE user_id = ? AND timestamp >= datetime('now', ?)
     GROUP BY status_code ORDER BY count DESC`
  ).bind(userId, `-${days} days`).all()
  return results || []
}

export async function getHourlyUsage(db, userId, days = 7) {
  const { results } = await db.prepare(
    `SELECT strftime('%H', timestamp) as hour, COUNT(*) as requests, SUM(tokens_used) as tokens
     FROM token_usage WHERE user_id = ? AND timestamp >= datetime('now', ?)
     GROUP BY hour ORDER BY hour ASC`
  ).bind(userId, `-${days} days`).all()
  return results || []
}

export async function getMethodDistribution(db, userId, days = 30) {
  const { results } = await db.prepare(
    `SELECT method, COUNT(*) as count, SUM(tokens_used) as tokens
     FROM token_usage WHERE user_id = ? AND timestamp >= datetime('now', ?)
     GROUP BY method ORDER BY count DESC`
  ).bind(userId, `-${days} days`).all()
  return results || []
}

export async function getSummaryStats(db, userId) {
  const { results } = await db.prepare(
    `SELECT
       COUNT(*) as total_requests,
       SUM(tokens_used) as total_tokens,
       COUNT(DISTINCT api_endpoint_id) as unique_apis,
       SUM(CASE WHEN status_code >= 400 THEN 1 ELSE 0 END) as error_count
     FROM token_usage WHERE user_id = ? AND timestamp >= datetime('now', '-30 days')`
  ).bind(userId).all()
  return results?.[0] || { total_requests: 0, total_tokens: 0, unique_apis: 0, error_count: 0 }
}

export async function recordTokenUsage(db, { userId, apiKeyId, apiEndpointId, tokens, path, method, statusCode, ip }) {
  await db.prepare(
    'INSERT INTO token_usage (user_id, api_key_id, api_endpoint_id, tokens_used, endpoint_path, method, status_code, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(userId, apiKeyId, apiEndpointId, tokens, path, method, statusCode, ip).run()

  await db.prepare(
    'UPDATE subscriptions SET tokens_used = tokens_used + ? WHERE user_id = ? AND status = ?'
  ).bind(tokens, userId, 'active').run()
}

export async function createPayment(db, { userId, subscriptionId, amount, currency, paymentMethod, transactionId, status }) {
  const { results } = await db.prepare(
    'INSERT INTO payments (user_id, subscription_id, amount, currency, payment_method, transaction_id, status) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *'
  ).bind(userId, subscriptionId, amount, currency, paymentMethod, transactionId, status).all()
  return results?.[0] || null
}

export async function upgradeSubscription(db, userId, plan) {
  const { results } = await db.prepare(
    `UPDATE subscriptions SET plan_type = ?, tokens_limit = ?, api_limit = ?, status = 'active', updated_at = datetime('now') WHERE user_id = ? AND status = 'active' RETURNING *`
  ).bind(plan.name, plan.tokens_limit, plan.api_limit, userId).all()
  return results?.[0] || null
}
