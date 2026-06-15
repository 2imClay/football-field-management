import { Outlet, NavLink } from 'react-router-dom'
import {
  Activity,
  Landmark,
  TrendingUp,
  Users,
  Sun,
  Moon,
  CreditCard,
} from 'lucide-react'
import { useApp } from '../context/useApp'

const NAV_ITEMS = [
  { to: '/', icon: Activity, label: 'Bảng Điều Khiển' },
  { to: '/field-management', icon: Landmark, label: 'Quản Lý Sân Bóng' },
  { to: '/payment-management', icon: CreditCard, label: 'Quản Lý Thanh Toán' },
  { to: '/revenue', icon: TrendingUp, label: 'Báo Cáo Doanh Thu' },
  { to: '/customers', icon: Users, label: 'Quản Lý Khách Hàng' },
]

export default function Layout() {
  const { isDarkMode, toggleDarkMode } = useApp()

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col md:flex-row font-sans antialiased selection:bg-emerald-500 selection:text-white transition-colors duration-300">

      {/* --- SIDEBAR NAVIGATION --- */}
      <aside className="w-full md:w-64 bg-white dark:bg-slate-900 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between z-10 shrink-0">
        <div>
          {/* Logo Brand */}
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

        {/* Footer Sidebar */}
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
            {/* Placeholder for page-specific search / breadcrumbs */}
          </div>

          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
              title={isDarkMode ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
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
          <Outlet />
        </div>

      </main>
    </div>
  )
}
