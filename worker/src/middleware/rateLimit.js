import { error } from '../utils/response.js'

export async function checkTokenLimit(userId, db) {
  const { results } = await db.prepare(
    'SELECT tokens_limit, tokens_used FROM subscriptions WHERE user_id = ? AND status = ? ORDER BY id DESC LIMIT 1'
  ).bind(userId, 'active').all()

  if (!results || results.length === 0) {
    return { allowed: true }
  }

  const sub = results[0]
  if (sub.tokens_limit > 0 && sub.tokens_used >= sub.tokens_limit) {
    return { allowed: false, error: 'لقد استنفدت حد الطلبات الشهري. يرجى ترقية خطتك.' }
  }

  return { allowed: true, subscription: sub }
}

export async function incrementTokens(userId, tokens, db) {
  await db.prepare(
    'UPDATE subscriptions SET tokens_used = tokens_used + ? WHERE user_id = ? AND status = ?'
  ).bind(tokens, userId, 'active').run()
}
