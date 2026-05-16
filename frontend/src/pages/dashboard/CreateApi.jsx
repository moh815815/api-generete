import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { api } from '../../utils/api'

export default function CreateApi() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    description: '',
    method: 'GET',
    path: '',
    response_type: 'json',
    response_template: '{\n  "message": "مرحباً بك في API.Arab",\n  "status": "success"\n}',
    status_code: 200,
    delay_min: 0,
    delay_max: 0,
    headers_config: '{}',
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.path) {
      toast.error('الاسم والمسار مطلوبان')
      return
    }

    let template = form.response_template
    try {
      JSON.parse(template)
    } catch {
      toast.error('نموذج الاستجابة يجب أن يكون JSON صحيح')
      return
    }

    setLoading(true)
    try {
      await api.endpoints.create(form)
      toast.success('تم إنشاء API بنجاح!')
      navigate('/dashboard/my-apis')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="page-title">إنشاء API جديد</h1>
      <p className="page-subtitle">صمم API مخصص يناسب احتياجات مشروعك</p>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">اسم API <span className="text-red-500">*</span></label>
              <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="مثال: مستخدمين API" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">طريقة الطلب</label>
              <select value={form.method} onChange={e => setForm({ ...form, method: e.target.value })} className="input-field">
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">المسار <span className="text-red-500">*</span></label>
            <input type="text" value={form.path} onChange={e => setForm({ ...form, path: e.target.value })} className="input-field font-mono text-sm" placeholder="users/list" dir="ltr" />
            <p className="text-xs text-gray-500 mt-1">سيتم إنشاؤه تلقائياً كـ /api/v1/{'{userId}'}/{'{path}'}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الوصف</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input-field" rows="2" placeholder="وصف مختصر لـ API" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">نموذج الاستجابة (JSON) <span className="text-red-500">*</span></label>
            <textarea
              value={form.response_template}
              onChange={e => setForm({ ...form, response_template: e.target.value })}
              className="input-field font-mono text-sm"
              rows="6"
              dir="ltr"
            />
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">رمز الحالة</label>
              <input type="number" value={form.status_code} onChange={e => setForm({ ...form, status_code: parseInt(e.target.value) || 200 })} className="input-field" dir="ltr" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">أقل تأخير (مللي)</label>
              <input type="number" value={form.delay_min} onChange={e => setForm({ ...form, delay_min: parseInt(e.target.value) || 0 })} className="input-field" dir="ltr" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">أقصى تأخير (مللي)</label>
              <input type="number" value={form.delay_max} onChange={e => setForm({ ...form, delay_max: parseInt(e.target.value) || 0 })} className="input-field" dir="ltr" />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'جاري الإنشاء...' : 'إنشاء API'}
            </button>
            <button type="button" onClick={() => navigate('/dashboard/my-apis')} className="btn-secondary">
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
