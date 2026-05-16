import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { api } from '../../utils/api'

export default function AdminPlans() {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)

  useEffect(() => { api.plans.list().then(setPlans).catch(() => {}).finally(() => setLoading(false)) }, [])

  const handleSave = async (plan) => {
    try {
      await api.admin.updatePlan({
        id: plan.id, name: plan.name, name_ar: plan.name_ar,
        tokens_limit: plan.tokens_limit, api_limit: plan.api_limit,
        price_monthly: plan.price_monthly, price_yearly: plan.price_yearly,
        features: plan.features, is_active: plan.is_active,
      })
      toast.success('تم تحديث الباقة')
      setEditing(null)
    } catch (err) { toast.error(err.message) }
  }

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div></div>

  return (
    <div>
      <h1 className="page-title">إدارة الباقات</h1>
      <p className="page-subtitle">تعديل باقات الاشتراك والأسعار</p>

      <div className="space-y-4">
        {plans.map(plan => (
          <div key={plan.id} className="card-hover">
            {editing === plan.id ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-500">الاسم (إنجليزي)</label>
                    <input value={plan.name} onChange={e => setPlans(plans.map(p => p.id === plan.id ? { ...p, name: e.target.value } : p))} className="input-field text-sm" /></div>
                  <div><label className="block text-xs text-gray-500">الاسم (عربي)</label>
                    <input value={plan.name_ar} onChange={e => setPlans(plans.map(p => p.id === plan.id ? { ...p, name_ar: e.target.value } : p))} className="input-field text-sm" /></div>
                  <div><label className="block text-xs text-gray-500">حد التونز</label>
                    <input type="number" value={plan.tokens_limit} onChange={e => setPlans(plans.map(p => p.id === plan.id ? { ...p, tokens_limit: parseInt(e.target.value) || 0 } : p))} className="input-field text-sm" /></div>
                  <div><label className="block text-xs text-gray-500">حد APIs</label>
                    <input type="number" value={plan.api_limit} onChange={e => setPlans(plans.map(p => p.id === plan.id ? { ...p, api_limit: parseInt(e.target.value) || 0 } : p))} className="input-field text-sm" /></div>
                  <div><label className="block text-xs text-gray-500">السعر الشهري</label>
                    <input type="number" step="0.01" value={plan.price_monthly} onChange={e => setPlans(plans.map(p => p.id === plan.id ? { ...p, price_monthly: parseFloat(e.target.value) || 0 } : p))} className="input-field text-sm" /></div>
                  <div><label className="block text-xs text-gray-500">السعر السنوي</label>
                    <input type="number" step="0.01" value={plan.price_yearly} onChange={e => setPlans(plans.map(p => p.id === plan.id ? { ...p, price_yearly: parseFloat(e.target.value) || 0 } : p))} className="input-field text-sm" /></div>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={plan.is_active === 1} onChange={e => setPlans(plans.map(p => p.id === plan.id ? { ...p, is_active: e.target.checked ? 1 : 0 } : p))} />
                  فعالة
                </label>
                <div className="flex gap-3">
                  <button onClick={() => handleSave(plan)} className="btn-primary text-sm py-2">حفظ</button>
                  <button onClick={() => setEditing(null)} className="btn-secondary text-sm py-2">إلغاء</button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold">{plan.name_ar}</h3>
                    <span className={`badge text-xs ${plan.is_active ? 'badge-success' : 'badge-danger'}`}>{plan.is_active ? 'نشطة' : 'معطلة'}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    ${plan.price_monthly}/شهر | {plan.tokens_limit === -1 ? 'غير محدود' : plan.tokens_limit.toLocaleString()} طلب | {plan.api_limit === -1 ? 'غير محدود' : plan.api_limit} APIs
                  </p>
                </div>
                <button onClick={() => setEditing(plan.id)} className="btn-secondary text-sm py-2">تعديل</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
