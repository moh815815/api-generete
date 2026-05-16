import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { api } from '../../utils/api'

export default function ApiKeys() {
  const [keys, setKeys] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [newKeyName, setNewKeyName] = useState('')
  const [newlyCreatedKey, setNewlyCreatedKey] = useState(null)

  const loadKeys = () => {
    setLoading(true)
    api.keys.list().then(setKeys).catch(() => toast.error('فشل في تحميل المفاتيح')).finally(() => setLoading(false))
  }

  useEffect(loadKeys, [])

  const handleCreate = async () => {
    if (!newKeyName.trim()) {
      toast.error('اسم المفتاح مطلوب')
      return
    }
    try {
      const key = await api.keys.create({ name: newKeyName })
      setNewlyCreatedKey(key)
      toast.success('تم إنشاء المفتاح! احتفظ به في مكان آمن.')
      setShowCreate(false)
      setNewKeyName('')
      loadKeys()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`هل أنت متأكد من حذف المفتاح "${name}"؟`)) return
    try {
      await api.keys.delete(id)
      toast.success('تم حذف المفتاح')
      loadKeys()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    toast.success('تم النسخ!')
  }

  if (loading) return <div className="text-center py-12 text-gray-500">جاري التحميل...</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">مفاتيح API</h1>
          <p className="page-subtitle">مفاتيح آمنة للوصول إلى APIs الخاصة بك</p>
        </div>
        <button onClick={() => { setShowCreate(true); setNewlyCreatedKey(null) }} className="btn-primary text-sm">+ مفتاح جديد</button>
      </div>

      {showCreate && (
        <div className="card mb-6 bg-primary-50 border-primary-200">
          <h3 className="font-bold mb-4">إنشاء مفتاح جديد</h3>
          <div className="flex gap-3">
            <input type="text" value={newKeyName} onChange={e => setNewKeyName(e.target.value)} className="input-field flex-1" placeholder="اسم المفتاح" />
            <button onClick={handleCreate} className="btn-primary">إنشاء</button>
            <button onClick={() => setShowCreate(false)} className="btn-secondary">إلغاء</button>
          </div>
        </div>
      )}

      {newlyCreatedKey && (
        <div className="card mb-6 bg-yellow-50 border-yellow-200">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div className="flex-1">
              <h3 className="font-bold text-yellow-800 mb-2">مفتاح جديد!</h3>
              <p className="text-sm text-yellow-700 mb-3">احتفظ بهذا المفتاح في مكان آمن. لن تتمكن من رؤيته مرة أخرى بعد إغلاق هذه النافذة.</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-white p-3 rounded-lg border border-yellow-300 text-sm font-mono" dir="ltr">{newlyCreatedKey.key}</code>
                <button onClick={() => copyToClipboard(newlyCreatedKey.key)} className="btn-primary text-sm py-2">نسخ</button>
              </div>
            </div>
            <button onClick={() => setNewlyCreatedKey(null)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
          </div>
        </div>
      )}

      {keys.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-4">🔑</p>
          <h2 className="text-xl font-bold mb-2">لا توجد مفاتيح بعد</h2>
          <p className="text-gray-600 mb-6">أنشئ مفتاح API للوصول إلى APIs الخاصة بك</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary">إنشاء مفتاح</button>
        </div>
      ) : (
        <div className="space-y-3">
          {keys.map(k => (
            <div key={k.id} className="card-hover">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold">{k.name}</h3>
                    <span className={`badge text-xs ${k.is_active ? 'badge-success' : 'badge-danger'}`}>{k.is_active ? 'نشط' : 'معطل'}</span>
                  </div>
                  <code className="text-xs font-mono text-gray-500 bg-gray-50 px-2 py-1 rounded" dir="ltr">{k.key.substring(0, 20)}...</code>
                  {k.last_used && <p className="text-xs text-gray-400 mt-1">آخر استخدام: {new Date(k.last_used + 'Z').toLocaleDateString('ar-SA')}</p>}
                </div>
                <div className="flex items-center gap-2 mr-4">
                  <button onClick={() => copyToClipboard(k.key)} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">نسخ</button>
                  <button onClick={() => handleDelete(k.id, k.name)} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors">حذف</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
