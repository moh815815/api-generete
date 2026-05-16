import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { api } from '../../utils/api'
import { getUser } from '../../utils/auth'

const COUNTRY_NAMES = { EG: 'مصر', SA: 'السعودية', AE: 'الإمارات', KW: 'الكويت', QA: 'قطر', BH: 'البحرين', OM: 'عُمان', JO: 'الأردن', INTL: 'عالمي' }

export default function Payments() {
  const [gateways, setGateways] = useState([])
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [selectedGateway, setSelectedGateway] = useState(null)
  const [processing, setProcessing] = useState(false)
  const [paymentResult, setPaymentResult] = useState(null)
  const [history, setHistory] = useState([])
  const user = getUser()

  useEffect(() => {
    Promise.all([
      api.gateways.list().catch(() => []),
      api.plans.list().catch(() => []),
      api.payments.history().catch(() => []),
    ]).then(([g, p, h]) => {
      setGateways(g)
      setPlans(p.filter(pl => pl.price_monthly > 0))
      setHistory(h)
    }).finally(() => setLoading(false))
  }, [])

  const handlePayment = async () => {
    if (!selectedPlan || !selectedGateway) {
      toast.error('يرجى اختيار الباقة وطريقة الدفع')
      return
    }
    setProcessing(true)
    setPaymentResult(null)
    try {
      const result = await api.payments.create({
        planId: selectedPlan.id,
        interval: 'monthly',
        paymentMethod: selectedGateway,
      })
      setPaymentResult(result)
      toast.success('تم إنشاء طلب الدفع!')
      const h = await api.payments.history()
      setHistory(h)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setProcessing(false)
    }
  }

  const confirmLocal = async (paymentId) => {
    try {
      const result = await api.payments.confirm(paymentId)
      toast.success(result.message)
      setPaymentResult(null)
      setSelectedPlan(null)
      setSelectedGateway(null)
      const h = await api.payments.history()
      setHistory(h)
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (loading) return <div className="text-center py-12 text-gray-500">جاري التحميل...</div>

  return (
    <div>
      <h1 className="page-title">طرق الدفع</h1>
      <p className="page-subtitle">اختر باقة وطريقة دفع مناسبة لك</p>

      {/* Plans */}
      <h2 className="section-title">اختر الباقة</h2>
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        {plans.map(plan => (
          <div key={plan.id}
            onClick={() => setSelectedPlan(plan)}
            className={`card-hover cursor-pointer text-center border-2 transition-all ${selectedPlan?.id === plan.id ? 'border-primary-500 ring-2 ring-primary-200' : 'border-transparent'}`}>
            <h3 className="text-xl font-bold">{plan.name_ar}</h3>
            <p className="text-3xl font-extrabold text-primary-600 my-2">${plan.price_monthly}<span className="text-sm text-gray-500">/شهر</span></p>
            <p className="text-sm text-gray-500">${plan.price_yearly}/سنوياً</p>
            <div className="mt-3 text-sm text-gray-600">
              <p>{plan.tokens_limit === -1 ? 'غير محدود' : plan.tokens_limit.toLocaleString()} طلب</p>
              <p>{plan.api_limit === -1 ? 'غير محدود' : plan.api_limit} APIs</p>
            </div>
          </div>
        ))}
      </div>

      {/* Gateway Selection */}
      {selectedPlan && (
        <>
          <h2 className="section-title">اختر طريقة الدفع</h2>
          <div className="space-y-3 mb-8">
            {gateways.map(group => (
              <div key={group.country} className="card">
                <h3 className="font-bold text-sm text-gray-500 mb-3">{COUNTRY_NAMES[group.country] || group.country}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {group.gateways.map(gw => (
                    <button key={gw.code}
                      onClick={() => setSelectedGateway(gw.code)}
                      className={`p-3 rounded-xl border-2 text-center transition-all text-sm font-medium ${selectedGateway === gw.code ? 'border-primary-500 bg-primary-50' : 'border-gray-100 hover:border-gray-200 bg-white'}`}>
                      <div className="text-lg mb-1">{gw.name_ar}</div>
                      <div className="text-xs text-gray-400">{gw.name}</div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button onClick={handlePayment} disabled={processing || !selectedGateway}
            className="btn-primary text-lg px-10 py-4 w-full sm:w-auto">
            {processing ? 'جاري المعالجة...' : `اشترك الآن - $${selectedPlan.price_monthly}/شهر`}
          </button>
        </>
      )}

      {/* Payment Result */}
      {paymentResult && (
        <div className="card mt-8 bg-accent-50 border-accent-200">
          <div className="flex items-start gap-4">
            <span className="text-3xl">✅</span>
            <div className="flex-1">
              <h3 className="font-bold text-lg mb-2">طلب الدفع</h3>
              <div className="bg-white p-4 rounded-xl mb-4">
                <p className="text-sm"><span className="font-medium">المبلغ:</span> ${paymentResult.payment?.amount} {paymentResult.payment?.currency}</p>
                <p className="text-sm"><span className="font-medium">رسوم ضريبية:</span> ${paymentResult.payment?.taxAmount}</p>
                <p className="text-sm"><span className="font-medium">الإجمالي:</span> <span className="font-bold">${paymentResult.payment?.totalAmount}</span></p>
                <p className="text-sm"><span className="font-medium">رقم الفاتورة:</span> {paymentResult.payment?.invoiceNumber}</p>
              </div>
              <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 mb-4">
                <p className="font-bold text-yellow-800 mb-2">{paymentResult.gateway?.name}</p>
                <p className="text-sm text-yellow-700">{paymentResult.gateway?.info?.instructions}</p>
                {paymentResult.gateway?.info?.reference && (
                  <p className="text-sm font-mono mt-2 bg-white p-2 rounded border">الرقم المرجعي: {paymentResult.gateway.info.reference}</p>
                )}
              </div>
              <button onClick={() => confirmLocal(paymentResult.payment.id)} className="btn-success">
                تأكيد الدفع (محاكاة)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment History */}
      {history.length > 0 && (
        <div className="card mt-8">
          <h2 className="section-title">سجل المدفوعات</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-right py-3 px-2 font-medium text-gray-500">التاريخ</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">المبلغ</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">الطريقة</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">الحالة</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">رقم العملية</th>
                </tr>
              </thead>
              <tbody>
                {history.map(p => (
                  <tr key={p.id} className="border-b border-gray-50">
                    <td className="py-3 px-2">{new Date(p.created_at + 'Z').toLocaleDateString('ar-SA')}</td>
                    <td className="py-3 px-2 font-bold">${p.amount}</td>
                    <td className="py-3 px-2">{p.payment_method}</td>
                    <td className="py-3 px-2">
                      <span className={`badge text-xs ${p.status === 'completed' ? 'badge-success' : p.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                        {p.status === 'completed' ? 'مكتمل' : p.status === 'pending' ? 'معلق' : 'فشل'}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-xs font-mono">{p.transaction_id || '-'}</td>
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
