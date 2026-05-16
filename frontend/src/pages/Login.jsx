import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { api, setTokenGetter } from '../utils/api'
import { setAuth, getToken } from '../utils/auth'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  if (getToken()) {
    navigate('/dashboard', { replace: true })
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) {
      toast.error('يرجى ملء جميع الحقول')
      return
    }
    setLoading(true)
    try {
      const data = await api.auth.login({ email, password })
      setAuth(data.token, data.user)
      setTokenGetter(() => getToken())
      toast.success('مرحباً بعودتك!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="card">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold">تسجيل الدخول</h1>
            <p className="text-gray-600 mt-2">أهلاً بك مرة أخرى في API.Arab</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field" placeholder="your@email.com" dir="ltr" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input-field" placeholder="••••••••" dir="ltr" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'جاري تسجيل الدخول...' : 'دخول'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-600 mt-6">
            ليس لديك حساب؟{' '}
            <Link to="/register" className="text-primary-600 font-semibold hover:underline">إنشاء حساب جديد</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
