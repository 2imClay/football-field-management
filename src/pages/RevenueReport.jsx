import { useMemo, useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Activity,
  ArrowUpRight,
  Calculator,
  CalendarDays,
  CreditCard,
  DollarSign,
  Landmark,
  Moon,
  Plus,
  ReceiptText,
  Search,
  Sun,
  TrendingUp,
  Trash2,
  Users,
} from 'lucide-react'
import { useApp } from '../context/useApp'
import { formatVND, TOTAL_SLOTS } from '../context/appUtils'

const NAV_ITEMS = [
  { to: '/', icon: Activity, label: 'Bảng Điều Khiển' },
  { to: '/field-management', icon: Landmark, label: 'Quản Lý Sân Bóng' },
  { to: '/payment-management', icon: CreditCard, label: 'Quản Lý Thanh Toán' },
  { to: '/revenue', icon: TrendingUp, label: 'Báo Cáo Doanh Thu' },
  { to: '/customers', icon: Users, label: 'Quản Lý Khách Hàng' },
]

const FILTERS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'paid', label: 'Đã thanh toán' },
  { value: 'partial', label: 'Đã cọc' },
  { value: 'unpaid', label: 'Chưa thanh toán' },
]

const DEFAULT_EXPENSES = [
  { id: 'e1', name: 'Tiền điện chiếu sáng', amount: 1800000, date: '2026-06-12' },
  { id: 'e2', name: 'Bảo trì mặt sân', amount: 2500000, date: '2026-06-10' },
  { id: 'e3', name: 'Lương nhân viên ca tối', amount: 3200000, date: '2026-06-01' },
]

const getMonthKey = (date) => date.slice(0, 7)
const getYearKey = (date) => date.slice(0, 4)

const matchesPeriod = (date, mode, selectedMonth, selectedYear) => {
  if (mode === 'month') return getMonthKey(date) === selectedMonth
  if (mode === 'year') return getYearKey(date) === selectedYear
  return true
}

const shortCurrency = (value) => {
  if (value >= 1000000) return `${(value / 1000000).toFixed(value % 1000000 === 0 ? 0 : 1)}tr`
  if (value >= 1000) return `${Math.round(value / 1000)}k`
  return `${value}`
}

function StatCard({ label, value, note, icon: Icon, tone = 'emerald' }) {
  const toneClass = {
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
  }[tone]

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex items-center justify-between hover:shadow-md transition-shadow">
      <div className="space-y-1 min-w-0">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white truncate">{value}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">{note}</p>
      </div>
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${toneClass}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  )
}

function LineChart({ data }) {
  const width = 760
  const height = 240
  const padding = 28
  const maxValue = Math.max(...data.map(item => item.revenue), 1)
  const points = data.map((item, index) => {
    const x = data.length === 1 ? width / 2 : padding + (index * (width - padding * 2)) / (data.length - 1)
    const y = height - padding - (item.revenue / maxValue) * (height - padding * 2)
    return { ...item, x, y }
  })
  const path = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
  const area = `${path} L ${points.at(-1)?.x ?? padding} ${height - padding} L ${points[0]?.x ?? padding} ${height - padding} Z`

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[640px] w-full h-72">
        <defs>
          <linearGradient id="revenueFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
          const y = padding + tick * (height - padding * 2)
          return (
            <g key={tick}>
              <line x1={padding} x2={width - padding} y1={y} y2={y} className="stroke-slate-200 dark:stroke-slate-800" strokeDasharray="4 6" />
              <text x={padding} y={y - 6} className="fill-slate-400 text-[10px]">{shortCurrency(maxValue * (1 - tick))}</text>
            </g>
          )
        })}
        <path d={area} fill="url(#revenueFill)" />
        <path d={path} fill="none" stroke="#10b981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point) => (
          <g key={point.date}>
            <circle cx={point.x} cy={point.y} r="5" fill="#10b981" className="stroke-white dark:stroke-slate-950" strokeWidth="3" />
            <text x={point.x} y={height - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">{point.label}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}

function BarChart({ data }) {
  const maxValue = Math.max(...data.map(item => item.revenue), 1)

  return (
    <div className="space-y-4">
      {data.map((item) => (
        <div key={item.fieldId} className="space-y-2">
          <div className="flex items-center justify-between gap-3 text-sm">
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">{item.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{item.bookings} lượt đặt</p>
            </div>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatVND(item.revenue)}</span>
          </div>
          <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.max(6, (item.revenue / maxValue) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function RevenueReport() {
  const { bookings, fields, isDarkMode, toggleDarkMode } = useApp()
  const [statusFilter, setStatusFilter] = useState('all')
  const [periodMode, setPeriodMode] = useState('all')
  const [selectedMonth, setSelectedMonth] = useState('2026-06')
  const [selectedYear, setSelectedYear] = useState('2026')
  const [expenses, setExpenses] = useState(DEFAULT_EXPENSES)
  const [expenseName, setExpenseName] = useState('')
  const [expenseAmount, setExpenseAmount] = useState('')
  const [expenseDate, setExpenseDate] = useState('2026-06-12')

  const periodOptions = useMemo(() => {
    const dates = [
      ...bookings.map(booking => booking.date),
      ...expenses.map(expense => expense.date),
    ]
    return {
      months: Array.from(new Set(dates.map(getMonthKey))).sort().reverse(),
      years: Array.from(new Set(dates.map(getYearKey))).sort().reverse(),
    }
  }, [bookings, expenses])

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const matchesStatus = statusFilter === 'all' || booking.paymentStatus === statusFilter
      return matchesStatus && matchesPeriod(booking.date, periodMode, selectedMonth, selectedYear)
    })
  }, [bookings, periodMode, selectedMonth, selectedYear, statusFilter])

  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => matchesPeriod(expense.date, periodMode, selectedMonth, selectedYear))
  }, [expenses, periodMode, selectedMonth, selectedYear])

  const handleAddExpense = (event) => {
    event.preventDefault()
    const trimmedName = expenseName.trim()
    const amount = Number(expenseAmount)
    if (!trimmedName || !amount || amount <= 0) return

    setExpenses((current) => [
      {
        id: `expense_${Date.now()}`,
        name: trimmedName,
        amount,
        date: expenseDate,
      },
      ...current,
    ])
    setExpenseName('')
    setExpenseAmount('')
  }

  const report = useMemo(() => {
    const dateMap = new Map()
    const uniqueDates = new Set()
    let totalRevenue = 0
    let collectedRevenue = 0
    let receivableRevenue = 0
    let bookedSlots = 0

    filteredBookings.forEach((booking) => {
      uniqueDates.add(booking.date)
      totalRevenue += booking.price
      bookedSlots += booking.endIndex - booking.startIndex + 1

      if (booking.paymentStatus === 'paid') {
        collectedRevenue += booking.price
      } else {
        collectedRevenue += booking.deposit || 0
        receivableRevenue += booking.price - (booking.deposit || 0)
      }

      const current = dateMap.get(booking.date) || { date: booking.date, revenue: 0, bookings: 0 }
      dateMap.set(booking.date, {
        ...current,
        revenue: current.revenue + booking.price,
        bookings: current.bookings + 1,
      })
    })

    const dailyRevenue = Array.from(dateMap.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(item => ({ ...item, label: item.date.slice(5) }))

    const fieldRevenue = fields.map((field) => {
      const fieldBookings = filteredBookings.filter(booking => booking.fieldId === field.id)
      return {
        fieldId: field.id,
        name: field.name,
        bookings: fieldBookings.length,
        revenue: fieldBookings.reduce((sum, booking) => sum + booking.price, 0),
      }
    }).sort((a, b) => b.revenue - a.revenue)

    const occupancyBase = Math.max(fields.length * TOTAL_SLOTS * Math.max(uniqueDates.size, 1), 1)
    const totalExpense = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0)
    const profit = totalRevenue - totalExpense
    const profitMargin = totalRevenue > 0 ? Math.round((profit / totalRevenue) * 100) : 0

    return {
      totalRevenue,
      collectedRevenue,
      receivableRevenue,
      totalExpense,
      profit,
      profitMargin,
      bookingCount: filteredBookings.length,
      averageOrder: filteredBookings.length ? Math.round(totalRevenue / filteredBookings.length) : 0,
      occupancyRate: Math.round((bookedSlots / occupancyBase) * 100),
      dailyRevenue,
      fieldRevenue,
      topField: fieldRevenue[0],
    }
  }, [filteredBookings, filteredExpenses, fields])

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col md:flex-row font-sans antialiased selection:bg-emerald-500 selection:text-white transition-colors duration-300">
      <aside className="w-full md:w-64 bg-white dark:bg-slate-900 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between z-10 shrink-0">
        <div>
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white font-bold text-xl">⚽</div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-tight text-slate-900 dark:text-white">SportZone Pro</h1>
              <span className="text-xs font-semibold text-emerald-500 dark:text-emerald-400">Hệ Thống Quản Lý</span>
            </div>
          </div>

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

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-400 dark:text-slate-500">
          <p>© 2026 SportZone Inc.</p>
          <p className="mt-1">Phiên bản Admin v2.4.0</p>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative w-full max-w-xs hidden sm:block">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                readOnly
                value="Báo cáo doanh thu"
                className="w-full pl-9 pr-4 py-1.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
              title={isDarkMode ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
            </button>
            <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-800">
              <div className="w-9 h-9 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center text-sm shadow">AD</div>
              <div className="hidden lg:block text-left">
                <p className="text-sm font-semibold text-slate-900 dark:text-white leading-none">Quản trị viên</p>
                <span className="text-xs text-slate-400">Sân bóng Cầu Giấy</span>
              </div>
            </div>
          </div>
        </header>

        <div className="p-6 space-y-6 flex-1">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-950 dark:text-white mb-2">Báo Cáo Doanh Thu</h1>
              <p className="text-slate-600 dark:text-slate-400">Theo dõi doanh thu, dòng tiền đã thu và hiệu suất từng sân theo dữ liệu đặt sân hiện có.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setStatusFilter(filter.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    statusFilter === filter.value
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Kỳ báo cáo</label>
                <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                  {[
                    { value: 'month', label: 'Tháng' },
                    { value: 'year', label: 'Năm' },
                    { value: 'all', label: 'Tất cả' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPeriodMode(option.value)}
                      className={`flex-1 px-3 py-2 rounded-md text-sm font-semibold transition-all ${
                        periodMode === option.value
                          ? 'bg-white dark:bg-slate-950 text-emerald-600 dark:text-emerald-400 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Chọn tháng</label>
                <select
                  value={selectedMonth}
                  onChange={(event) => setSelectedMonth(event.target.value)}
                  disabled={periodMode !== 'month'}
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {periodOptions.months.map((month) => (
                    <option key={month} value={month}>{month}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Chọn năm</label>
                <select
                  value={selectedYear}
                  onChange={(event) => setSelectedYear(event.target.value)}
                  disabled={periodMode !== 'year'}
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {periodOptions.years.map((year) => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Lãi / lỗ kỳ này</p>
                <p className={`text-2xl font-bold ${report.profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>{formatVND(report.profit)}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Biên lợi nhuận {report.profitMargin}%</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="Tổng doanh thu" value={formatVND(report.totalRevenue)} note={`${report.bookingCount} đơn trong bộ lọc`} icon={TrendingUp} />
            <StatCard label="Tổng chi phí" value={formatVND(report.totalExpense)} note={`${filteredExpenses.length} khoản chi`} icon={ReceiptText} tone="rose" />
            <StatCard label="Đã thu" value={formatVND(report.collectedRevenue)} note="Gồm đơn đã trả và tiền cọc" icon={DollarSign} tone="blue" />
            <StatCard label="Tỷ lệ lấp đầy" value={`${report.occupancyRate}%`} note={`Đơn trung bình ${formatVND(report.averageOrder)}`} icon={CalendarDays} tone="amber" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <section className="xl:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm">
              <div className="mb-4">
                <h2 className="font-bold text-slate-900 dark:text-white">Nhập chi phí</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Ghi nhận phí vận hành để tính báo cáo lời/lỗ.</p>
              </div>
              <form onSubmit={handleAddExpense} className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Tên phí</label>
                  <input
                    type="text"
                    value={expenseName}
                    onChange={(event) => setExpenseName(event.target.value)}
                    placeholder="VD: Tiền điện, bảo trì..."
                    className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Số tiền</label>
                    <input
                      type="number"
                      min="0"
                      value={expenseAmount}
                      onChange={(event) => setExpenseAmount(event.target.value)}
                      placeholder="0"
                      className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Ngày ghi nhận</label>
                    <input
                      type="date"
                      value={expenseDate}
                      onChange={(event) => setExpenseDate(event.target.value)}
                      className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 transition-all inline-flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Thêm chi phí
                </button>
              </form>
            </section>

            <section className="xl:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="font-bold text-slate-900 dark:text-white">Báo cáo lời/lỗ</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Tổng hợp theo kỳ đang chọn.</p>
                </div>
                <Calculator className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Doanh thu</p>
                  <p className="text-xl font-bold text-slate-900 dark:text-white">{formatVND(report.totalRevenue)}</p>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Chi phí</p>
                  <p className="text-xl font-bold text-red-600 dark:text-red-400">{formatVND(report.totalExpense)}</p>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Kết quả</p>
                  <p className={`text-xl font-bold ${report.profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>{formatVND(report.profit)}</p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {filteredExpenses.length > 0 ? filteredExpenses.map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{expense.name}</p>
                      <p className="text-xs text-slate-500">{expense.date}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-red-600 dark:text-red-400">{formatVND(expense.amount)}</span>
                      <button
                        type="button"
                        onClick={() => setExpenses((current) => current.filter(item => item.id !== expense.id))}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                        title="Xóa chi phí"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )) : (
                  <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500">
                    Chưa có chi phí trong kỳ báo cáo này.
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <section className="xl:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="font-bold text-slate-900 dark:text-white">Xu hướng doanh thu theo ngày</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Biểu đồ đường tổng hợp từ các lịch đặt sân.</p>
                </div>
                <ArrowUpRight className="w-5 h-5 text-emerald-500" />
              </div>
              <LineChart data={report.dailyRevenue.length ? report.dailyRevenue : [{ date: 'N/A', label: 'N/A', revenue: 0, bookings: 0 }]} />
            </section>

            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm">
              <div className="mb-5">
                <h2 className="font-bold text-slate-900 dark:text-white">Doanh thu theo sân</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Sân có doanh thu cao nhất: {report.topField?.name || 'N/A'}.</p>
              </div>
              <BarChart data={report.fieldRevenue} />
            </section>
          </div>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">Chi tiết doanh thu</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Danh sách đặt sân dùng để đối soát báo cáo.</p>
              </div>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">{filteredBookings.length} dòng</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-5 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Ngày</th>
                    <th className="px-5 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Khách hàng</th>
                    <th className="px-5 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Sân</th>
                    <th className="px-5 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">Doanh thu</th>
                    <th className="px-5 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">Đã thu</th>
                    <th className="px-5 py-3 text-center font-semibold text-slate-700 dark:text-slate-300">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredBookings.map((booking) => {
                    const field = fields.find(item => item.id === booking.fieldId)
                    const collected = booking.paymentStatus === 'paid' ? booking.price : booking.deposit || 0
                    return (
                      <tr key={booking.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                        <td className="px-5 py-4 text-slate-600 dark:text-slate-400">{booking.date}</td>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900 dark:text-white">{booking.customerName}</p>
                          <p className="text-xs text-slate-500">{booking.phone}</p>
                        </td>
                        <td className="px-5 py-4 text-slate-700 dark:text-slate-300">{field?.name || 'N/A'}</td>
                        <td className="px-5 py-4 text-right font-bold text-slate-900 dark:text-white">{formatVND(booking.price)}</td>
                        <td className="px-5 py-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">{formatVND(collected)}</td>
                        <td className="px-5 py-4 text-center">
                          <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {booking.paymentStatus === 'paid' ? 'Đã thanh toán' : booking.paymentStatus === 'partial' ? 'Đã cọc' : 'Chưa thanh toán'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
