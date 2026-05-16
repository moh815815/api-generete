import { useState, useEffect } from 'react'
import { api } from '../../utils/api'

export default function AdminPayments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    setLoading(true)
    api.admin.payments({ status: statusFilter, limit: 50 }).then(r => setPayments(r.payments)).catch(() => {}).finally(() => setLoading(false))
  }, [statusFilter])

  return (
    <div>
      <h1 className="page-title">إدارة المدفوعات</h1>
      <p className="page-subtitle">جميع معاملات الدفع على المنصة</p>

      <div className="flex gap-3 mb-6">
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input-field w-auto">
          <option value="">جميع الحالات</option>
          <option value="completed">مكتمل</option>
          <option value="pending">معلق</option>
          <option value="failed">فشل</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div></div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-right py-3 px-2 font-medium text-gray-500">#</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">المستخدم</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">المبلغ</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">طريقة الدفع</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">رقم العملية</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">الحالة</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-2 text-xs text-gray-400">{p.id}</td>
                    <td className="py-3 px-2">
                      <p className="font-medium">{p.user_name}</p>
                      <p className="text-xs text-gray-400">{p.user_email}</p>
                    </td>
                    <td className="py-3 px-2 font-bold">${p.amount}</td>
                    <td className="py-3 px-2 text-xs">{p.payment_method}</td>
                    <td className="py-3 px-2 text-xs font-mono">{p.transaction_id || '-'}</td>
                    <td className="py-3 px-2">
                      <span className={`badge text-xs ${p.status === 'completed' ? 'badge-success' : p.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                        {p.status === 'completed' ? 'مكتمل' : p.status === 'pending' ? 'معلق' : 'فشل'}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-xs text-gray-400">{new Date(p.created_at + 'Z').toLocaleDateString('ar-SA')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {payments.length === 0 && <p className="text-center py-8 text-gray-400">لا توجد مدفوعات</p>}
          </div>
        </div>
      )}
    </div>
  )
}
