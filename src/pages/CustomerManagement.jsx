import { useMemo, useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Activity,
  CalendarCheck,
  CreditCard,
  Landmark,
  Mail,
  Moon,
  Phone,
  Search,
  Star,
  Sun,
  TrendingUp,
  UserRound,
  Users,
} from 'lucide-react'
import { useApp } from '../context/useApp'
import { formatVND, getSlotRangeStr } from '../context/appUtils'

const NAV_ITEMS = [
  { to: '/', icon: Activity, label: 'Bảng Điều Khiển' },
  { to: '/field-management', icon: Landmark, label: 'Quản Lý Sân Bóng' },
  { to: '/payment-management', icon: CreditCard, label: 'Quản Lý Thanh Toán' },
  { to: '/revenue', icon: TrendingUp, label: 'Báo Cáo Doanh Thu' },
  { to: '/customers', icon: Users, label: 'Quản Lý Khách Hàng' },
]

const RANK_OPTIONS = ['VIP', 'Thân thiết', 'Mới']

function StatCard({ label, value, note, icon: Icon }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex items-center justify-between hover:shadow-md transition-shadow">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{value}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">{note}</p>
      </div>
      <div className="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
        <Icon className="w-6 h-6" />
      </div>
    </div>
  )
}

const getRankMeta = (label) => {
  if (label === 'VIP') {
    return { label, className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' }
  }
  if (label === 'Thân thiết') {
    return { label, className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20' }
  }
  return { label: 'Mới', className: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700' }
}

const getCustomerRank = (bookingCount, totalSpent) => {
  if (bookingCount >= 4 || totalSpent >= 2000000) return getRankMeta('VIP')
  if (bookingCount >= 2) return getRankMeta('Thân thiết')
  return getRankMeta('Mới')
}

export default function CustomerManagement() {
  const { bookings, fields, isDarkMode, toggleDarkMode } = useApp()
  const [searchTerm, setSearchTerm] = useState('')
  const [rankFilter, setRankFilter] = useState('all')
  const [selectedPhone, setSelectedPhone] = useState(null)
  const [rankOverrides, setRankOverrides] = useState({})

  const customers = useMemo(() => {
    const customerMap = new Map()

    bookings.forEach((booking) => {
      const key = booking.phone
      const current = customerMap.get(key) || {
        phone: booking.phone,
        name: booking.customerName,
        bookings: [],
        totalSpent: 0,
        depositTotal: 0,
        paidCount: 0,
        latestDate: booking.date,
      }

      const totalSpent = current.totalSpent + booking.price
      const depositTotal = current.depositTotal + (booking.deposit || 0)
      const paidCount = current.paidCount + (booking.paymentStatus === 'paid' ? 1 : 0)
      const latestDate = booking.date > current.latestDate ? booking.date : current.latestDate

      customerMap.set(key, {
        ...current,
        name: booking.customerName,
        bookings: [...current.bookings, booking],
        totalSpent,
        depositTotal,
        paidCount,
        latestDate,
      })
    })

    return Array.from(customerMap.values())
      .map((customer) => ({
        ...customer,
        bookingCount: customer.bookings.length,
        rank: rankOverrides[customer.phone]
          ? getRankMeta(rankOverrides[customer.phone])
          : getCustomerRank(customer.bookings.length, customer.totalSpent),
        autoRank: getCustomerRank(customer.bookings.length, customer.totalSpent),
      }))
      .sort((a, b) => b.totalSpent - a.totalSpent)
  }, [bookings, rankOverrides])

  const filteredCustomers = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase()
    return customers.filter((customer) => {
      const matchesSearch = !keyword || customer.name.toLowerCase().includes(keyword) || customer.phone.includes(keyword)
      const matchesRank = rankFilter === 'all' || customer.rank.label === rankFilter
      return matchesSearch && matchesRank
    })
  }, [customers, rankFilter, searchTerm])

  const selectedCustomer = useMemo(() => {
    return customers.find(customer => customer.phone === selectedPhone) || filteredCustomers[0] || null
  }, [customers, filteredCustomers, selectedPhone])

  const stats = useMemo(() => {
    const totalSpent = customers.reduce((sum, customer) => sum + customer.totalSpent, 0)
    const vipCount = customers.filter(customer => customer.rank.label === 'VIP').length
    const repeatCount = customers.filter(customer => customer.bookingCount >= 2).length
    return {
      totalCustomers: customers.length,
      totalSpent,
      vipCount,
      repeatRate: customers.length ? Math.round((repeatCount / customers.length) * 100) : 0,
    }
  }, [customers])

  const getFieldName = (fieldId) => fields.find(field => field.id === fieldId)?.name || 'N/A'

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
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm khách hàng, SĐT..."
                className="w-full pl-9 pr-4 py-1.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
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
              <h1 className="text-3xl font-bold text-slate-950 dark:text-white mb-2">Quản Lý Khách Hàng</h1>
              <p className="text-slate-600 dark:text-slate-400">Theo dõi hồ sơ khách, lịch sử đặt sân và giá trị khách hàng từ dữ liệu booking.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {['all', ...RANK_OPTIONS].map((rank) => (
                <button
                  key={rank}
                  onClick={() => setRankFilter(rank)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    rankFilter === rank
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {rank === 'all' ? 'Tất cả' : rank}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="Tổng khách hàng" value={stats.totalCustomers} note="Gộp theo số điện thoại" icon={Users} />
            <StatCard label="Tổng giá trị" value={formatVND(stats.totalSpent)} note="Doanh thu từ khách hàng" icon={CreditCard} />
            <StatCard label="Khách VIP" value={stats.vipCount} note="Nhiều lượt hoặc giá trị cao" icon={Star} />
            <StatCard label="Tỷ lệ quay lại" value={`${stats.repeatRate}%`} note="Khách đặt từ 2 lần trở lên" icon={CalendarCheck} />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <section className="xl:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-900 dark:text-white">Danh sách khách hàng</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Sắp xếp theo tổng chi tiêu.</p>
                </div>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">{filteredCustomers.length} khách</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-5 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Khách hàng</th>
                      <th className="px-5 py-3 text-center font-semibold text-slate-700 dark:text-slate-300">Phân hạng</th>
                      <th className="px-5 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">Lượt đặt</th>
                      <th className="px-5 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">Tổng chi tiêu</th>
                      <th className="px-5 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Lần gần nhất</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredCustomers.map((customer) => (
                      <tr
                        key={customer.phone}
                        onClick={() => setSelectedPhone(customer.phone)}
                        className={`cursor-pointer transition-colors ${
                          selectedCustomer?.phone === customer.phone
                            ? 'bg-emerald-500/5'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center">
                              {customer.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">{customer.name}</p>
                              <p className="text-xs text-slate-500 flex items-center gap-1"><Phone className="w-3 h-3" />{customer.phone}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold border ${customer.rank.className}`}>{customer.rank.label}</span>
                        </td>
                        <td className="px-5 py-4 text-right font-semibold text-slate-700 dark:text-slate-300">{customer.bookingCount}</td>
                        <td className="px-5 py-4 text-right font-bold text-emerald-600 dark:text-emerald-400">{formatVND(customer.totalSpent)}</td>
                        <td className="px-5 py-4 text-slate-600 dark:text-slate-400">{customer.latestDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <aside className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm overflow-hidden">
              {selectedCustomer ? (
                <>
                  <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center text-lg">
                        {selectedCustomer.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h2 className="font-bold text-slate-900 dark:text-white">{selectedCustomer.name}</h2>
                        <p className="text-sm text-slate-500">{selectedCustomer.rank.label}</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-5 space-y-5">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                        <p className="text-xs text-slate-500 mb-1">Tổng đặt</p>
                        <p className="text-xl font-bold text-slate-900 dark:text-white">{selectedCustomer.bookingCount}</p>
                      </div>
                      <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                        <p className="text-xs text-slate-500 mb-1">Đã trả đủ</p>
                        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{selectedCustomer.paidCount}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><Phone className="w-4 h-4 text-emerald-500" />{selectedCustomer.phone}</p>
                      <p className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><Mail className="w-4 h-4 text-emerald-500" />Chưa có email</p>
                      <p className="font-bold text-emerald-600 dark:text-emerald-400">{formatVND(selectedCustomer.totalSpent)}</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white">Phân hạng khách hàng</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Tự động: {selectedCustomer.autoRank.label}. Có thể chỉnh tay để chăm sóc khách tốt hơn.</p>
                      </div>
                      <select
                        value={selectedCustomer.rank.label}
                        onChange={(event) => {
                          const nextRank = event.target.value
                          setRankOverrides((current) => ({
                            ...current,
                            [selectedCustomer.phone]: nextRank,
                          }))
                        }}
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        {RANK_OPTIONS.map((rank) => (
                          <option key={rank} value={rank}>{rank}</option>
                        ))}
                      </select>
                      {rankOverrides[selectedCustomer.phone] && (
                        <button
                          type="button"
                          onClick={() => {
                            setRankOverrides((current) => {
                              const next = { ...current }
                              delete next[selectedCustomer.phone]
                              return next
                            })
                          }}
                          className="text-xs font-semibold text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors"
                        >
                          Dùng lại phân hạng tự động
                        </button>
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Lịch sử gần đây</h3>
                      <div className="space-y-3 max-h-[360px] overflow-y-auto custom-scrollbar pr-1">
                        {selectedCustomer.bookings
                          .slice()
                          .sort((a, b) => b.date.localeCompare(a.date))
                          .map((booking) => (
                            <div key={booking.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-950">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <p className="font-semibold text-slate-900 dark:text-white">{getFieldName(booking.fieldId)}</p>
                                <span className="text-xs text-slate-500">{booking.date}</span>
                              </div>
                              <p className="text-xs text-slate-500 mb-2">{getSlotRangeStr(booking.startIndex, booking.endIndex)}</p>
                              <div className="flex items-center justify-between text-xs font-semibold">
                                <span className="text-emerald-600 dark:text-emerald-400">{formatVND(booking.price)}</span>
                                <span className="text-slate-500">{booking.paymentStatus === 'paid' ? 'Đã thanh toán' : booking.paymentStatus === 'partial' ? 'Đã cọc' : 'Chưa thanh toán'}</span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-12 text-center">
                  <UserRound className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-600 dark:text-slate-400 font-medium">Không có khách hàng phù hợp</p>
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>
    </div>
  )
}
