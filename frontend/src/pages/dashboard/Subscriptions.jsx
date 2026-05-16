import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { api } from '../../utils/api'

export default function Subscriptions() {
  const [subscription, setSubscription] = useState(null)
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [upgrading, setUpgrading] = useState(null)

  useEffect(() => {
    Promise.all([
      api.subscription.get().catch(() => null),
      api.plans.list().catch(() => []),
    ]).then(([sub, plans]) => {
      setSubscription(sub)
      setPlans(plans)
    }).finally(() => setLoading(false))
  }, [])

  const handleUpgrade = async (plan) => {
    setUpgrading(plan.id)
    try {
      const session = await api.subscription.checkout({ planId: plan.id, interval: 'monthly' })
      toast.success('تم إنشاء طلب الدفع!')
      const confirmResult = await api.subscription.confirmPayment(session.paymentId)
      toast.success(confirmResult.message)
      const newSub = await api.subscription.get()
      setSubscription(newSub)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setUpgrading(null)
    }
  }

  if (loading) return <div className="text-center py-12 text-gray-500">جاري التحميل...</div>

  const currentPlanName = subscription?.plan_type || 'free'

  return (
    <div>
      <h1 className="page-title">الاشتراك</h1>
      <p className="page-subtitle">إدارة اشتراكك وباقات API.Arab</p>

      {subscription && (
        <div className="card mb-8">
          <h2 className="section-title">الخطة الحالية</h2>
          <div className="flex items-center gap-4 mb-4">
            <span className="badge-primary bg-primary-100 text-primary-800 px-4 py-2 rounded-lg font-bold">
              {subscription.plan_type === 'free' ? 'مجاني' : subscription.plan_type}
            </span>
            <span className={`badge ${subscription.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
              {subscription.status === 'active' ? 'نشط' : 'غير نشط'}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-gray-500 text-sm">حد الطلبات</p>
              <p className="font-bold">{subscription.tokens_limit?.toLocaleString() || 'غير محدود'}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">المستخدم</p>
              <p className="font-bold">{subscription.tokens_used?.toLocaleString() || 0}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">المتبقي</p>
              <p className="font-bold text-accent-600">{((subscription.tokens_limit || 0) - (subscription.tokens_used || 0)).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">حد APIs</p>
              <p className="font-bold">{subscription.api_limit === -1 ? 'غير محدود' : subscription.api_limit}</p>
            </div>
          </div>
        </div>
      )}

      <h2 className="section-title">الباقات المتاحة</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map(plan => {
          const isCurrent = plan.name?.toLowerCase() === currentPlanName?.toLowerCase()
          return (
            <div key={plan.id} className={`card-hover text-center ${isCurrent ? 'border-primary-500 ring-2 ring-primary-500' : ''}`}>
              <h3 className="text-xl font-bold mb-2">{plan.name_ar || plan.name}</h3>
              <div className="text-3xl font-extrabold mb-4">
                ${plan.price_monthly}
                <span className="text-base font-normal text-gray-500">/شهر</span>
              </div>
              {plan.price_yearly > 0 && (
                <p className="text-sm text-gray-500 mb-4">${plan.price_yearly}/سنوياً (وفر {Math.round((1 - plan.price_yearly / (plan.price_monthly * 12)) * 100)}%)</p>
              )}
              <div className="space-y-2 mb-6">
                <p className="text-gray-600"><span className="font-bold">{plan.tokens_limit === -1 ? 'غير محدود' : plan.tokens_limit.toLocaleString()}</span> طلب/شهر</p>
                <p className="text-gray-600"><span className="font-bold">{plan.api_limit === -1 ? 'غير محدود' : plan.api_limit}</span> API</p>
                {plan.features && JSON.parse(plan.features).map((f, i) => (
                  <p key={i} className="text-sm text-gray-500">✓ {f}</p>
                ))}
              </div>
              {isCurrent ? (
                <span className="btn-secondary text-sm w-full block text-center py-3 cursor-default">الخطة الحالية</span>
              ) : (
                <button onClick={() => handleUpgrade(plan)} disabled={upgrading === plan.id} className="btn-primary text-sm w-full py-3">
                  {upgrading === plan.id ? 'جاري الترقية...' : 'ترقية'}
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
