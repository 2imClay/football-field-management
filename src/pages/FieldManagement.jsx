import { useState, useMemo } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Plus,
  Edit3,
  Trash2,
  X,
  Check,
  Search,
  Landmark,
  Zap,
  Settings,
  AlertCircle,
  Users,
  Clock,
  Sun,
  Moon,
  Activity,
  CreditCard,
  TrendingUp,
} from 'lucide-react'
import { useApp } from '../context/useApp'
import { formatVND } from '../context/appUtils'

const FIELD_TYPES = [
  { value: 'Sân 5 người', label: 'Sân 5 người' },
  { value: 'Sân 7 người', label: 'Sân 7 người' },
  { value: 'Sân 11 người', label: 'Sân 11 người' },
]

const STATUS_OPTIONS = [
  { value: 'active', label: 'Đang hoạt động', color: 'emerald' },
  { value: 'maintenance', label: 'Đang bảo trì', color: 'amber' },
]

const EMPTY_FORM = {
  name: '',
  type: 'Sân 5 người',
  priceNormal: 150000,
  pricePeak: 200000,
  status: 'active',
  description: '',
}

const NAV_ITEMS = [
  { to: '/', icon: Activity, label: 'Bảng Điều Khiển' },
  { to: '/field-management', icon: Landmark, label: 'Quản Lý Sân Bóng' },
  { to: '/payment-management', icon: CreditCard, label: 'Quản Lý Thanh Toán' },
  { to: '/revenue', icon: TrendingUp, label: 'Báo Cáo Doanh Thu' },
  { to: '/customers', icon: Users, label: 'Quản Lý Khách Hàng' },
]

export default function FieldManagement() {
  const { fields, addField, updateField, deleteField, bookings, isDarkMode, toggleDarkMode } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [editingField, setEditingField] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  const filteredFields = useMemo(() => {
    let result = fields
    if (filterStatus !== 'all') {
      result = result.filter(f => f.status === filterStatus)
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase()
      result = result.filter(f =>
        f.name.toLowerCase().includes(term) ||
        f.type.toLowerCase().includes(term) ||
        f.description.toLowerCase().includes(term)
      )
    }
    return result
  }, [fields, filterStatus, searchTerm])

  const stats = useMemo(() => {
    const active = fields.filter(f => f.status === 'active').length
    const maintenance = fields.filter(f => f.status === 'maintenance').length
    const today = new Date().toISOString().split('T')[0]
    const todayBookings = bookings.filter(b => b.date === today).length
    return { total: fields.length, active, maintenance, todayBookings }
  }, [fields, bookings])

  const openAddModal = () => {
    setEditingField(null)
    setForm(EMPTY_FORM)
    setShowModal(true)
  }

  const openEditModal = (field) => {
    setEditingField(field)
    setForm({
      name: field.name,
      type: field.type,
      priceNormal: field.priceNormal,
      pricePeak: field.pricePeak,
      status: field.status,
      description: field.description || '',
    })
    setShowModal(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return

    if (editingField) {
      updateField(editingField.id, form)
    } else {
      addField(form)
    }
    setShowModal(false)
    setEditingField(null)
    setForm(EMPTY_FORM)
  }

  const handleDelete = (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sân này? Hành động không thể hoàn tác.')) {
      deleteField(id)
    }
  }

  const getFieldBookingCount = (fieldId) => {
    return bookings.filter(b => b.fieldId === fieldId).length
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col md:flex-row font-sans antialiased selection:bg-emerald-500 selection:text-white transition-colors duration-300">

      {/* --- SIDEBAR NAVIGATION --- */}
      <aside className="w-full md:w-64 bg-white dark:bg-slate-900 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between z-10 shrink-0">
        <div>
          {/* Logo */}
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white font-bold text-xl">
              ⚽
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-tight text-slate-900 dark:text-white">SportZone Pro</h1>
              <span className="text-xs font-semibold text-emerald-500 dark:text-emerald-400">Hệ Thống Quản Lý</span>
            </div>
          </div>

          {/* Menu Items */}
          <nav className="p-4 space-y-1.5">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-400 dark:text-slate-500">
          <p>© 2026 SportZone Inc.</p>
          <p className="mt-1">Phiên bản Admin v2.4.0</p>
        </div>
      </aside>

      {/* --- MAIN AREA --- */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">

        {/* TOP NAVBAR */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative w-full max-w-xs hidden sm:block">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm tên sân, loại sân..."
                className="w-full pl-9 pr-4 py-1.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
            </button>

            {/* Profile */}
            <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-800">
              <div className="w-9 h-9 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center text-sm shadow">
                AD
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-sm font-semibold text-slate-900 dark:text-white leading-none">Quản trị viên</p>
                <span className="text-xs text-slate-400">Sân bóng Cầu Giấy</span>
              </div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="p-6 space-y-6 flex-1">

          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-950 dark:text-white mb-2">Quản Lý Sân Bóng</h1>
              <p className="text-slate-600 dark:text-slate-400">Thêm, sửa, xóa và quản lý trạng thái tất cả sân bóng trong hệ thống</p>
            </div>
            <button
              onClick={openAddModal}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold shadow-lg shadow-emerald-500/30 transition-all self-start"
            >
              <Plus className="w-4 h-4" />
              Thêm sân
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Fields */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex items-center justify-between hover:shadow-md transition-shadow">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tổng số sân</p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</h3>
                <p className="text-xs text-slate-500">Tất cả sân bóng</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Landmark className="w-6 h-6" />
              </div>
            </div>

            {/* Active */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex items-center justify-between hover:shadow-md transition-shadow">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-wider">Đang hoạt động</p>
                <h3 className="text-2xl font-bold text-teal-600 dark:text-teal-400">{stats.active}</h3>
                <p className="text-xs text-teal-600/70 dark:text-teal-400/70">{stats.total > 0 ? ((stats.active / stats.total) * 100).toFixed(0) : 0}% tổng số</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-teal-50 dark:bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <Zap className="w-6 h-6" />
              </div>
            </div>

            {/* Maintenance */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex items-center justify-between hover:shadow-md transition-shadow">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">Đang bảo trì</p>
                <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.maintenance}</h3>
                <p className="text-xs text-amber-600/70 dark:text-amber-400/70">Tạm dừng hoạt động</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Settings className="w-6 h-6" />
              </div>
            </div>

            {/* Today Bookings */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex items-center justify-between hover:shadow-md transition-shadow">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Lượt đặt hôm nay</p>
                <h3 className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.todayBookings}</h3>
                <p className="text-xs text-blue-600/70 dark:text-blue-400/70">Đặt sân hôm nay</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Lọc theo trạng thái</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: 'all', label: 'Tất cả' },
                    { value: 'active', label: 'Hoạt động' },
                    { value: 'maintenance', label: 'Bảo trì' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setFilterStatus(opt.value)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        filterStatus === opt.value
                          ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Fields Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFields.map((field) => {
              const bookingCount = getFieldBookingCount(field.id)
              const isActive = field.status === 'active'

              return (
                <div
                  key={field.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-lg transition-all"
                >
                  {/* Card Header */}
                  <div className={`p-5 border-b border-slate-200 dark:border-slate-800 ${
                    isActive 
                      ? 'bg-gradient-to-r from-emerald-50/50 to-teal-50/50 dark:from-emerald-500/5 dark:to-teal-500/5'
                      : 'bg-gradient-to-r from-amber-50/50 to-orange-50/50 dark:from-amber-500/5 dark:to-orange-500/5'
                  }`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">⚽</span>
                        <div>
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">{field.name}</h3>
                          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">{field.type}</p>
                        </div>
                      </div>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${
                        isActive
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                          : 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400'
                      }`}>
                        {isActive ? '● Hoạt động' : '◐ Bảo trì'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2">
                      {field.description || 'Không có mô tả'}
                    </p>
                  </div>

                  {/* Pricing Info */}
                  <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg">
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">Giờ thường</p>
                        <p className="text-base font-bold text-slate-900 dark:text-white">{formatVND(field.priceNormal)}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-500">/ 30 phút</p>
                      </div>
                      <div className="bg-emerald-50/50 dark:bg-emerald-500/10 p-3 rounded-lg border border-emerald-200/30 dark:border-emerald-500/20">
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-1">Giờ vàng</p>
                        <p className="text-base font-bold text-emerald-700 dark:text-emerald-400">{formatVND(field.pricePeak)}</p>
                        <p className="text-[11px] text-emerald-600/70 dark:text-emerald-400/70">/ 30 phút</p>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                        <Users className="w-4 h-4" />
                        {bookingCount} lượt đặt
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-500">ID: {field.id}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="p-5 flex gap-2">
                    <button
                      onClick={() => openEditModal(field)}
                      className="flex-1 px-4 py-2 rounded-lg text-sm font-medium bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-500/20 border border-blue-200/50 dark:border-blue-500/20 transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <Edit3 className="w-4 h-4" />
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(field.id)}
                      className="px-4 py-2 rounded-lg text-sm font-medium bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 border border-red-200/50 dark:border-red-500/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}

            {/* Add New Button */}
            <button
              onClick={openAddModal}
              className="bg-white dark:bg-slate-900 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg flex flex-col items-center justify-center p-6 min-h-[240px] hover:border-emerald-500 hover:bg-emerald-50/20 dark:hover:bg-emerald-500/5 transition-all group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center group-hover:bg-emerald-500/10 transition-all mb-2">
                <Plus className="w-6 h-6 text-slate-400 group-hover:text-emerald-500 transition-colors" />
              </div>
              <span className="font-semibold text-slate-700 dark:text-slate-300 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">Thêm sân mới</span>
            </button>
          </div>

          {/* Empty State */}
          {filteredFields.length === 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-16 text-center">
              <div className="w-12 h-12 rounded-full bg-slate-200/50 dark:bg-slate-800/50 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-6 h-6 text-slate-400 dark:text-slate-600" />
              </div>
              <h3 className="text-slate-900 dark:text-white font-semibold mb-1">Không tìm thấy dữ liệu</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm để xem kết quả.</p>
            </div>
          )}

        </div>

      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-lg max-w-lg w-full overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-50 to-emerald-50/50 dark:from-emerald-500/10 dark:to-emerald-600/5 px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingField ? `Chỉnh sửa: ${editingField.name}` : 'Thêm sân mới'}
              </h3>
              <button
                onClick={() => { setShowModal(false); setEditingField(null) }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Tên sân</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="VD: Sân 7A, Sân Mini 1..."
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Loại sân</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent"
                  >
                    {FIELD_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Trạng thái</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Giá giờ thường (VNĐ)</label>
                  <input
                    type="number"
                    value={form.priceNormal}
                    onChange={(e) => setForm({ ...form, priceNormal: Number(e.target.value) })}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-emerald-700 dark:text-emerald-400">Giá giờ vàng (VNĐ)</label>
                  <input
                    type="number"
                    value={form.pricePeak}
                    onChange={(e) => setForm({ ...form, pricePeak: Number(e.target.value) })}
                    className="w-full px-4 py-2 bg-emerald-50/50 dark:bg-emerald-500/10 border border-emerald-200/50 dark:border-emerald-500/30 rounded-lg text-sm font-semibold text-emerald-700 dark:text-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Mô tả</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Mô tả ngắn về sân bóng..."
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditingField(null) }}
                  className="px-4 py-2 text-sm font-medium rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-medium rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/30 transition-all flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  {editingField ? 'Lưu' : 'Thêm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
