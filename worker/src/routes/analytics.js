import { success, error } from '../utils/response.js'
import { getTokenUsage, getApiUsage, getStatusDistribution, getHourlyUsage, getMethodDistribution, getSummaryStats } from '../db/queries.js'

export async function getAnalytics(request, env, user) {
  try {
    const url = new URL(request.url)
    const days = parseInt(url.searchParams.get('days')) || 30
    const daysClamped = Math.min(Math.max(days, 1), 90)

    const [tokenUsage, apiUsage, statusDist, hourlyUsage, methodDist, summary, recentRequests] = await Promise.all([
      getTokenUsage(env.DB, user.id, daysClamped),
      getApiUsage(env.DB, user.id),
      getStatusDistribution(env.DB, user.id, daysClamped),
      getHourlyUsage(env.DB, user.id, Math.min(daysClamped, 7)),
      getMethodDistribution(env.DB, user.id, daysClamped),
      getSummaryStats(env.DB, user.id),
      env.DB.prepare(
        `SELECT tu.tokens_used, tu.endpoint_path, tu.method, tu.status_code, tu.timestamp
         FROM token_usage tu WHERE tu.user_id = ?
         ORDER BY tu.timestamp DESC LIMIT 50`
      ).bind(user.id).all().then(r => r.results || [])
    ])

    const errorRate = summary.total_requests > 0
      ? ((summary.error_count / summary.total_requests) * 100).toFixed(2)
      : '0.00'

    return success({
      tokenUsage: tokenUsage || [],
      apiUsage: apiUsage || [],
      statusDistribution: statusDist || [],
      hourlyUsage: hourlyUsage || [],
      methodDistribution: methodDist || [],
      summary: { ...summary, error_rate: errorRate },
      recentRequests: recentRequests || [],
      period: daysClamped
    })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}

export async function getDashboardStats(request, env, user) {
  try {
    const [summary, endpoints, subscription] = await Promise.all([
      getSummaryStats(env.DB, user.id),
      env.DB.prepare('SELECT COUNT(*) as total, SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active FROM api_endpoints WHERE user_id = ?').bind(user.id).all().then(r => r.results?.[0] || { total: 0, active: 0 }),
      env.DB.prepare('SELECT tokens_limit, tokens_used, plan_type, status FROM subscriptions WHERE user_id = ? AND status = ? ORDER BY id DESC LIMIT 1').bind(user.id, 'active').all().then(r => r.results?.[0] || { tokens_limit: 1000, tokens_used: 0, plan_type: 'free', status: 'active' }),
    ])

    const tokensRemaining = Math.max(0, (subscription.tokens_limit || 0) - (subscription.tokens_used || 0))
    const usagePercent = subscription.tokens_limit > 0
      ? ((subscription.tokens_used / subscription.tokens_limit) * 100).toFixed(1)
      : '0'
    const errorRate = summary.total_requests > 0
      ? ((summary.error_count / summary.total_requests) * 100).toFixed(2)
      : '0.00'

    return success({
      totalRequests: summary.total_requests || 0,
      totalTokens: summary.total_tokens || 0,
      errorCount: summary.error_count || 0,
      error_rate: errorRate,
      totalApis: endpoints.total || 0,
      activeApis: endpoints.active || 0,
      tokensUsed: subscription.tokens_used || 0,
      tokensLimit: subscription.tokens_limit || 1000,
      tokensRemaining,
      usagePercent,
      planType: subscription.plan_type || 'free',
      subscriptionStatus: subscription.status || 'active',
    })
  } catch (e) {
    return error('حدث خطأ: ' + e.message, 500)
  }
}
