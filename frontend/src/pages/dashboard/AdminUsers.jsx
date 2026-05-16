import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { api } from '../../utils/api'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState(null)

  const load = (p, s) => {
    setLoading(true)
    api.admin.users({ page: p, limit: 10, search: s }).then(r => {
      setUsers(r.users); setTotal(r.total); setPage(r.page)
    }).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load(page, search) }, [page])

  const handleSearch = () => { setPage(1); load(1, search) }

  const toggleUser = async (id, current) => {
    try {
      await api.admin.toggleUser(id, current ? 0 : 1)
      toast.success('تم تغيير حالة المستخدم')
      load(page, search)
    } catch (err) { toast.error(err.message) }
  }

  const changeRole = async (id, role) => {
    try { await api.admin.updateRole(id, role); toast.success('تم تغيير الصلاحية'); load(page, search) }
    catch (err) { toast.error(err.message) }
  }

  const viewUser = async (id) => {
    try { setSelectedUser(await api.admin.userDetail(id)) }
    catch { toast.error('فشل تحميل بيانات المستخدم') }
  }

  return (
    <div>
      <h1 className="page-title">إدارة المستخدمين</h1>
      <p className="page-subtitle">عرض وإدارة حسابات المستخدمين</p>

      <div className="flex gap-3 mb-6">
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          className="input-field flex-1" placeholder="بحث بالاسم أو البريد أو الشركة..." />
        <button onClick={handleSearch} className="btn-primary text-sm">بحث</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div></div>
      ) : (
        <>
          <div className="card">
            <p className="text-sm text-gray-500 mb-4">إجمالي: {total} مستخدم</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-right py-3 px-2 font-medium text-gray-500">الاسم</th>
                    <th className="text-right py-3 px-2 font-medium text-gray-500">البريد</th>
                    <th className="text-right py-3 px-2 font-medium text-gray-500">الصلاحية</th>
                    <th className="text-right py-3 px-2 font-medium text-gray-500">الحالة</th>
                    <th className="text-right py-3 px-2 font-medium text-gray-500">التاريخ</th>
                    <th className="text-right py-3 px-2 font-medium text-gray-500">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 px-2 font-medium">{u.name}</td>
                      <td className="py-3 px-2 text-xs text-gray-500">{u.email}</td>
                      <td className="py-3 px-2">
                        <select value={u.role} onChange={e => changeRole(u.id, e.target.value)}
                          className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white">
                          <option value="user">مستخدم</option>
                          <option value="admin">مشرف</option>
                          <option value="superadmin">مشرف عام</option>
                        </select>
                      </td>
                      <td className="py-3 px-2">
                        <span className={`badge text-xs ${u.is_active ? 'badge-success' : 'badge-danger'}`}>{u.is_active ? 'نشط' : 'موقوف'}</span>
                      </td>
                      <td className="py-3 px-2 text-xs text-gray-400">{new Date(u.created_at + 'Z').toLocaleDateString('ar-SA')}</td>
                      <td className="py-3 px-2">
                        <div className="flex gap-1">
                          <button onClick={() => viewUser(u.id)} className="px-2 py-1 text-xs rounded bg-gray-100 hover:bg-gray-200">عرض</button>
                          <button onClick={() => toggleUser(u.id, u.is_active)}
                            className={`px-2 py-1 text-xs rounded ${u.is_active ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-accent-50 text-accent-600 hover:bg-accent-100'}`}>
                            {u.is_active ? 'إيقاف' : 'تفعيل'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-secondary text-sm py-2">السابق</button>
              <span className="text-sm text-gray-500">صفحة {page}</span>
              <button disabled={page * 10 >= total} onClick={() => setPage(page + 1)} className="btn-secondary text-sm py-2">التالي</button>
            </div>
          </div>

          {/* User Detail Modal */}
          {selectedUser && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedUser(null)}>
              <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold">معلومات المستخدم</h2>
                  <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div><p className="text-xs text-gray-500">الاسم</p><p className="font-medium">{selectedUser.user?.name}</p></div>
                  <div><p className="text-xs text-gray-500">البريد</p><p className="font-medium">{selectedUser.user?.email}</p></div>
                  <div><p className="text-xs text-gray-500">الشركة</p><p className="font-medium">{selectedUser.user?.company || '-'}</p></div>
                  <div><p className="text-xs text-gray-500">الدولة</p><p className="font-medium">{selectedUser.user?.country || '-'}</p></div>
                  <div><p className="text-xs text-gray-500">الصلاحية</p><p className="font-medium">{selectedUser.user?.role}</p></div>
                  <div><p className="text-xs text-gray-500">مسجل منذ</p><p className="font-medium">{new Date(selectedUser.user?.created_at + 'Z').toLocaleDateString('ar-SA')}</p></div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-gray-50 p-4 rounded-xl text-center">
                    <p className="text-2xl font-bold text-primary-600">{selectedUser.usage?.total || 0}</p>
                    <p className="text-xs text-gray-500">إجمالي الطلبات</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl text-center">
                    <p className="text-2xl font-bold text-accent-600">{selectedUser.usage?.tokens || 0}</p>
                    <p className="text-xs text-gray-500">التونز المستخدم</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl text-center">
                    <p className="text-2xl font-bold text-purple-600">{selectedUser.endpoints?.length || 0}</p>
                    <p className="text-xs text-gray-500">APIs</p>
                  </div>
                </div>

                {selectedUser.payments?.length > 0 && (
                  <div>
                    <h3 className="font-bold mb-2">آخر المدفوعات</h3>
                    {selectedUser.payments.slice(0, 5).map(p => (
                      <div key={p.id} className="flex items-center justify-between text-sm py-2 border-b border-gray-50">
                        <span>${p.amount} - {p.payment_method}</span>
                        <span className={`badge text-xs ${p.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>{p.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
