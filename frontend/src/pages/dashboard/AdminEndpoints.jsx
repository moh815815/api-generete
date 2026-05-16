import { useState, useEffect } from 'react'
import { api } from '../../utils/api'

export default function AdminEndpoints() {
  const [endpoints, setEndpoints] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { api.admin.endpoints({ limit: 50 }).then(r => setEndpoints(r.endpoints)).catch(() => {}).finally(() => setLoading(false)) }, [])

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div></div>

  return (
    <div>
      <h1 className="page-title">جميع APIs</h1>
      <p className="page-subtitle">عرض جميع APIs المنشأة على المنصة</p>

      <div className="card">
        <p className="text-sm text-gray-500 mb-4">إجمالي: {endpoints.length} API</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-right py-3 px-2 font-medium text-gray-500">#</th>
                <th className="text-right py-3 px-2 font-medium text-gray-500">المستخدم</th>
                <th className="text-right py-3 px-2 font-medium text-gray-500">الاسم</th>
                <th className="text-right py-3 px-2 font-medium text-gray-500">المسار</th>
                <th className="text-right py-3 px-2 font-medium text-gray-500">الطريقة</th>
                <th className="text-right py-3 px-2 font-medium text-gray-500">الحالة</th>
                <th className="text-right py-3 px-2 font-medium text-gray-500">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.map(ep => (
                <tr key={ep.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-2 text-xs text-gray-400">{ep.id}</td>
                  <td className="py-3 px-2">
                    <p className="font-medium text-xs">{ep.user_name}</p>
                    <p className="text-xs text-gray-400">{ep.user_email}</p>
                  </td>
                  <td className="py-3 px-2 font-medium">{ep.name}</td>
                  <td className="py-3 px-2 font-mono text-xs max-w-[200px] truncate" title={ep.path}>{ep.path}</td>
                  <td className="py-3 px-2">
                    <span className={`badge text-xs ${ep.method === 'GET' ? 'badge-success' : ep.method === 'POST' ? 'badge-info' : ep.method === 'DELETE' ? 'badge-danger' : 'badge-warning'}`}>{ep.method}</span>
                  </td>
                  <td className="py-3 px-2">
                    <span className={`badge text-xs ${ep.is_active ? 'badge-success' : 'badge-danger'}`}>{ep.is_active ? 'نشط' : 'معطل'}</span>
                  </td>
                  <td className="py-3 px-2 text-xs text-gray-400">{new Date(ep.created_at + 'Z').toLocaleDateString('ar-SA')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {endpoints.length === 0 && <p className="text-center py-8 text-gray-400">لا توجد APIs</p>}
        </div>
      </div>
    </div>
  )
}
