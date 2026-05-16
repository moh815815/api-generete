import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { api } from '../../utils/api'

export default function AdminSettings() {
  const [settings, setSettings] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [logs, setLogs] = useState([])

  useEffect(() => {
    Promise.all([
      api.admin.settings.get().then(s => setSettings(s)).catch(() => {}),
      api.admin.logs().then(setLogs).catch(() => []),
    ]).finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try { await api.admin.settings.update(settings); toast.success('تم حفظ الإعدادات') }
    catch (err) { toast.error(err.message) }
    finally { setSaving(false) }
  }

  const toggleSetting = (key) => {
    setSettings({ ...settings, [key]: settings[key] === 'true' ? 'false' : 'true' })
  }

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div></div>

  return (
    <div>
      <h1 className="page-title">إعدادات المنصة</h1>
      <p className="page-subtitle">إعدادات النظام العامة</p>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="section-title">الإعدادات العامة</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">اسم الموقع</label>
              <input value={settings.site_name || ''} onChange={e => setSettings({ ...settings, site_name: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">وصف الموقع</label>
              <textarea value={settings.site_description || ''} onChange={e => setSettings({ ...settings, site_description: e.target.value })} className="input-field" rows="2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">العملة</label>
              <select value={settings.currency || 'USD'} onChange={e => setSettings({ ...settings, currency: e.target.value })} className="input-field">
                <option value="USD">USD - دولار</option>
                <option value="EGP">EGP - جنيه مصري</option>
                <option value="SAR">SAR - ريال سعودي</option>
                <option value="AED">AED - درهم إماراتي</option>
                <option value="KWD">KWD - دينار كويتي</option>
                <option value="QAR">QAR - ريال قطري</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">نسبة الضريبة</label>
              <input type="number" step="0.01" value={settings.tax_rate || '0.15'} onChange={e => setSettings({ ...settings, tax_rate: e.target.value })} className="input-field" />
            </div>
          </div>
          <div className="border-t border-gray-100 pt-4 mt-6 space-y-3">
            <h3 className="font-bold text-sm">تبديل الإعدادات</h3>
            {['maintenance_mode', 'stripe_enabled', 'fawry_enabled', 'mada_enabled'].map(key => (
              <label key={key} className="flex items-center justify-between cursor-pointer">
                <span className="text-sm">{key === 'maintenance_mode' ? 'وضع الصيانة' : key === 'stripe_enabled' ? 'سترايب' : key === 'fawry_enabled' ? 'فوري' : key === 'mada_enabled' ? 'مدى' : key}</span>
                <button onClick={() => toggleSetting(key)}
                  className={`w-12 h-6 rounded-full transition-colors ${settings[key] === 'true' ? 'bg-accent-500' : 'bg-gray-300'} relative`}>
                  <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all ${settings[key] === 'true' ? 'left-6' : 'left-0.5'} shadow-sm`} />
                </button>
              </label>
            ))}
          </div>
          <button onClick={handleSave} disabled={saving} className="btn-primary w-full mt-6">{saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}</button>
        </div>

        <div>
          <div className="card mb-6">
            <h2 className="section-title">نشاط المشرفين</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {logs.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">لا توجد أحداث</p>
              ) : (
                logs.map(log => (
                  <div key={log.id} className="text-xs py-2 border-b border-gray-50 last:border-0">
                    <p className="text-gray-400">{new Date(log.created_at + 'Z').toLocaleDateString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</p>
                    <p><span className="font-medium">{log.admin_name}</span> - {log.action}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
