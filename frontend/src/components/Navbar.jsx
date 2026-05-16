import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { getToken, getUser, clearAuth } from '../utils/auth'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const isLoggedIn = !!getToken()
  const user = getUser()

  const handleLogout = () => {
    clearAuth()
    navigate('/')
  }

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/')

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-extrabold text-lg">API</span>
            </div>
            <span className="text-xl font-bold gradient-text">API.Arab</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className={`text-sm font-medium transition-colors ${isActive('/') && location.pathname === '/' ? 'text-primary-600' : 'text-gray-600 hover:text-primary-600'}`}>
              الرئيسية
            </Link>
            {isLoggedIn ? (
              <>
                <Link to="/dashboard" className={`text-sm font-medium transition-colors ${isActive('/dashboard') ? 'text-primary-600' : 'text-gray-600 hover:text-primary-600'}`}>
                  لوحة التحكم
                </Link>
                <div className="flex items-center gap-3 pr-4 border-r border-gray-200">
                  <div className="text-left">
                    <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                    <p className="text-xs text-gray-500">{user?.email}</p>
                  </div>
                  <button onClick={handleLogout} className="text-sm text-red-600 hover:text-red-700 font-medium">
                    خروج
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors">
                  تسجيل الدخول
                </Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">
                  إنشاء حساب
                </Link>
              </>
            )}
          </div>

          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg hover:bg-gray-100">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden pb-4 border-t border-gray-100 pt-4">
            <div className="flex flex-col gap-3">
              <Link to="/" onClick={() => setMenuOpen(false)} className="text-gray-600 hover:text-primary-600 font-medium">الرئيسية</Link>
              {isLoggedIn ? (
                <>
                  <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="text-gray-600 hover:text-primary-600 font-medium">لوحة التحكم</Link>
                  <button onClick={() => { handleLogout(); setMenuOpen(false) }} className="text-red-600 font-medium text-right">تسجيل الخروج</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="text-gray-600 hover:text-primary-600 font-medium">تسجيل الدخول</Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary text-center text-sm py-2">إنشاء حساب</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
