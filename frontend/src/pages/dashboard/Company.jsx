import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { api } from '../../utils/api'

export default function Company() {
  const [settings, setSettings] = useState({
    company_name: '', company_website: '', company_logo: '',
    tax_number: '', max_team_members: 5, webhook_url: '',
    rate_limit: 100, ip_whitelist: [],
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newIp, setNewIp] = useState('')
  const [bulkJson, setBulkJson] = useState('')
  const [bulkResult, setBulkResult] = useState(null)
  const [companyKey, setCompanyKey] = useState('')

  useEffect(() => {
    api.company.settings('GET').then(s => { if (s) setSettings({
      company_name: s.company_name || '', company_website: s.company_website || '', company_logo: s.company_logo || '',
      tax_number: s.tax_number || '', max_team_members: s.max_team_members || 5,
      webhook_url: s.webhook_url || '', rate_limit: s.rate_limit || 100,
      ip_whitelist: (() => { try { return JSON.parse(s.ip_whitelist || '[]') } catch { return [] } })(),
    })}).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.company.settings('POST', settings)
      toast.success('تم حفظ إعدادات الشركة')
    } catch (err) { toast.error(err.message) }
    finally { setSaving(false) }
  }

  const generateKey = async () => {
    try {
      const r = await api.company.generateApiKey()
      setCompanyKey(r.apiKey)
      toast.success('تم إنشاء مفتاح الشركة')
    } catch (err) { toast.error(err.message) }
  }

  const handleBulk = async () => {
    try {
      const endpoints = JSON.parse(bulkJson)
      const r = await api.company.bulkApis(endpoints)
      setBulkResult(r)
      toast.success(`تم إنشاء ${r.created} APIs`)
    } catch (err) { toast.error(err.message) }
  }

  const addIp = () => {
    if (newIp && !settings.ip_whitelist.includes(newIp)) {
      setSettings({ ...settings, ip_whitelist: [...settings.ip_whitelist, newIp] })
      setNewIp('')
    }
  }

  if (loading) return <div className="text-center py-12 text-gray-500">جاري التحميل...</div>

  return (
    <div>
      <h1 className="page-title">إعدادات الشركة</h1>
      <p className="page-subtitle">ميزات متقدمة للشركات والمؤسسات</p>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Company Info */}
        <div className="card">
          <h2 className="section-title">معلومات الشركة</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">اسم الشركة</label>
              <input type="text" value={settings.company_name} onChange={e => setSettings({ ...settings, company_name: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الموقع الإلكتروني</label>
              <input type="url" value={settings.company_website} onChange={e => setSettings({ ...settings, company_website: e.target.value })} className="input-field" dir="ltr" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الرقم الضريبي</label>
              <input type="text" value={settings.tax_number} onChange={e => setSettings({ ...settings, tax_number: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">أقصى عدد لفريق العمل</label>
              <input type="number" value={settings.max_team_members} onChange={e => setSettings({ ...settings, max_team_members: parseInt(e.target.value) || 5 })} className="input-field" />
            </div>
          </div>
        </div>

        {/* Security & Limits */}
        <div className="card">
          <h2 className="section-title">الأمان والحدود</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">حد الطلبات في الثانية</label>
              <input type="number" value={settings.rate_limit} onChange={e => setSettings({ ...settings, rate_limit: parseInt(e.target.value) || 100 })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الويب هوك الافتراضي</label>
              <input type="url" value={settings.webhook_url} onChange={e => setSettings({ ...settings, webhook_url: e.target.value })} className="input-field" dir="ltr" placeholder="https://" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">قائمة IP المسموح بها</label>
              <div className="flex gap-2 mb-2">
                <input type="text" value={newIp} onChange={e => setNewIp(e.target.value)} className="input-field font-mono text-sm" placeholder="192.168.1.1" dir="ltr" />
                <button onClick={addIp} className="btn-primary text-sm py-2">إضافة</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {settings.ip_whitelist.map((ip, i) => (
                  <span key={i} className="badge-info text-xs flex items-center gap-1">
                    {ip}
                    <button onClick={() => setSettings({ ...settings, ip_whitelist: settings.ip_whitelist.filter((_, j) => j !== i) })} className="text-red-500 hover:text-red-700">&times;</button>
                  </span>
                ))}
              </div>
            </div>
          </div>
          <button onClick={handleSave} disabled={saving} className="btn-primary mt-6 w-full">{saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}</button>
        </div>
      </div>

      {/* Company API Key */}
      <div className="card mt-6">
        <h2 className="section-title">مفتاح API للشركة</h2>
        <p className="text-sm text-gray-600 mb-4">مفتاح خاص للشركة مع صلاحيات قراءة وكتابة كاملة</p>
        <button onClick={generateKey} className="btn-primary">إنشاء مفتاح شركة</button>
        {companyKey && (
          <div className="mt-4 bg-yellow-50 p-4 rounded-xl border border-yellow-200">
            <p className="text-sm font-bold text-yellow-800 mb-2">⚠️ مفتاحك الجديد</p>
            <code className="block bg-white p-3 rounded-lg border text-sm font-mono" dir="ltr">{companyKey}</code>
          </div>
        )}
      </div>

      {/* Bulk Create APIs */}
      <div className="card mt-6">
        <h2 className="section-title">إنشاء APIs بالجملة</h2>
        <p className="text-sm text-gray-600 mb-4">أنشئ عدة APIs دفعة واحدة باستخدام JSON (حد أقصى 50)</p>
        <textarea value={bulkJson} onChange={e => setBulkJson(e.target.value)}
          className="input-field font-mono text-sm" rows="6" dir="ltr"
          placeholder='[{"name":"Users API","path":"users","method":"GET","response_template":"{\"users\":[]}"}]' />
        <button onClick={handleBulk} className="btn-primary mt-3">إنشاء APIs</button>
        {bulkResult && (
          <div className="mt-4 bg-accent-50 p-4 rounded-xl">
            <p className="text-sm font-bold text-accent-800">✅ تم إنشاء {bulkResult.created} APIs</p>
          </div>
        )}
      </div>
    </div>
  )
}
