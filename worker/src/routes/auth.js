import { hashPassword, verifyPassword, generateToken } from '../utils/crypto.js'
import { success, error } from '../utils/response.js'
import { getUserByEmail, createUser, createFreeSubscription } from '../db/queries.js'

export async function register(request, env) {
  try {
    const body = await request.json()
    const { email, password, name, company } = body

    if (!email || !password || !name) {
      return error('البريد الإلكتروني، كلمة المرور، والاسم مطلوبون.')
    }
    if (password.length < 6) {
      return error('كلمة المرور يجب أن تكون 6 أحرف على الأقل.')
    }

    const existing = await getUserByEmail(env.DB, email)
    if (existing) {
      return error('البريد الإلكتروني مسجل مسبقاً.')
    }

    const passwordHash = await hashPassword(password)
    const user = await createUser(env.DB, { email, passwordHash, name, company })

    await createFreeSubscription(env.DB, user.id)

    const token = generateToken(user.id, env.JWT_SECRET)

    return success({ user: { id: user.id, email: user.email, name: user.name, company: user.company, role: user.role }, token }, 201)
  } catch (e) {
    return error('حدث خطأ في التسجيل: ' + e.message, 500)
  }
}

export async function login(request, env) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return error('البريد الإلكتروني وكلمة المرور مطلوبان.')
    }

    const user = await getUserByEmail(env.DB, email)
    if (!user) {
      return error('البريد الإلكتروني أو كلمة المرور غير صحيحة.')
    }

    const valid = await verifyPassword(password, user.password_hash)
    if (!valid) {
      return error('البريد الإلكتروني أو كلمة المرور غير صحيحة.')
    }

    if (!user.is_active) {
      return error('الحساب معطل. تواصل مع الدعم.')
    }

    const token = generateToken(user.id, env.JWT_SECRET)

    return success({ user: { id: user.id, email: user.email, name: user.name, company: user.company, role: user.role }, token })
  } catch (e) {
    return error('حدث خطأ في تسجيل الدخول: ' + e.message, 500)
  }
}
