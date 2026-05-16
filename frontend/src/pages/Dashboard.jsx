import { useState, useEffect } from 'react'
import { Routes, Route, Link, useLocation, useParams } from 'react-router-dom'
import { getUser } from '../utils/auth'
import { api } from '../utils/api'
import CreateApi from './dashboard/CreateApi'
import MyApis from './dashboard/MyApis'
import ApiKeys from './dashboard/ApiKeys'
import Subscriptions from './dashboard/Subscriptions'
import Analytics from './dashboard/Analytics'
import Payments from './dashboard/Payments'
import Invoices from './dashboard/Invoices'
import Webhooks from './dashboard/Webhooks'
import Company from './dashboard/Company'
import AdminDashboard from './dashboard/AdminDashboard'
import AdminUsers from './dashboard/AdminUsers'
import AdminPayments from './dashboard/AdminPayments'
import AdminSettings from './dashboard/AdminSettings'
import AdminPlans from './dashboard/AdminPlans'
import AdminEndpoints from './dashboard/AdminEndpoints'

const navItems = [
  { path: '', label: 'نظرة عامة', icon: '📊', admin: false },
  { path: 'my-apis', label: 'APIs الخاصة بي', icon: '⚡', admin: false },
  { path: 'create-api', label: 'إنشاء API جديد', icon: '➕', admin: false },
  { path: 'api-keys', label: 'مفاتيح API', icon: '🔑', admin: false },
  { path: 'subscriptions', label: 'الباقات', icon: '💳', admin: false },
  { path: 'payments', label: 'طرق الدفع', icon: '💵', admin: false },
  { path: 'invoices', label: 'الفواتير', icon: '📄', admin: false },
  { path: 'webhooks', label: 'ويب هوك', icon: '🔗', admin: false },
  { path: 'company', label: 'إعدادات الشركة', icon: '🏢', admin: false },
  { path: 'analytics', label: 'التحليلات', icon: '📈', admin: false },
  { type: 'divider' },
  { path: 'admin', label: 'لوحة المشرف', icon: '⚙️', admin: true },
  { path: 'admin/users', label: 'المستخدمين', icon: '👥', admin: true },
  { path: 'admin/payments', label: 'المدفوعات', icon: '💰', admin: true },
  { path: 'admin/plans', label: 'الباقات', icon: '📋', admin: true },
  { path: 'admin/endpoints', label: 'APIs الكل', icon: '🔌', admin: true },
  { path: 'admin/settings', label: 'الإعدادات', icon: '⚙️', admin: true },
]

function StatCard({ icon, label, value, sub, color, progress }) {
  return (
    <div className={`card-hover relative overflow-hidden ${color || ''}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm mb-1">{label}</p>
          <p className="text-2xl sm:text-3xl font-bold">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <span className="text-2xl opacity-60">{icon}</span>
      </div>
      {progress !== undefined && (
        <div className="mt-3">
          <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(progress, 100)}%`, background: progress > 80 ? '#ef4444' : progress > 50 ? '#f59e0b' : '#22c55e' }} />
          </div>
          <p className="text-xs text-gray-400 mt-1">{progress}% مستخدم</p>
        </div>
      )}
    </div>
  )
}

function QuickAction({ icon, label, desc, to, color }) {
  return (
    <Link to={to} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-primary-200 hover:shadow-sm transition-all group">
      <div className={`w-12 h-12 ${color || 'bg-primary-50'} rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <div className="flex-1">
        <p className="font-bold text-sm">{label}</p>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
      <span className="text-gray-300 group-hover:text-primary-500 transition-colors">&larr;</span>
    </Link>
  )
}

function ProgressRing({ percent, size = 100, strokeWidth = 8 }) {
  const r = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * r
  const offset = circumference - (percent / 100) * circumference
  const color = percent > 80 ? '#ef4444' : percent > 50 ? '#f59e0b' : '#22c55e'

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f3f4f6" strokeWidth={strokeWidth} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
    </svg>
  )
}

function Overview() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const user = getUser()

  useEffect(() => {
    Promise.all([
      api.dashboard.stats().catch(() => null),
      api.endpoints.list().catch(() => []),
      api.analytics.get(7).catch(() => ({ recentRequests: [] })),
    ]).then(([stats, endpoints, analytics]) => {
      setData({ stats, endpoints, recentRequests: analytics?.recentRequests || [] })
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
    </div>
  )

  const stats = data?.stats
  const endpoints = data?.endpoints || []
  const recentRequests = data?.recentRequests || []
  const noApis = endpoints.length === 0

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">مرحباً، {user?.name}</h1>
          <p className="page-subtitle">نظرة عامة على حسابك ونشاطك</p>
        </div>
        <Link to="/dashboard/create-api" className="btn-primary text-sm hidden sm:inline-flex items-center gap-2">
          <span>+</span> إنشاء API جديد
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon="📨" label="إجمالي الطلبات" value={(stats?.totalRequests || 0).toLocaleString()}
          sub="آخر 30 يوماً" />
        <StatCard icon="⚡" label="APIs النشطة" value={`${stats?.activeApis || 0}/${stats?.totalApis || 0}`}
          sub={stats?.totalApis > 0 ? `${Math.round((stats.activeApis / stats.totalApis) * 100)}% نشاط` : 'لا توجد APIs'} />
        <StatCard icon="❌" label="الأخطاء" value={stats?.errorCount || 0}
          sub={stats?.totalRequests > 0 ? `معدل الخطأ ${stats.error_rate || '0'}%` : 'لا توجد أخطاء'}
          color={stats?.errorCount > 0 ? '' : ''} />
        <StatCard icon="💳" label="الباقة" value={stats?.planType === 'free' ? 'مجاني' : stats?.planType || 'مجاني'}
          sub={stats?.subscriptionStatus === 'active' ? 'نشط' : 'غير نشط'} />
      </div>

      {/* Token Usage Ring + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="card flex flex-col items-center justify-center text-center lg:col-span-1">
          <h3 className="font-bold text-sm text-gray-500 mb-3">استخدام التونز</h3>
          <div className="relative">
            <ProgressRing percent={parseFloat(stats?.usagePercent || 0)} size={140} strokeWidth={10} />
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <p className="text-2xl font-bold">{stats?.tokensUsed?.toLocaleString() || 0}</p>
              <p className="text-xs text-gray-500">من أصل {stats?.tokensLimit?.toLocaleString() || 1000}</p>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-3">
            المتبقي: <span className="font-bold text-accent-600">{stats?.tokensRemaining?.toLocaleString() || 0}</span>
          </p>
        </div>

        <div className="lg:col-span-2 card">
          <h3 className="font-bold mb-4">إجراءات سريعة</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <QuickAction to="/dashboard/create-api" icon="➕" label="إنشاء API" desc="صمم API مخصص جديد" color="bg-primary-50" />
            <QuickAction to="/dashboard/api-keys" icon="🔑" label="مفاتيح API" desc="إنشاء مفتاح وصول جديد" color="bg-yellow-50" />
            <QuickAction to="/dashboard/subscriptions" icon="💳" label="ترقية الباقة" desc="احصل على تونز أكثر" color="bg-accent-50" />
            <QuickAction to="/dashboard/analytics" icon="📊" label="التحليلات" desc="عرض الإحصائيات التفصيلية" color="bg-purple-50" />
          </div>
        </div>
      </div>

      {/* No APIs CTA */}
      {noApis ? (
        <div className="card text-center py-12 border-2 border-dashed border-gray-200">
          <p className="text-5xl mb-4">⚡</p>
          <h2 className="text-2xl font-bold mb-2">ليس لديك APIs بعد</h2>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">أنشئ أول API الآن خلال دقائق وابدأ في استخدامه في مشاريعك</p>
          <Link to="/dashboard/create-api" className="btn-primary text-lg px-10 py-4 inline-block">
            أنشئ أول API
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent APIs */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold">آخر APIs</h3>
              <Link to="/dashboard/my-apis" className="text-sm text-primary-600 hover:underline">عرض الكل</Link>
            </div>
            {endpoints.slice(0, 5).map(ep => (
              <div key={ep.id} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <span className={`badge text-xs ${ep.method === 'GET' ? 'badge-success' : ep.method === 'POST' ? 'badge-info' : ep.method === 'DELETE' ? 'badge-danger' : 'badge-warning'}`}>{ep.method}</span>
                  <div>
                    <p className="text-sm font-medium">{ep.name}</p>
                    <p className="text-xs text-gray-400 font-mono">{ep.path}</p>
                  </div>
                </div>
                <span className={`w-2 h-2 rounded-full ${ep.is_active ? 'bg-accent-500' : 'bg-gray-300'}`} />
              </div>
            ))}
          </div>

          {/* Recent Requests */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold">آخر الطلبات</h3>
              <Link to="/dashboard/analytics" className="text-sm text-primary-600 hover:underline">عرض الكل</Link>
            </div>
            {recentRequests.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <p className="text-2xl mb-2">📭</p>
                <p className="text-sm">لا توجد طلبات بعد</p>
              </div>
            ) : (
              recentRequests.slice(0, 6).map((r, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`badge text-xs shrink-0 ${r.method === 'GET' ? 'badge-success' : r.method === 'POST' ? 'badge-info' : 'badge-warning'}`}>{r.method}</span>
                    <p className="text-xs text-gray-500 truncate font-mono">{r.endpoint_path}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`badge text-xs ${r.status_code < 300 ? 'badge-success' : r.status_code < 400 ? 'badge-warning' : 'badge-danger'}`}>{r.status_code}</span>
                    <span className="text-xs text-gray-400">{new Date(r.timestamp + 'Z').toLocaleDateString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function Dashboard() {
  const location = useLocation()
  const currentPath = location.pathname.replace(/^\/dashboard\//, '')
  const user = getUser()
  const role = user?.role

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:w-56 shrink-0">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
            {navItems.map((item, i) => {
              if (item.type === 'divider') return <div key={i} className="h-px bg-gray-200 my-2 hidden lg:block" />
              if (item.admin && role !== 'admin' && role !== 'superadmin') return null
              return (
                <Link
                  key={item.path || i}
                  to={`/dashboard/${item.path}`}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    (item.path === '' && currentPath === '') || (item.path !== '' && currentPath.startsWith(item.path))
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
        <div className="flex-1 min-w-0">
          <Routes>
            <Route index element={<Overview />} />
            <Route path="my-apis" element={<MyApis />} />
            <Route path="create-api" element={<CreateApi />} />
            <Route path="api-keys" element={<ApiKeys />} />
            <Route path="subscriptions" element={<Subscriptions />} />
            <Route path="payments" element={<Payments />} />
            <Route path="invoices" element={<Invoices />} />
            <Route path="webhooks" element={<Webhooks />} />
            <Route path="company" element={<Company />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="admin/users" element={<AdminUsers />} />
            <Route path="admin/users/:id" element={<AdminUsers />} />
            <Route path="admin/payments" element={<AdminPayments />} />
            <Route path="admin/plans" element={<AdminPlans />} />
            <Route path="admin/endpoints" element={<AdminEndpoints />} />
            <Route path="admin/settings" element={<AdminSettings />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}
