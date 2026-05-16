import { useState, useEffect } from 'react'
import { api } from '../../utils/api'

export default function Invoices() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.invoices.list().then(setInvoices).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center py-12 text-gray-500">جاري التحميل...</div>

  return (
    <div>
      <h1 className="page-title">الفواتير</h1>
      <p className="page-subtitle">جميع فواتير الاشتراكات والمدفوعات</p>

      {invoices.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-4">📄</p>
          <h2 className="text-xl font-bold mb-2">لا توجد فواتير بعد</h2>
          <p className="text-gray-600">ستظهر الفواتير هنا بعد إتمام أول عملية دفع</p>
        </div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-right py-3 px-2 font-medium text-gray-500">رقم الفاتورة</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">المبلغ</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">الضريبة</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">الإجمالي</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">الحالة</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">تاريخ الاستحقاق</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">طريقة الدفع</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map(inv => (
                  <tr key={inv.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-2 font-mono text-xs font-bold">{inv.invoice_number}</td>
                    <td className="py-3 px-2">${inv.amount}</td>
                    <td className="py-3 px-2">${inv.tax_amount}</td>
                    <td className="py-3 px-2 font-bold">${inv.total_amount}</td>
                    <td className="py-3 px-2">
                      <span className={`badge text-xs ${inv.status === 'paid' ? 'badge-success' : inv.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                        {inv.status === 'paid' ? 'مدفوع' : inv.status === 'pending' ? 'معلق' : 'ملغي'}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-xs">{inv.due_date ? new Date(inv.due_date + 'Z').toLocaleDateString('ar-SA') : '-'}</td>
                    <td className="py-3 px-2 text-xs">{inv.payment_method || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
