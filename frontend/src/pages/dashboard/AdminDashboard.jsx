import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../utils/api'

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { api.admin.dashboard().then(setData).catch(() => {}).finally(() => setLoading(false)) }, [])

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div></div>

  const stats = [
    { icon: '👥', label: 'المستخدمين', value: data?.users?.total || 0, sub: `${data?.users?.active || 0} نشط`, to: '/dashboard/admin/users' },
    { icon: '🔌', label: 'APIs', value: data?.apis?.total || 0, sub: `${data?.apis?.active || 0} نشط`, to: '/dashboard/admin/endpoints' },
    { icon: '💰', label: 'المدفوعات', value: data?.payments?.total || 0, sub: `${data?.payments?.completed || 0} مكتمل`, to: '/dashboard/admin/payments' },
    { icon: '💵', label: 'الإيرادات', value: `$${(data?.payments?.revenue || 0).toFixed(2)}`, sub: 'إجمالي', to: '/dashboard/admin/payments' },
  ]

  return (
    <div>
      <h1 className="page-title">لوحة المشرف</h1>
      <p className="page-subtitle">إدارة المنصة والمستخدمين والمدفوعات</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s, i) => (
          <Link key={i} to={s.to} className="card-hover">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-500 text-sm">{s.label}</p>
                <p className="text-2xl font-bold mt-1">{s.value}</p>
                <p className="text-xs text-gray-400">{s.sub}</p>
              </div>
              <span className="text-2xl">{s.icon}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">آخر المستخدمين</h2>
            <Link to="/dashboard/admin/users" className="text-sm text-primary-600 hover:underline">عرض الكل</Link>
          </div>
          <div className="space-y-3">
            {data?.recentUsers?.slice(0, 5).map(u => (
              <div key={u.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium">{u.name}</p>
                  <p className="text-xs text-gray-400">{u.email}</p>
                </div>
                <span className={`badge text-xs ${u.is_active ? 'badge-success' : 'badge-danger'}`}>{u.is_active ? 'نشط' : 'موقوف'}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">آخر المدفوعات</h2>
            <Link to="/dashboard/admin/payments" className="text-sm text-primary-600 hover:underline">عرض الكل</Link>
          </div>
          <div className="space-y-3">
            {data?.recentPayments?.slice(0, 5).map(p => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium">{p.user_name}</p>
                  <p className="text-xs text-gray-400">${p.amount} - {p.payment_method}</p>
                </div>
                <span className={`badge text-xs ${p.status === 'completed' ? 'badge-success' : p.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                  {p.status === 'completed' ? 'مكتمل' : p.status === 'pending' ? 'معلق' : 'فشل'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Subscription Distribution */}
      {data?.subscriptions?.length > 0 && (
        <div className="card mt-6">
          <h2 className="section-title">توزيع الباقات</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {data.subscriptions.map((s, i) => (
              <div key={i} className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-primary-600">{s.count}</p>
                <p className="text-sm text-gray-600">{s.plan_type === 'free' ? 'مجاني' : s.plan_type}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
