import { verifyToken } from '../utils/crypto.js'
import { error } from '../utils/response.js'

export async function authenticate(request, env) {
  const authHeader = request.headers.get('Authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  const token = authHeader.slice(7)
  const payload = verifyToken(token, env.JWT_SECRET)
  return payload
}

export async function requireAuth(request, env) {
  const user = await authenticate(request, env)
  if (!user) {
    return { response: error('غير مصرح. يرجى تسجيل الدخول.', 401) }
  }

  const db = env.DB
  const { results } = await db.prepare('SELECT id, email, name, company, role, is_active FROM users WHERE id = ?').bind(user.sub).all()

  if (!results || results.length === 0) {
    return { response: error('المستخدم غير موجود.', 404) }
  }

  if (!results[0].is_active) {
    return { response: error('الحساب معطل.', 403) }
  }

  return { user: results[0] }
}
