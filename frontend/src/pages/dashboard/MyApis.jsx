import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { api } from '../../utils/api'

export default function MyApis() {
  const [endpoints, setEndpoints] = useState([])
  const [loading, setLoading] = useState(true)

  const loadApis = () => {
    setLoading(true)
    api.endpoints.list().then(setEndpoints).catch(() => toast.error('فشل في تحميل APIs')).finally(() => setLoading(false))
  }

  useEffect(loadApis, [])

  const handleDelete = async (id, name) => {
    if (!confirm(`هل أنت متأكد من حذف "${name}"؟`)) return
    try {
      await api.endpoints.delete(id)
      toast.success('تم حذف API')
      loadApis()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleToggle = async (endpoint) => {
    try {
      await api.endpoints.update(endpoint.id, { ...endpoint, is_active: endpoint.is_active ? 0 : 1 })
      loadApis()
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (loading) return <div className="text-center py-12 text-gray-500">جاري التحميل...</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">APIs الخاصة بي</h1>
          <p className="page-subtitle">جميع واجهات API التي قمت بإنشائها</p>
        </div>
        <Link to="/dashboard/create-api" className="btn-primary text-sm">+ إنشاء API</Link>
      </div>

      {endpoints.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-4">⚡</p>
          <h2 className="text-xl font-bold mb-2">لا توجد APIs بعد</h2>
          <p className="text-gray-600 mb-6">ابدأ بإنشاء أول API الآن</p>
          <Link to="/dashboard/create-api" className="btn-primary inline-block">إنشاء API</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {endpoints.map(ep => (
            <div key={ep.id} className="card-hover">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`badge text-xs font-mono ${ep.method === 'GET' ? 'badge-success' : ep.method === 'POST' ? 'badge-info' : ep.method === 'DELETE' ? 'badge-danger' : 'badge-warning'}`}>{ep.method}</span>
                    <h3 className="font-bold">{ep.name}</h3>
                    <span className={`badge text-xs ${ep.is_active ? 'badge-success' : 'badge-danger'}`}>{ep.is_active ? 'نشط' : 'معطل'}</span>
                  </div>
                  <p className="text-xs font-mono text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg inline-block mb-2">{ep.path}</p>
                  {ep.description && <p className="text-sm text-gray-600 mt-1">{ep.description}</p>}
                </div>
                <div className="flex items-center gap-2 mr-4">
                  <button onClick={() => handleToggle(ep)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${ep.is_active ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' : 'bg-accent-100 text-accent-700 hover:bg-accent-200'}`}>
                    {ep.is_active ? 'تعطيل' : 'تفعيل'}
                  </button>
                  <button onClick={() => handleDelete(ep.id, ep.name)} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors">
                    حذف
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
