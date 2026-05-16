import { success, error } from '../utils/response.js'
import { getApiKeys, createApiKey, deleteApiKey } from '../db/queries.js'

export async function listApiKeys(request, env, user) {
  try {
    const keys = await getApiKeys(env.DB, user.id)
    return success(keys)
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function generateApiKey(request, env, user) {
  try {
    const body = await request.json()
    const { name } = body

    if (!name) {
      return error('اسم المفتاح مطلوب.')
    }

    const key = await createApiKey(env.DB, { userId: user.id, name })
    return success(key, 201)
  } catch (e) {
    return error('حدث خطأ في إنشاء المفتاح: ' + e.message, 500)
  }
}

export async function removeApiKey(request, env, user, id) {
  try {
    await deleteApiKey(env.DB, id, user.id)
    return success({ message: 'تم حذف المفتاح بنجاح' })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}
