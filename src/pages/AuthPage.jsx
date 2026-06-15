import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  Phone,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  User,
} from 'lucide-react'
import heroImage from '../assets/hero.png'
import { useApp } from '../context/useApp'

const AUTH_CONFIG = {
  login: {
    eyebrow: 'Chào mừng quay lại',
    title: 'Đăng nhập SportZone Pro',
    subtitle: 'Vào hệ thống để theo dõi lịch sân, thanh toán và hiệu suất vận hành trong ngày.',
    submitLabel: 'Đăng nhập',
    helperText: 'Chưa có tài khoản?',
    helperLink: '/register',
    helperLabel: 'Đăng ký ngay',
    toast: 'Đăng nhập mô phỏng thành công!',
  },
  register: {
    eyebrow: 'Khởi tạo đội vận hành',
    title: 'Đăng ký tài khoản mới',
    subtitle: 'Thiết lập tài khoản quản trị cho cụm sân bóng với trải nghiệm nhanh, rõ và an toàn.',
    submitLabel: 'Tạo tài khoản',
    helperText: 'Đã có tài khoản?',
    helperLink: '/login',
    helperLabel: 'Đăng nhập',
    toast: 'Tạo tài khoản mô phỏng thành công!',
  },
  forgot: {
    eyebrow: 'Lấy lại quyền truy cập',
    title: 'Quên mật khẩu',
    subtitle: 'Nhập email quản trị để nhận liên kết đặt lại mật khẩu và quay lại ca trực thật nhanh.',
    submitLabel: 'Gửi liên kết',
    helperText: 'Đã nhớ mật khẩu?',
    helperLink: '/login',
    helperLabel: 'Quay lại đăng nhập',
    toast: 'Đã gửi liên kết đặt lại mật khẩu mô phỏng!',
  },
}

const MODE_BY_PATH = {
  '/login': 'login',
  '/dang-nhap': 'login',
  '/register': 'register',
  '/dang-ky': 'register',
  '/forgot-password': 'forgot',
  '/quen-mat-khau': 'forgot',
}

const MATCH_NOTES = [
  { label: 'Lịch sân hôm nay', value: '32 khung giờ', icon: CalendarCheck },
  { label: 'Kiểm soát truy cập', value: 'Bảo vệ phiên', icon: ShieldCheck },
  { label: 'Hiệu suất ca tối', value: '+18%', icon: Activity },
]

function FieldLines() {
  return (
    <div className="pointer-events-none absolute inset-6 rounded-[28px] border border-white/20 auth-field-lines">
      <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-white/15" />
      <div className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15" />
      <div className="absolute left-0 top-1/2 h-36 w-20 -translate-y-1/2 rounded-r-full border border-l-0 border-white/15" />
      <div className="absolute right-0 top-1/2 h-36 w-20 -translate-y-1/2 rounded-l-full border border-r-0 border-white/15" />
    </div>
  )
}

function InputShell({ icon: Icon, label, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</span>
      <div className="relative group">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 transition-colors group-focus-within:text-emerald-500">
          <Icon className="h-4 w-4" />
        </span>
        {children}
      </div>
    </label>
  )
}

function ThemeToggle({ isDarkMode, onToggle, variant = 'solid' }) {
  const isGlass = variant === 'glass'

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDarkMode ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
      title={isDarkMode ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
      className={
        isGlass
          ? 'rounded-xl border border-white/20 bg-white/15 p-2.5 text-white shadow-lg backdrop-blur transition hover:bg-white/25'
          : 'rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 shadow-sm transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800'
      }
    >
      {isDarkMode ? (
        <Sun className="h-5 w-5 text-amber-300" />
      ) : (
        <Moon className={isGlass ? 'h-5 w-5 text-white' : 'h-5 w-5 text-indigo-600'} />
      )}
    </button>
  )
}

export default function AuthPage() {
  const { isDarkMode, toggleDarkMode, showToast } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)

  const mode = MODE_BY_PATH[location.pathname] ?? 'login'
  const config = AUTH_CONFIG[mode]

  const activeTabClasses = (tabMode) =>
    mode === tabMode
      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800'

  const passwordPlaceholder = useMemo(() => {
    if (mode === 'register') return 'Tạo mật khẩu mạnh'
    return 'Nhập mật khẩu'
  }, [mode])

  const handleSubmit = (event) => {
    event.preventDefault()
    showToast(config.toast, 'success')
    if (mode !== 'forgot') {
      navigate('/')
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-slate-50 text-slate-900 selection:bg-emerald-500 selection:text-white dark:bg-slate-950 dark:text-white">
      <div className="relative min-h-screen">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.16),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.14),transparent_30%)]" />
        <div className="relative mx-auto grid min-h-screen w-full max-w-7xl grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="relative hidden min-h-screen overflow-hidden border-r border-emerald-200/40 bg-emerald-700 lg:block dark:border-white/10 dark:bg-slate-950">
            <img
              src={heroImage}
              alt="Sân bóng SportZone Pro"
              className="absolute inset-0 h-full w-full object-cover opacity-45 dark:opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/82 via-emerald-800/68 to-sky-900/62 dark:from-slate-950 dark:via-slate-950/76 dark:to-emerald-950/70" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_24%,rgba(255,255,255,0.2),transparent_22%),radial-gradient(circle_at_82%_18%,rgba(16,185,129,0.24),transparent_26%)] dark:bg-none" />
            <FieldLines />

            <div className="absolute left-10 right-10 top-8 z-10 flex items-center">
              <Link to="/" className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-xl font-bold text-white shadow-lg shadow-emerald-500/25">
                  ⚽
                </span>
                <span>
                  <span className="block text-lg font-bold leading-tight text-white">SportZone Pro</span>
                  <span className="block text-xs font-semibold text-emerald-300">Hệ Thống Quản Lý</span>
                </span>
              </Link>
            </div>

            <div className="relative z-10 flex min-h-screen flex-col justify-end px-10 pb-10 pt-28">
              <div className="auth-float mb-8 max-w-xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3 py-1 text-xs font-bold uppercase text-emerald-200 backdrop-blur">
                  <Sparkles className="h-3.5 w-3.5" />
                  Sẵn sàng cho giờ bóng lăn
                </div>
                <h1 className="text-5xl font-bold leading-[1.04] text-white">
                  Quản lý sân bóng mượt mà từ lượt đăng nhập đầu tiên.
                </h1>
                <p className="mt-4 max-w-lg text-base leading-7 text-slate-200">
                  Giao diện bảo mật, nhanh và tập trung cho đội vận hành theo dõi lịch sân, ca tối và khách đặt sân.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {MATCH_NOTES.map((item, index) => (
                  <div
                    key={item.label}
                    className="auth-rise rounded-lg border border-white/10 bg-white/10 p-4 text-white shadow-2xl backdrop-blur"
                    style={{ animationDelay: `${index * 120}ms` }}
                  >
                    <item.icon className="mb-3 h-5 w-5 text-emerald-300" />
                    <p className="text-xs text-slate-300">{item.label}</p>
                    <p className="mt-1 text-lg font-bold">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="auth-ball absolute left-[14%] top-[28%] z-10 flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/15 text-3xl shadow-2xl backdrop-blur">
              ⚽
            </div>
          </section>

          <section className="relative flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
            <div className="absolute left-4 right-4 top-4 flex items-center justify-between lg:hidden">
              <Link to="/" className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-lg font-bold text-white shadow-lg shadow-emerald-500/20">
                  ⚽
                </span>
                <span>
                  <span className="block text-base font-bold leading-tight text-slate-950 dark:text-white">SportZone Pro</span>
                  <span className="block text-xs font-semibold text-emerald-500">Hệ Thống Quản Lý</span>
                </span>
              </Link>
              <ThemeToggle isDarkMode={isDarkMode} onToggle={toggleDarkMode} />
            </div>

            <div className="auth-panel mt-16 w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/25 sm:p-6 lg:mt-0">
              <div className="mb-5 hidden items-center justify-between lg:flex">
                <Link to="/" className="text-sm font-bold text-slate-500 transition hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400">
                  SportZone Pro
                </Link>
                <ThemeToggle isDarkMode={isDarkMode} onToggle={toggleDarkMode} />
              </div>

              <div className="mb-6 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
                <Link to="/login" className={`rounded-md px-3 py-2 text-center text-sm font-bold transition ${activeTabClasses('login')}`}>
                  Đăng nhập
                </Link>
                <Link to="/register" className={`rounded-md px-3 py-2 text-center text-sm font-bold transition ${activeTabClasses('register')}`}>
                  Đăng ký
                </Link>
                <Link to="/forgot-password" className={`rounded-md px-3 py-2 text-center text-sm font-bold transition ${activeTabClasses('forgot')}`}>
                  Quên mật khẩu
                </Link>
              </div>

              <div className="mb-6">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400">
                  <Trophy className="h-3.5 w-3.5" />
                  {config.eyebrow}
                </div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">{config.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{config.subtitle}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <InputShell icon={User} label="Họ và tên">
                    <input
                      type="text"
                      required
                      placeholder="Nguyễn Văn An"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm font-medium outline-none transition focus:border-transparent focus:ring-2 focus:ring-emerald-500 dark:border-slate-800 dark:bg-slate-950"
                    />
                  </InputShell>
                )}

                <InputShell icon={Mail} label="Email quản trị">
                  <input
                    type="email"
                    required
                    placeholder="admin@sportzone.vn"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm font-medium outline-none transition focus:border-transparent focus:ring-2 focus:ring-emerald-500 dark:border-slate-800 dark:bg-slate-950"
                  />
                </InputShell>

                {mode === 'register' && (
                  <InputShell icon={Phone} label="Số điện thoại">
                    <input
                      type="tel"
                      required
                      placeholder="0912 345 678"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm font-medium outline-none transition focus:border-transparent focus:ring-2 focus:ring-emerald-500 dark:border-slate-800 dark:bg-slate-950"
                    />
                  </InputShell>
                )}

                {mode !== 'forgot' && (
                  <InputShell icon={Lock} label="Mật khẩu">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder={passwordPlaceholder}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-3 pl-10 pr-12 text-sm font-medium outline-none transition focus:border-transparent focus:ring-2 focus:ring-emerald-500 dark:border-slate-800 dark:bg-slate-950"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
                      title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </InputShell>
                )}

                {mode === 'login' && (
                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400">
                      <input
                        type="checkbox"
                        checked={remember}
                        onChange={(event) => setRemember(event.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                      />
                      Ghi nhớ ca trực
                    </label>
                    <Link to="/forgot-password" className="font-bold text-emerald-600 transition hover:text-emerald-700 dark:text-emerald-400">
                      Quên mật khẩu?
                    </Link>
                  </div>
                )}

                {mode === 'register' && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium leading-5 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                    <CheckCircle2 className="mr-1 inline h-4 w-4" />
                    Tài khoản mới sẽ dùng cùng hệ thống quản lý lịch sân, khách hàng và thanh toán hiện có.
                  </div>
                )}

                <button
                  type="submit"
                  className="group flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-600 hover:shadow-emerald-500/35"
                >
                  {config.submitLabel}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </form>

              <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <span>{config.helperText}</span>
                <Link to={config.helperLink} className="font-bold text-emerald-600 transition hover:text-emerald-700 dark:text-emerald-400">
                  {config.helperLabel}
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
