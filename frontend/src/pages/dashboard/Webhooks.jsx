import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { api } from '../../utils/api'

export default function Webhooks() {
  const [webhooks, setWebhooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ url: '', events: ['api.call'] })
  const [logs, setLogs] = useState(null)

  const load = () => api.webhooks.list().then(setWebhooks).catch(() => {}).finally(() => setLoading(false))
  useEffect(load, [])

  const handleCreate = async () => {
    if (!form.url) { toast.error('الرابط مطلوب'); return }
    try {
      await api.webhooks.create(form)
      toast.success('تم إنشاء الويب هوك')
      setShowCreate(false)
      setForm({ url: '', events: ['api.call'] })
      load()
    } catch (err) { toast.error(err.message) }
  }

  const handleDelete = async (id) => {
    if (!confirm('حذف الويب هوك؟')) return
    try { await api.webhooks.delete(id); toast.success('تم الحذف'); load() }
    catch (err) { toast.error(err.message) }
  }

  const handleTest = async (id) => {
    try { const r = await api.webhooks.test(id); toast.success(`تم الإرسال - الحالة: ${r.status}`) }
    catch (err) { toast.error(err.message) }
  }

  const showLogs = async (id) => {
    try { setLogs(await api.webhooks.logs(id)) }
    catch { setLogs([]) }
  }

  if (loading) return <div className="text-center py-12 text-gray-500">جاري التحميل...</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">ويب هوك</h1>
          <p className="page-subtitle">استقبل إشعارات فورية عند استخدام APIs الخاصة بك</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary text-sm">+ إضافة ويب هوك</button>
      </div>

      {showCreate && (
        <div className="card mb-6 bg-primary-50 border-primary-200">
          <h3 className="font-bold mb-4">إضافة ويب هوك جديد</h3>
          <div className="space-y-4">
            <input type="url" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })}
              className="input-field" placeholder="https://example.com/webhook" dir="ltr" />
            <div>
              <p className="text-sm text-gray-600 mb-2">الأحداث:</p>
              <div className="flex gap-3 flex-wrap">
                {['api.call', 'token.usage', 'error', '*'].map(ev => (
                  <label key={ev} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={form.events.includes(ev)}
                      onChange={() => setForm({ ...form, events: form.events.includes(ev) ? form.events.filter(e => e !== ev) : [...form.events, ev] })}
                      className="rounded" />
                    {ev === '*' ? 'الكل' : ev === 'api.call' ? 'استدعاء API' : ev === 'token.usage' ? 'استخدام تونز' : ev === 'error' ? 'أخطاء' : ev}
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={handleCreate} className="btn-primary">حفظ</button>
              <button onClick={() => setShowCreate(false)} className="btn-secondary">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {webhooks.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-4">🔗</p>
          <h2 className="text-xl font-bold mb-2">لا توجد ويب هوك بعد</h2>
          <p className="text-gray-600 mb-6">أضف ويب هوك لتلقي إشعارات عند استخدام APIs الخاصة بك</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary">إضافة ويب هوك</button>
        </div>
      ) : (
        <div className="space-y-4">
          {webhooks.map(wh => (
            <div key={wh.id} className="card-hover">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold">ويب هوك</h3>
                    <span className={`badge text-xs ${wh.is_active ? 'badge-success' : 'badge-danger'}`}>{wh.is_active ? 'نشط' : 'معطل'}</span>
                  </div>
                  <p className="text-xs font-mono text-gray-500 bg-gray-50 px-2 py-1 rounded inline-block mb-2" dir="ltr">{wh.url}</p>
                  <p className="text-xs text-gray-400">آخر تفعيل: {wh.last_triggered ? new Date(wh.last_triggered + 'Z').toLocaleDateString('ar-SA') : 'لم يفعل بعد'}</p>
                </div>
                <div className="flex items-center gap-2 mr-4 shrink-0">
                  <button onClick={() => handleTest(wh.id)} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100">اختبار</button>
                  <button onClick={() => showLogs(wh.id)} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-100 text-gray-600 hover:bg-gray-200">السجل</button>
                  <button onClick={() => handleDelete(wh.id)} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100">حذف</button>
                </div>
              </div>

              {logs && (
                <div className="mt-4 bg-gray-50 p-4 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-bold">سجل الأحداث</h4>
                    <button onClick={() => setLogs(null)} className="text-xs text-gray-400">إخفاء</button>
                  </div>
                  {logs.length === 0 ? (
                    <p className="text-xs text-gray-400">لا توجد أحداث بعد</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {logs.map(log => (
                        <div key={log.id} className="text-xs bg-white p-2 rounded border border-gray-100 flex items-center justify-between">
                          <span className="font-medium">{log.event}</span>
                          <span className={`${log.status === 'delivered' ? 'text-accent-600' : 'text-red-600'}`}>{log.status === 'delivered' ? 'تم التوصيل' : 'فشل'} ({log.response_status})</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
