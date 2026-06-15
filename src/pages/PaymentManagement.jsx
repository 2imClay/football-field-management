import { useState, useMemo } from 'react'
import { NavLink } from 'react-router-dom'
import {
  CreditCard,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  DollarSign,
  Check,
  Sun,
  Moon,
  Activity,
  Landmark,
  TrendingUp,
  Users,
  UserCog,
} from 'lucide-react'
import UserMenu from '../components/UserMenu'
import { useApp } from '../context/useApp'
import { formatVND, getSlotRangeStr } from '../context/appUtils'

const PAYMENT_STATUSES = {
  paid: { label: 'Đã thanh toán', icon: CheckCircle2, color: 'emerald', bgClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' },
  partial: { label: 'Đã đặt cọc', icon: Clock, color: 'amber', bgClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' },
  unpaid: { label: 'Chưa thanh toán', icon: AlertTriangle, color: 'red', bgClass: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20' },
}

const NAV_ITEMS = [
  { to: '/', icon: Activity, label: 'Bảng Điều Khiển' },
  { to: '/field-management', icon: Landmark, label: 'Quản Lý Sân Bóng' },
  { to: '/payment-management', icon: CreditCard, label: 'Quản Lý Thanh Toán' },
  { to: '/revenue', icon: TrendingUp, label: 'Báo Cáo Doanh Thu' },
  { to: '/customers', icon: Users, label: 'Quản Lý Khách Hàng' },
  { to: '/account-management', icon: UserCog, label: 'Quản Lý Tài Khoản' },
]

const getDateInputValue = (offsetDays = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function PaymentManagement() {
  const { bookings, fields, updatePaymentStatus, isDarkMode, toggleDarkMode } = useApp()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterDate, setFilterDate] = useState('')
  const [filterField, setFilterField] = useState('all')
  const [sortTime, setSortTime] = useState('asc')
  const todayDate = getDateInputValue()
  const yesterdayDate = getDateInputValue(-1)

  // Filtered bookings
  const filteredBookings = useMemo(() => {
    let result = [...bookings]

    // Apply filters
    if (filterStatus !== 'all') {
      result = result.filter(b => b.paymentStatus === filterStatus)
    }
    if (filterDate) {
      result = result.filter(b => b.date === filterDate)
    }
    if (filterField !== 'all') {
      result = result.filter(b => b.fieldId === filterField)
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase()
      result = result.filter(b =>
        b.customerName.toLowerCase().includes(term) ||
        b.phone.includes(term)
      )
    }

    // Sort by time
    result.sort((a, b) => {
      const timeA = a.startIndex || 0
      const timeB = b.startIndex || 0
      return sortTime === 'asc' ? timeA - timeB : timeB - timeA
    })

    return result
  }, [bookings, filterStatus, filterDate, filterField, searchTerm, sortTime])

  // Stats
  const stats = useMemo(() => {
    const total = bookings.length
    const paid = bookings.filter(b => b.paymentStatus === 'paid').length
    const paidAmount = bookings
      .filter(b => b.paymentStatus === 'paid')
      .reduce((sum, b) => sum + b.price, 0)
    const unpaidAmount = bookings
      .filter(b => b.paymentStatus !== 'paid')
      .reduce((sum, b) => sum + (b.price - (b.deposit || 0)), 0)

    return {
      total,
      paid,
      paidAmount,
      unpaidAmount,
      paidPercent: total > 0 ? Math.round((paid / total) * 100) : 0,
    }
  }, [bookings])

  const handleMarkPaid = (bookingId) => {
    updatePaymentStatus(bookingId, 'paid')
  }

  const getFieldName = (fieldId) => {
    const field = fields.find(f => f.id === fieldId)
    return field ? field.name : 'N/A'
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
                placeholder="Tìm tên khách hàng, SĐT..."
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

            <UserMenu />
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="p-6 space-y-6 flex-1">

          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-950 dark:text-white mb-2">Quản Lý Thanh Toán</h1>
              <p className="text-slate-600 dark:text-slate-400">Theo dõi và quản lý trạng thái thanh toán của tất cả các lịch đặt sân</p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Bookings */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex items-center justify-between hover:shadow-md transition-shadow">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tổng số đơn</p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</h3>
                <p className="text-xs text-slate-500">Tất cả đơn đặt sân</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <CreditCard className="w-6 h-6" />
              </div>
            </div>

            {/* Paid */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex items-center justify-between hover:shadow-md transition-shadow">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Đã thanh toán</p>
                <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.paid}</h3>
                <p className="text-xs text-emerald-600/70 dark:text-emerald-400/70">{stats.paidPercent}% tổng số</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>

            {/* Collected Amount */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex items-center justify-between hover:shadow-md transition-shadow">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-wider">Đã thu được</p>
                <h3 className="text-2xl font-bold text-teal-600 dark:text-teal-400">{formatVND(stats.paidAmount)}</h3>
                <p className="text-xs text-teal-600/70 dark:text-teal-400/70">Doanh thu nhận</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-teal-50 dark:bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>

            {/* Unpaid Amount */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex items-center justify-between hover:shadow-md transition-shadow">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-red-600 dark:text-red-400 uppercase tracking-wider">Chưa thu được</p>
                <h3 className="text-2xl font-bold text-red-600 dark:text-red-400">{formatVND(stats.unpaidAmount)}</h3>
                <p className="text-xs text-red-600/70 dark:text-red-400/70">Số tiền còn lại</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <div className="flex flex-col gap-4">
              {/* Row 1: Status & Date */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Trạng thái thanh toán</label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { value: 'all', label: 'Tất cả' },
                      { value: 'paid', label: '✓ Đã thanh toán' },
                      { value: 'partial', label: '◐ Đã đặt cọc' },
                      { value: 'unpaid', label: '✕ Chưa thanh toán' },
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

                <div className="sm:w-64">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Lọc theo ngày</label>
                  <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {[
                      { label: 'Hôm nay', value: todayDate },
                      { label: 'Hôm qua', value: yesterdayDate },
                    ].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setFilterDate(option.value)}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                          filterDate === option.value
                            ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 2: Field & Sorting */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Lọc theo sân</label>
                  <select
                    value={filterField}
                    onChange={(e) => setFilterField(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  >
                    <option value="all">Tất cả sân</option>
                    {fields.map((field) => (
                      <option key={field.id} value={field.id}>{field.name}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:w-48">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Sắp xếp theo giờ</label>
                  <select
                    value={sortTime}
                    onChange={(e) => setSortTime(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  >
                    <option value="asc">🔼 Trước đến sau</option>
                    <option value="desc">🔽 Sau đến trước</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            {filteredBookings.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                    <tr>
                      <th className="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Khách hàng</th>
                      <th className="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Sân</th>
                      <th className="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Ngày</th>
                      <th className="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Giờ</th>
                      <th className="px-6 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">Tổng tiền</th>
                      <th className="px-6 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">Đặt cọc</th>
                      <th className="px-6 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">Còn lại</th>
                      <th className="px-6 py-3 text-center font-semibold text-slate-700 dark:text-slate-300">Trạng thái</th>
                      <th className="px-6 py-3 text-center font-semibold text-slate-700 dark:text-slate-300">Hành động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredBookings.map((booking) => {
                      const status = PAYMENT_STATUSES[booking.paymentStatus]
                      const StatusIcon = status.icon
                      return (
                        <tr key={booking.id} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                          <td className="px-6 py-4 text-slate-900 dark:text-white font-medium">
                            <div>
                              <p className="font-semibold">{booking.customerName}</p>
                              <p className="text-xs text-slate-500">{booking.phone}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-700 dark:text-slate-300">{getFieldName(booking.fieldId)}</td>
                          <td className="px-6 py-4 text-slate-700 dark:text-slate-300">{booking.date}</td>
                          <td className="px-6 py-4 text-slate-700 dark:text-slate-300">{getSlotRangeStr(booking.startIndex, booking.endIndex)}</td>
                          <td className="px-6 py-4 text-right font-semibold text-slate-900 dark:text-white">{formatVND(booking.price)}</td>
                          <td className="px-6 py-4 text-right text-slate-700 dark:text-slate-300">{formatVND(booking.deposit || 0)}</td>
                          <td className="px-6 py-4 text-right font-semibold text-slate-900 dark:text-white">{formatVND(booking.price - (booking.deposit || 0))}</td>
                          <td className="px-6 py-4 text-center">
                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${status.bgClass}`}>
                              <StatusIcon className="w-3 h-3" />
                              {status.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            {booking.paymentStatus !== 'paid' && (
                              <button
                                onClick={() => handleMarkPaid(booking.id)}
                                className="px-3 py-1.5 text-xs font-medium bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors inline-flex items-center gap-1"
                              >
                                <Check className="w-3 h-3" />
                                Thanh toán
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 text-center">
                <AlertTriangle className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-slate-600 dark:text-slate-400 font-medium">Không có dữ liệu thanh toán</p>
              </div>
            )}
          </div>

          {/* Footer Summary */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Hiển thị</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{filteredBookings.length}</p>
                <p className="text-xs text-slate-500">/  {bookings.length} đơn</p>
              </div>
              <div>
                <p className="text-sm text-emerald-600 dark:text-emerald-400 mb-1">Tổng doanh thu</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{formatVND(filteredBookings.reduce((sum, b) => sum + b.price, 0))}</p>
              </div>
              <div>
                <p className="text-sm text-amber-600 dark:text-amber-400 mb-1">Còn thu</p>
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{formatVND(filteredBookings.reduce((sum, b) => sum + (b.price - (b.deposit || 0)), 0))}</p>
              </div>
            </div>
          </div>

        </div>

      </main>
    </div>
  )
}
