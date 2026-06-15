import { useMemo, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  BadgeCheck,
  CalendarCheck,
  CreditCard,
  KeyRound,
  Landmark,
  Lock,
  Mail,
  Moon,
  Phone,
  Search,
  ShieldCheck,
  Smartphone,
  Sun,
  TrendingUp,
  UserCog,
  Users,
} from 'lucide-react'
import UserMenu from '../components/UserMenu'
import { useApp } from '../context/useApp'

const NAV_ITEMS = [
  { to: '/', icon: Activity, label: 'Bảng Điều Khiển' },
  { to: '/field-management', icon: Landmark, label: 'Quản Lý Sân Bóng' },
  { to: '/payment-management', icon: CreditCard, label: 'Quản Lý Thanh Toán' },
  { to: '/revenue', icon: TrendingUp, label: 'Báo Cáo Doanh Thu' },
  { to: '/customers', icon: Users, label: 'Quản Lý Khách Hàng' },
  { to: '/account-management', icon: UserCog, label: 'Quản Lý Tài Khoản' },
]

const ACCESS_RULES = [
  'Quản lý lịch đặt sân và hủy lịch',
  'Cập nhật trạng thái thanh toán',
  'Xem báo cáo doanh thu và chi phí',
  'Quản lý hồ sơ khách hàng thân thiết',
]

const LOGIN_SESSIONS = [
  { device: 'Chrome trên Windows', location: 'Cầu Giấy, Hà Nội', time: 'Hôm nay, 20:42', active: true },
  { device: 'Safari trên iPhone', location: 'Hà Nội', time: '14/06/2026, 18:05', active: false },
  { device: 'Chrome trên Android', location: 'Hà Nội', time: '12/06/2026, 07:31', active: false },
]

function InfoCard({ icon: Icon, label, value, note }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{note}</p>
    </div>
  )
}

export default function AccountManagement() {
  const { isDarkMode, toggleDarkMode, showToast, bookings, fields } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const activeTab = new URLSearchParams(location.search).get('tab') === 'security' ? 'security' : 'profile'
  const [profile, setProfile] = useState({
    fullName: 'Quản trị viên',
    email: 'admin@sportzone.vn',
    phone: '0912 345 678',
    venue: 'Sân bóng Cầu Giấy',
    role: 'Chủ sân / Admin',
  })

  const accountStats = useMemo(() => {
    const managedBookings = bookings.length
    const paidBookings = bookings.filter((booking) => booking.paymentStatus === 'paid').length
    const activeFields = fields.filter((field) => field.status === 'active').length

    return { managedBookings, paidBookings, activeFields }
  }, [bookings, fields])

  const handleProfileSubmit = (event) => {
    event.preventDefault()
    showToast('Đã cập nhật hồ sơ tài khoản!', 'success')
  }

  const handlePasswordSubmit = (event) => {
    event.preventDefault()
    event.currentTarget.reset()
    showToast('Đã cập nhật mật khẩu mô phỏng!', 'success')
  }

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
                value="Quản lý tài khoản"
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
            <UserMenu />
          </div>
        </header>

        <div className="p-6 space-y-6 flex-1">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-950 dark:text-white mb-2">Quản Lý Tài Khoản</h1>
              <p className="text-slate-600 dark:text-slate-400">Cập nhật hồ sơ quản trị, phân quyền và bảo mật đăng nhập cho hệ thống sân bóng.</p>
            </div>
            <div className="inline-flex rounded-lg bg-white p-1 shadow-sm border border-slate-200 dark:bg-slate-900 dark:border-slate-800 self-start">
              {[
                { value: 'profile', label: 'Hồ sơ' },
                { value: 'security', label: 'Bảo mật' },
              ].map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => navigate(tab.value === 'security' ? '/account-management?tab=security' : '/account-management')}
                  className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                    activeTab === tab.value
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InfoCard icon={Landmark} label="Sân đang quản lý" value={accountStats.activeFields} note={`${fields.length} sân trong hệ thống`} />
            <InfoCard icon={CalendarCheck} label="Lịch đã xử lý" value={accountStats.managedBookings} note="Tất cả lượt đặt hiện có" />
            <InfoCard icon={BadgeCheck} label="Đơn đã thu đủ" value={accountStats.paidBookings} note="Quyền đối soát thanh toán" />
          </div>

          {activeTab === 'profile' ? (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <section className="xl:col-span-2 rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-5">
                  <h2 className="font-bold text-slate-900 dark:text-white">Thông tin quản trị viên</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Những thông tin này hiển thị trong khu vực vận hành và báo cáo.</p>
                </div>

                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="space-y-2">
                      <span className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Họ tên</span>
                      <input
                        value={profile.fullName}
                        onChange={(event) => setProfile({ ...profile, fullName: event.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-800 dark:bg-slate-950"
                      />
                    </label>
                    <label className="space-y-2">
                      <span className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Vai trò</span>
                      <input
                        value={profile.role}
                        onChange={(event) => setProfile({ ...profile, role: event.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-800 dark:bg-slate-950"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="space-y-2">
                      <span className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Email</span>
                      <input
                        type="email"
                        value={profile.email}
                        onChange={(event) => setProfile({ ...profile, email: event.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-800 dark:bg-slate-950"
                      />
                    </label>
                    <label className="space-y-2">
                      <span className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Số điện thoại</span>
                      <input
                        value={profile.phone}
                        onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-800 dark:bg-slate-950"
                      />
                    </label>
                  </div>

                  <label className="space-y-2 block">
                    <span className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Cụm sân phụ trách</span>
                    <input
                      value={profile.venue}
                      onChange={(event) => setProfile({ ...profile, venue: event.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-800 dark:bg-slate-950"
                    />
                  </label>

                  <div className="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
                    <button type="submit" className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-600">
                      Lưu hồ sơ
                    </button>
                  </div>
                </form>
              </section>

              <aside className="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
                <div className="bg-slate-50 p-6 dark:bg-slate-950">
                  <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500 text-2xl font-bold text-white shadow-lg shadow-emerald-500/25">
                    AD
                  </div>
                  <h2 className="text-center font-bold text-slate-900 dark:text-white">{profile.fullName}</h2>
                  <p className="text-center text-sm text-slate-500 dark:text-slate-400">{profile.role}</p>
                </div>
                <div className="p-5 space-y-3 text-sm">
                  <p className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><Mail className="h-4 w-4 text-emerald-500" />{profile.email}</p>
                  <p className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><Phone className="h-4 w-4 text-emerald-500" />{profile.phone}</p>
                  <p className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><Landmark className="h-4 w-4 text-emerald-500" />{profile.venue}</p>
                </div>
              </aside>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <section className="xl:col-span-2 rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-5">
                  <h2 className="font-bold text-slate-900 dark:text-white">Đổi mật khẩu</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Cập nhật mật khẩu định kỳ để bảo vệ dữ liệu đặt sân và thanh toán.</p>
                </div>

                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  {[
                    { label: 'Mật khẩu hiện tại', placeholder: 'Nhập mật khẩu hiện tại' },
                    { label: 'Mật khẩu mới', placeholder: 'Tạo mật khẩu mới' },
                    { label: 'Xác nhận mật khẩu mới', placeholder: 'Nhập lại mật khẩu mới' },
                  ].map((field) => (
                    <label key={field.label} className="space-y-2 block">
                      <span className="block text-sm font-semibold text-slate-700 dark:text-slate-300">{field.label}</span>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="password"
                          required
                          placeholder={field.placeholder}
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-800 dark:bg-slate-950"
                        />
                      </div>
                    </label>
                  ))}

                  <div className="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
                    <button type="submit" className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-600">
                      Cập nhật mật khẩu
                    </button>
                  </div>
                </form>
              </section>

              <aside className="space-y-6">
                <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="mb-4 font-bold text-slate-900 dark:text-white">Quyền truy cập</h2>
                  <div className="space-y-3">
                    {ACCESS_RULES.map((rule) => (
                      <div key={rule} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{rule}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-bold text-slate-900 dark:text-white">Phiên đăng nhập</h2>
                    <KeyRound className="h-5 w-5 text-emerald-500" />
                  </div>
                  <div className="space-y-3">
                    {LOGIN_SESSIONS.map((session) => (
                      <div key={`${session.device}-${session.time}`} className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                        <div className="flex items-start gap-3">
                          <Smartphone className="mt-0.5 h-4 w-4 text-slate-400" />
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">{session.device}</p>
                            <p className="text-xs text-slate-500">{session.location}</p>
                            <p className="text-xs text-slate-400">{session.time}</p>
                          </div>
                          {session.active && (
                            <span className="ml-auto rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">Hiện tại</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
