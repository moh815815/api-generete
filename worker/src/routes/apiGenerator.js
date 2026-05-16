import { success, error } from '../utils/response.js'
import { getApiEndpoints, getApiEndpoint, createApiEndpoint, updateApiEndpoint, deleteApiEndpoint } from '../db/queries.js'

export async function listApis(request, env, user) {
  try {
    const apis = await getApiEndpoints(env.DB, user.id)
    return success(apis)
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function createApi(request, env, user) {
  try {
    const body = await request.json()
    const { name, description, method, path, response_type, response_template, headers_config, delay_min, delay_max, status_code } = body

    if (!name || !path) {
      return error('الاسم والمسار مطلوبان.')
    }

    const fullPath = `/api/v1/${user.id}/${path.replace(/^\//, '')}`
    const api = await createApiEndpoint(env.DB, {
      user_id: user.id,
      name,
      description: description || '',
      method: (method || 'GET').toUpperCase(),
      path: fullPath,
      response_type: response_type || 'json',
      response_template: response_template || '{"message": "مرحباً بك في API.Arab"}',
      headers_config: headers_config || '{}',
      delay_min: delay_min || 0,
      delay_max: delay_max || 0,
      status_code: status_code || 200
    })

    return success(api, 201)
  } catch (e) {
    return error('حدث خطأ في إنشاء API: ' + e.message, 500)
  }
}

export async function updateApi(request, env, user, id) {
  try {
    const existing = await getApiEndpoint(env.DB, id, user.id)
    if (!existing) {
      return error('API غير موجود.', 404)
    }

    const body = await request.json()
    const api = await updateApiEndpoint(env.DB, id, user.id, body)
    return success(api)
  } catch (e) {
    return error('حدث خطأ في تحديث API: ' + e.message, 500)
  }
}

export async function removeApi(request, env, user, id) {
  try {
    const existing = await getApiEndpoint(env.DB, id, user.id)
    if (!existing) {
      return error('API غير موجود.', 404)
    }
    await deleteApiEndpoint(env.DB, id, user.id)
    return success({ message: 'تم حذف API بنجاح' })
  } catch (e) {
    return error('حدث خطأ في حذف API: ' + e.message, 500)
  }
}

export async function testApi(request, env, user, id) {
  try {
    const api = await getApiEndpoint(env.DB, id, user.id)
    if (!api) {
      return error('API غير موجود.', 404)
    }

    if (api.delay_max > 0) {
      const delay = api.delay_min + Math.floor(Math.random() * (api.delay_max - api.delay_min + 1))
      await new Promise(resolve => setTimeout(resolve, delay))
    }

    let responseData
    try {
      responseData = JSON.parse(api.response_template)
    } catch {
      responseData = { message: api.response_template }
    }

    const headers = { 'Content-Type': 'application/json', 'X-API-Arab': 'true', 'Access-Control-Allow-Origin': '*' }
    if (api.headers_config && api.headers_config !== '{}') {
      try {
        const configHeaders = JSON.parse(api.headers_config)
        Object.assign(headers, configHeaders)
      } catch {}
    }

    return new Response(JSON.stringify(responseData), {
      status: api.status_code || 200,
      headers
    })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}
