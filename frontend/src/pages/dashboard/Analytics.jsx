import { useState, useEffect, useCallback } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend, LineChart, Line } from 'recharts'
import { api } from '../../utils/api'

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']
const STATUS_COLORS = { 200: '#22c55e', 201: '#16a34a', 400: '#f59e0b', 401: '#ef4444', 403: '#dc2626', 404: '#f97316', 429: '#8b5cf6', 500: '#ef4444' }

function SummaryCard({ icon, label, value, sub, color }) {
  return (
    <div className={`card-hover ${color || ''}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-xs mb-1">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <span className="text-xl opacity-60">{icon}</span>
      </div>
    </div>
  )
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white p-3 rounded-xl shadow-lg border border-gray-100 text-sm">
      <p className="font-bold mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="text-xs">
          {p.name}: <span className="font-bold">{p.value?.toLocaleString()}</span>
        </p>
      ))}
    </div>
  )
}

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [days, setDays] = useState(30)

  const loadData = useCallback(async (d) => {
    setLoading(true)
    try {
      const result = await api.analytics.get(d)
      setData(result)
    } catch {
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData(days) }, [days, loadData])

  const exportCSV = () => {
    if (!data?.recentRequests?.length) return
    const headers = 'endpoint,method,status,tokens,timestamp\n'
    const rows = data.recentRequests.map(r =>
      `"${r.endpoint_path}","${r.method}",${r.status_code},${r.tokens_used},"${r.timestamp}"`
    ).join('\n')
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `analytics-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
    </div>
  )

  const chartData = data?.tokenUsage?.map(d => ({
    date: d.date ? new Date(d.date + 'T00:00:00Z').toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' }) : '',
    requests: d.total_requests || 0,
    tokens: d.total_tokens || 0,
  })) || []

  const statusData = data?.statusDistribution?.map(d => ({
    name: `كود ${d.status_code}`,
    value: d.count,
    color: STATUS_COLORS[d.status_code] || '#6b7280',
  })) || []

  const methodData = data?.methodDistribution?.map(d => ({
    name: d.method,
    value: d.count || d.tokens || 0,
  })) || []

  const hourlyData = data?.hourlyUsage?.map(d => ({
    hour: `${d.hour}:00`,
    requests: d.requests || 0,
    tokens: d.tokens || 0,
  })) || []

  const summary = data?.summary
  const hasData = chartData.length > 0 || statusData.length > 0

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="page-title">التحليلات</h1>
          <p className="page-subtitle">إحصائيات مفصلة لاستخدام APIs الخاصة بك</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={days} onChange={e => setDays(parseInt(e.target.value))}
            className="input-field text-sm py-2 px-3 w-auto">
            <option value="7">آخر 7 أيام</option>
            <option value="14">آخر 14 يوماً</option>
            <option value="30">آخر 30 يوماً</option>
            <option value="60">آخر 60 يوماً</option>
            <option value="90">آخر 90 يوماً</option>
          </select>
          <button onClick={exportCSV} className="btn-secondary text-sm py-2 px-3 flex items-center gap-1">
            <span>📥</span> تصدير CSV
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        <SummaryCard icon="📨" label="إجمالي الطلبات" value={(summary?.total_requests || 0).toLocaleString()} sub="خلال الفترة" />
        <SummaryCard icon="🪙" label="التونز المستخدم" value={(summary?.total_tokens || 0).toLocaleString()} />
        <SummaryCard icon="🔗" label="APIs مستخدمة" value={summary?.unique_apis || 0} />
        <SummaryCard icon="❌" label="الأخطاء" value={summary?.error_count || 0}
          color={summary?.error_count > 0 ? '' : ''} />
        <SummaryCard icon="📉" label="معدل الخطأ" value={`${summary?.error_rate || '0'}%`}
          color={parseFloat(summary?.error_rate || '0') > 5 ? 'bg-red-50' : 'bg-accent-50'} />
      </div>

      {!hasData ? (
        <div className="card text-center py-20">
          <p className="text-5xl mb-4">📊</p>
          <h2 className="text-2xl font-bold mb-3">لا توجد بيانات كافية بعد</h2>
          <p className="text-gray-500 max-w-md mx-auto">ستظهر التحليلات والإحصائيات هنا بعد استخدام APIs الخاصة بك. كلما زاد الاستخدام، زادت دقة التحليلات.</p>
        </div>
      ) : (
        <>
          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="card">
              <h3 className="font-bold mb-4">الطلبات اليومية</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="requests" fill="#3b82f6" radius={[4, 4, 0, 0]} name="الطلبات" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h3 className="font-bold mb-4">استخدام التونز</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="tokens" fill="#22c55e" radius={[4, 4, 0, 0]} name="التونز" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="card">
              <h3 className="font-bold mb-4">حسب أكواد الحالة</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={90}
                    paddingAngle={3} dataKey="value">
                    {statusData.map((entry, i) => (
                      <Cell key={i} fill={entry.color || COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h3 className="font-bold mb-4">حسب نوع الطلب</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={methodData} cx="50%" cy="50%" innerRadius={50} outerRadius={90}
                    paddingAngle={3} dataKey="value">
                    {methodData.map((entry, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h3 className="font-bold mb-4">الساعة الأكثر استخداماً</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={hourlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="hour" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="requests" fill="#8b5cf6" radius={[3, 3, 0, 0]} name="الطلبات" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* API Usage Table */}
          {data?.apiUsage?.length > 0 && (
            <div className="card mb-6">
              <h3 className="font-bold mb-4">أكثر APIs استخداماً</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-right py-3 px-2 font-medium text-gray-500">#</th>
                      <th className="text-right py-3 px-2 font-medium text-gray-500">الاسم</th>
                      <th className="text-right py-3 px-2 font-medium text-gray-500">المسار</th>
                      <th className="text-right py-3 px-2 font-medium text-gray-500">الطلبات</th>
                      <th className="text-right py-3 px-2 font-medium text-gray-500">التونز</th>
                      <th className="text-right py-3 px-2 font-medium text-gray-500">آخر طلب</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.apiUsage.map((a, i) => (
                      <tr key={a.id || i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-2 text-gray-400 text-xs">{i + 1}</td>
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{a.name}</span>
                            <span className={`w-1.5 h-1.5 rounded-full ${a.is_active ? 'bg-accent-500' : 'bg-gray-300'}`} />
                          </div>
                        </td>
                        <td className="py-3 px-2 font-mono text-xs text-gray-500 max-w-[200px] truncate">{a.path}</td>
                        <td className="py-3 px-2">
                          <span className="font-bold">{a.requests || 0}</span>
                        </td>
                        <td className="py-3 px-2">{a.tokens || 0}</td>
                        <td className="py-3 px-2 text-xs text-gray-400">
                          {a.last_request ? new Date(a.last_request + 'Z').toLocaleDateString('ar-SA', { hour: '2-digit', minute: '2-digit' }) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Recent Requests */}
          {data?.recentRequests?.length > 0 && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">جميع الطلبات</h3>
                <span className="text-xs text-gray-400">{data.recentRequests.length} طلب</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-right py-3 px-2 font-medium text-gray-500">المسار</th>
                      <th className="text-right py-3 px-2 font-medium text-gray-500">الطريقة</th>
                      <th className="text-right py-3 px-2 font-medium text-gray-500">الحالة</th>
                      <th className="text-right py-3 px-2 font-medium text-gray-500">التونز</th>
                      <th className="text-right py-3 px-2 font-medium text-gray-500">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentRequests.map((r, i) => (
                      <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-2 font-mono text-xs max-w-[250px] truncate" title={r.endpoint_path}>{r.endpoint_path}</td>
                        <td className="py-3 px-2">
                          <span className={`badge text-xs ${r.method === 'GET' ? 'badge-success' : r.method === 'POST' ? 'badge-info' : r.method === 'PUT' ? 'badge-warning' : r.method === 'DELETE' ? 'badge-danger' : 'badge-info'}`}>{r.method}</span>
                        </td>
                        <td className="py-3 px-2">
                          <span className={`badge text-xs ${r.status_code < 300 ? 'badge-success' : r.status_code < 400 ? 'badge-warning' : 'badge-danger'}`}>{r.status_code}</span>
                        </td>
                        <td className="py-3 px-2">{r.tokens_used}</td>
                        <td className="py-3 px-2 text-gray-400 text-xs whitespace-nowrap">
                          {new Date(r.timestamp + 'Z').toLocaleDateString('ar-SA', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
