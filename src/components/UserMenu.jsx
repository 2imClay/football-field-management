import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Settings, UserRound } from 'lucide-react'
import { useApp } from '../context/useApp'

export default function UserMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)
  const navigate = useNavigate()
  const { showToast } = useApp()

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    setIsOpen(false)
    showToast('Đã đăng xuất khỏi hệ thống!', 'success')
    navigate('/login')
  }

  return (
    <div ref={menuRef} className="relative pl-3 border-l border-slate-200 dark:border-slate-800">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="flex items-center gap-3 rounded-xl px-1.5 py-1 transition hover:bg-slate-100 dark:hover:bg-slate-800"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        title="Tài khoản quản trị"
      >
        <span className="w-9 h-9 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center text-sm shadow">
          AD
        </span>
        <span className="hidden lg:block text-left">
          <span className="block text-sm font-semibold text-slate-900 dark:text-white leading-none">Quản trị viên</span>
          <span className="block text-xs text-slate-400 mt-1">Sân bóng Cầu Giấy</span>
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30">
          <div className="bg-slate-50 px-4 py-3 dark:bg-slate-950">
            <p className="text-sm font-bold text-slate-900 dark:text-white">Quản trị viên</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">admin@sportzone.vn</p>
          </div>

          <div className="p-2">
            <Link
              to="/account-management"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <UserRound className="h-4 w-4 text-emerald-500" />
              Quản lý tài khoản
            </Link>
            <Link
              to="/account-management?tab=security"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Settings className="h-4 w-4 text-slate-400" />
              Bảo mật & phiên đăng nhập
            </Link>
          </div>

          <div className="border-t border-slate-200 p-2 dark:border-slate-800">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
            >
              <LogOut className="h-4 w-4" />
              Đăng xuất
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
