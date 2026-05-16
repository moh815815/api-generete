import { error } from '../utils/response.js'

export async function requireAdmin(request, env, user) {
  if (user.role !== 'admin' && user.role !== 'superadmin') {
    return { response: error('غير مصرح. هذه الميزة للمشرفين فقط.', 403) }
  }
  return { user }
}

export async function requireSuperAdmin(request, env, user) {
  if (user.role !== 'superadmin') {
    return { response: error('غير مصرح. هذه الميزة للمشرف العام فقط.', 403) }
  }
  return { user }
}
