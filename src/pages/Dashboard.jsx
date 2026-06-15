import { useState, useEffect, useMemo } from 'react'
import {
  Calendar,
  Clock,
  Search,
  Trash2,
  User,
  Phone,
  DollarSign,
  Check,
  X,
  Moon,
  Sun,
  Activity,
  Landmark,
  CreditCard,
  Users,
  Percent,
  CalendarCheck,
  TrendingUp,
  Info,
  Sparkles,
  AlertCircle
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useApp } from '../context/useApp'

// Cấu hình thời gian đặt sân (từ 06:00 đến 22:00, mỗi block 30 phút)
const START_HOUR = 6
const END_HOUR = 22
const SLOT_DURATION_MINS = 30
const TOTAL_SLOTS = (END_HOUR - START_HOUR) * 2 // 32 slots

// Danh sách sân mặc định
const FIELDS = [
  { id: 'f1', name: 'Sân 5A', type: 'Sân 5 người' },
  { id: 'f2', name: 'Sân 5B', type: 'Sân 5 người' },
  { id: 'f3', name: 'Sân 5C', type: 'Sân 5 người' },
  { id: 'f4', name: 'Sân 5D', type: 'Sân 5 người' },
  { id: 'f5', name: 'Sân 5E', type: 'Sân 5 người' }
]

// Hàm chuyển đổi index slot sang chuỗi thời gian (e.g. 0 -> "06:00")
const getSlotStartTimeStr = (index) => {
  const totalMins = START_HOUR * 60 + index * SLOT_DURATION_MINS
  const h = Math.floor(totalMins / 60)
  const m = totalMins % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

// Hàm chuyển đổi index slot sang chuỗi thời gian kết thúc (e.g. 0 -> "06:30")
const getSlotEndTimeStr = (index) => {
  const totalMins = START_HOUR * 60 + (index + 1) * SLOT_DURATION_MINS
  const h = Math.floor(totalMins / 60)
  const m = totalMins % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

// Tạo chuỗi hiển thị khoảng giờ (e.g. "07:00 - 08:30")
const getSlotRangeStr = (startIndex, endIndex) => {
  return `${getSlotStartTimeStr(startIndex)} - ${getSlotEndTimeStr(endIndex)}`
}

// Logic kiểm tra giờ cao điểm (Peak Hours: 17:00 - 20:30, tương ứng với slot index từ 22 đến 28)
// Cụ thể: 17:00-17:30 (idx 22) đến 20:00-20:30 (idx 28)
const isPeakHour = (index) => {
  return index >= 22 && index <= 28
}

// Hàm tính giá tiền cho một slot cụ thể
const getSlotPrice = (index) => {
  // Giờ cao điểm: 200,000 VNĐ / 30 phút. Giờ thường: 150,000 VNĐ / 30 phút
  return isPeakHour(index) ? 200000 : 150000
}

// Format tiền tệ VNĐ
const formatVND = (amount) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
}

const NAV_ITEMS = [
  { to: '/', icon: Activity, label: 'Bảng Điều Khiển' },
  { to: '/field-management', icon: Landmark, label: 'Quản Lý Sân Bóng' },
  { to: '/payment-management', icon: CreditCard, label: 'Quản Lý Thanh Toán' },
  { to: '/revenue', icon: TrendingUp, label: 'Báo Cáo Doanh Thu' },
  { to: '/customers', icon: Users, label: 'Quản Lý Khách Hàng' },
]

export default function Dashboard() {
  // --- STATE SYSTEM ---
  const { isDarkMode, toggleDarkMode } = useApp()
  const [selectedDate, setSelectedDate] = useState('2026-06-12')
  const [toast, setToast] = useState(null)

  // Danh sách lịch đặt sân (Mock Data ban đầu)
  const [bookings, setBookings] = useState([
    {
      id: 'b1',
      fieldId: 'f1',
      startIndex: 4,  // 08:00
      endIndex: 6,    // 09:30 (3 slots)
      customerName: 'Nguyễn Văn An',
      phone: '0912345678',
      deposit: 200000,
      price: 450000, // 3 slots giờ thường * 150.000
      date: '2026-06-12'
    },
    {
      id: 'b2',
      fieldId: 'f1',
      startIndex: 22, // 17:00
      endIndex: 25,   // 19:00 (4 slots giờ cao điểm)
      customerName: 'Lê Hoàng Nam',
      phone: '0987654321',
      deposit: 300000,
      price: 800000, // 4 slots * 200.000
      date: '2026-06-12'
    },
    {
      id: 'b3',
      fieldId: 'f2',
      startIndex: 1,  // 06:30
      endIndex: 3,    // 08:00 (3 slots)
      customerName: 'Phạm Thanh Bình',
      phone: '0934567890',
      deposit: 150000,
      price: 450000,
      date: '2026-06-12'
    },
    {
      id: 'b4',
      fieldId: 'f2',
      startIndex: 20, // 16:00
      endIndex: 22,   // 17:30 (2 slot thường 150k + 1 slot cao điểm 200k = 500k)
      customerName: 'Trần Quốc Tuấn',
      phone: '0901234567',
      deposit: 200000,
      price: 500000,
      date: '2026-06-12'
    },
    {
      id: 'b5',
      fieldId: 'f3',
      startIndex: 26, // 19:00
      endIndex: 29,   // 21:00 (3 slot cao điểm 200k + 1 slot thường 150k = 750k)
      customerName: 'Nguyễn Minh Hải',
      phone: '0977112233',
      deposit: 300000,
      price: 750000,
      date: '2026-06-12'
    },
    {
      id: 'b6',
      fieldId: 'f4',
      startIndex: 8,  // 10:00
      endIndex: 10,  // 11:30 (3 slots)
      customerName: 'Vũ Minh Huy',
      phone: '0966554433',
      deposit: 150000,
      price: 450000,
      date: '2026-06-12'
    }
  ])

  // Trạng thái chọn khoảng giờ trên Grid: null hoặc { fieldId, start, end }
  const [selection, setSelection] = useState(null)

  // Trạng thái hiển thị Modals
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedBookingDetail, setSelectedBookingDetail] = useState(null)

  // Form Đặt sân mới
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [deposit, setDeposit] = useState('')

  // Tìm kiếm thông tin đặt sân
  const [searchTerm, setSearchTerm] = useState('')

  // --- EFFECT ---
  // Tự động tắt Toast sau 3 giây
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [toast])

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
  }

  // --- LOGIC TÍNH TOÁN BÁO CÁO (STATS) ---
  const stats = useMemo(() => {
    const todayBookings = bookings.filter(b => b.date === selectedDate)
    const totalBookingsCount = todayBookings.length

    // Tổng số slots đã đặt trên toàn bộ sân
    let totalBookedSlots = 0
    let totalRevenue = 0
    todayBookings.forEach(b => {
      totalBookedSlots += (b.endIndex - b.startIndex + 1)
      totalRevenue += b.price
    })

    // Tỷ lệ lấp đầy: (Tổng slot đã đặt / Tổng số slot có sẵn) * 100%
    const totalAvailableSlots = FIELDS.length * TOTAL_SLOTS
    const occupancyRate = Math.round((totalBookedSlots / totalAvailableSlots) * 100)

    return {
      totalFields: FIELDS.length,
      bookingsCount: totalBookingsCount,
      occupancyRate,
      revenue: totalRevenue
    }
  }, [bookings, selectedDate])

  // --- EVENT HANDLERS ---

  // Xử lý click trên từng ô lịch biểu (Slot)
  const handleSlotClick = (fieldId, slotIndex) => {
    // 1. Kiểm tra xem ô này đã được đặt chưa
    const existingBooking = bookings.find(
      (b) => b.date === selectedDate && b.fieldId === fieldId && slotIndex >= b.startIndex && slotIndex <= b.endIndex
    )

    if (existingBooking) {
      // Nếu đã đặt -> hiển thị modal chi tiết đặt sân
      setSelectedBookingDetail(existingBooking)
      setShowDetailModal(true)
      setSelection(null) // reset selection nếu có
      return
    }

    // 2. Logic chọn khoảng giờ
    if (!selection || selection.fieldId !== fieldId || selection.start !== selection.end) {
      // Bắt đầu một lựa chọn mới (hoặc click trên sân khác, hoặc trước đó đã chọn xong khoảng)
      setSelection({
        fieldId,
        start: slotIndex,
        end: slotIndex
      })
      showToast(`Đã chọn bắt đầu lúc ${getSlotStartTimeStr(slotIndex)}. Chọn ô tiếp theo để hoàn tất.`, 'info')
    } else {
      // Hoàn tất chọn khoảng giờ (đã có ô start, click chọn ô end trên cùng một sân)
      const start = selection.start
      const minSlot = Math.min(start, slotIndex)
      const maxSlot = Math.max(start, slotIndex)

      // Kiểm tra xem trong khoảng chọn có ô nào đã được đặt không
      const hasOverlap = bookings.some(
        (b) =>
          b.date === selectedDate &&
          b.fieldId === fieldId &&
          !(maxSlot < b.startIndex || minSlot > b.endIndex)
      )

      if (hasOverlap) {
        showToast('Khoảng thời gian được chọn chứa khung giờ đã có người đặt! Vui lòng chọn khoảng khác.', 'error')
        setSelection(null)
      } else {
        // Hợp lệ -> set khoảng và hiển thị modal đặt sân
        setSelection({
          fieldId,
          start: minSlot,
          end: maxSlot
        })

        // Reset form đặt sân nhanh
        setCustomerName('')
        setPhone('')
        setDeposit('')
        setShowBookingModal(true)
      }
    }
  }

  // Hủy vùng chọn hiện tại
  const handleResetSelection = () => {
    setSelection(null)
    showToast('Đã hủy vùng chọn giờ.', 'info')
  }

  // Tự động tính toán giá tiền dự kiến dựa trên vùng đang chọn
  const calculatedPrice = useMemo(() => {
    if (!selection) return 0
    let total = 0
    for (let i = selection.start; i <= selection.end; i++) {
      total += getSlotPrice(i)
    }
    return total
  }, [selection])

  // Số lượng phút đã chọn
  const selectedMinutes = useMemo(() => {
    if (!selection) return 0
    return (selection.end - selection.start + 1) * SLOT_DURATION_MINS
  }, [selection])

  // Xác nhận đặt sân từ Modal
  const handleConfirmBooking = (e) => {
    e.preventDefault()
    if (!customerName.trim() || !phone.trim()) {
      showToast('Vui lòng điền đầy đủ Tên và Số điện thoại khách hàng!', 'error')
      return
    }

    const newBooking = {
      id: 'b_' + Date.now(),
      fieldId: selection.fieldId,
      startIndex: selection.start,
      endIndex: selection.end,
      customerName: customerName.trim(),
      phone: phone.trim(),
      deposit: Number(deposit) || 0,
      price: calculatedPrice,
      date: selectedDate
    }

    setBookings([...bookings, newBooking])
    setShowBookingModal(false)
    setSelection(null)
    showToast(`Đặt sân thành công cho ${newBooking.customerName}!`, 'success')
  }

  // Hủy lịch đặt sân (Release booking)
  const handleCancelBooking = (bookingId) => {
    if (window.confirm('Bạn có chắc chắn muốn hủy lịch đặt sân này không? Hành động này không thể hoàn tác.')) {
      setBookings(bookings.filter(b => b.id !== bookingId))
      setShowDetailModal(false)
      setSelectedBookingDetail(null)
      showToast('Đã hủy lịch đặt sân thành công.', 'success')
    }
  }

  // Lọc danh sách lịch đặt theo tìm kiếm tên hoặc số điện thoại
  const filteredBookings = useMemo(() => {
    if (!searchTerm.trim()) return bookings
    const term = searchTerm.toLowerCase()
    return bookings.filter(
      (b) =>
        b.customerName.toLowerCase().includes(term) ||
        b.phone.includes(term)
    )
  }, [bookings, searchTerm])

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

      {/* --- MAIN DASHBOARD AREA --- */}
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
            {searchTerm && (
              <span className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-full font-medium">
                Đang tìm kiếm
              </span>
            )}
          </div>

          <div className="flex items-center gap-4">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
              title={isDarkMode ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-400 animate-spin-slow" /> : <Moon className="w-5 h-5 text-indigo-600" />}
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

        {/* --- MAIN PAGE CONTENT --- */}
        <div className="p-6 space-y-6">

          {/* Dashboard Title & Quick Stats */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white flex items-center gap-2">
                Quản Lý Đặt Sân Bóng Nhân Tạo <Sparkles className="w-5 h-5 text-emerald-500" />
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Theo dõi tình trạng trống, đặt sân nhanh và quản lý doanh thu theo thời gian thực.
              </p>
            </div>
            {/* Date Controller */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                onClick={() => setSelectedDate('2026-06-11')}
                className={`p-2 rounded-lg border transition-all ${selectedDate === '2026-06-11' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'}`}
              >
                Hôm Qua
              </button>
              <button
                onClick={() => setSelectedDate('2026-06-12')}
                className={`p-2 rounded-lg border transition-all ${selectedDate === '2026-06-12' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'}`}
              >
                Hôm Nay (12/06)
              </button>
              <div className="relative">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* STATS OVERVIEW CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

            {/* Total Fields Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tổng số sân</p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.totalFields} Sân</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Sân bóng đá 5 người</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Activity className="w-6 h-6" />
              </div>
            </div>

            {/* Total Bookings Today Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Lượt đặt hôm nay</p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.bookingsCount} lượt</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Đã cập nhật hệ thống</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <CalendarCheck className="w-6 h-6" />
              </div>
            </div>

            {/* Occupancy Rate Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tỷ lệ lấp đầy</p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.occupancyRate}%</h3>
                <div className="w-24 bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden mt-1">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${stats.occupancyRate}%` }}></div>
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                <Percent className="w-6 h-6" />
              </div>
            </div>

            {/* Revenue Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Doanh thu tạm tính</p>
                <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{formatVND(stats.revenue)}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Tính theo các giờ đã đặt</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>

          </div>

          {/* MAIN GRID CARD */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-md overflow-hidden p-6 space-y-4">

            {/* GRID ACTIONS & LEGENDS */}
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">

              {/* Legends */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                <span className="text-slate-400 dark:text-slate-500 uppercase tracking-wider text-[11px] mr-1">Trạng thái:</span>

                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"></span>
                  <span className="text-slate-600 dark:text-slate-300">Trống (Giờ thường)</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-slate-100 dark:bg-slate-950 border border-emerald-500/50"></span>
                  <span className="text-slate-600 dark:text-slate-300 flex items-center gap-0.5">
                    Trống (Giờ cao điểm <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-ping"></span>)
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-amber-500 animate-pulse"></span>
                  <span className="text-amber-600 dark:text-amber-400 font-semibold">Đang chọn</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-red-500"></span>
                  <span className="text-red-600 dark:text-red-400 font-semibold">Đã đặt</span>
                </div>
              </div>

              {/* Selection actions & Helpers */}
              <div className="flex items-center gap-2 self-start xl:self-auto">
                {selection ? (
                  <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg text-sm text-amber-700 dark:text-amber-400 font-semibold">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>
                      Đang chọn: {FIELDS.find(f => f.id === selection.fieldId)?.name} (
                      {getSlotRangeStr(selection.start, selection.end)})
                    </span>
                    <button
                      onClick={handleResetSelection}
                      className="ml-2 hover:bg-amber-500/20 p-1 rounded-full text-amber-600 hover:text-amber-800 transition-colors"
                      title="Hủy vùng chọn"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                    <Info className="w-4 h-4 text-slate-400" />
                    <span>Hướng dẫn: Click vào ô Bắt đầu và ô Kết thúc trên cùng một dòng để đặt sân.</span>
                  </div>
                )}
              </div>
            </div>

            {/* --- THE SCHEDULING HORIZONTAL GRID --- */}
            <div className="w-full overflow-x-auto custom-scrollbar border border-slate-200 dark:border-slate-800 rounded-xl max-h-[500px] overflow-y-auto">

              <table className="w-full min-w-[2800px] border-collapse table-fixed select-none">

                {/* TABLE HEADER (TIME SLOTS) */}
                <thead className="sticky top-0 z-30 bg-slate-100 dark:bg-slate-800 shadow-sm">
                  <tr>
                    {/* Cột đầu tiên: Tên Sân (Sticky Left-0) */}
                    <th className="sticky left-0 z-40 w-[140px] bg-slate-100 dark:bg-slate-800 border-r border-b border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center p-3">
                      Danh Sách Sân
                    </th>

                    {/* Danh sách các block 30 phút */}
                    {Array.from({ length: TOTAL_SLOTS }).map((_, index) => {
                      const startStr = getSlotStartTimeStr(index)
                      const isPeak = isPeakHour(index)
                      return (
                        <th
                          key={index}
                          className={`w-[85px] border-r border-b border-slate-200 dark:border-slate-700 text-[11px] font-bold text-center py-2 px-1 ${isPeak
                            ? 'bg-emerald-500/5 text-emerald-700 dark:text-emerald-400 border-b-2 border-b-emerald-500/50'
                            : 'text-slate-600 dark:text-slate-400'
                            }`}
                        >
                          <div className="flex flex-col items-center">
                            <span className="text-sm font-semibold tracking-tight">{startStr}</span>
                            <span className="text-[9px] opacity-75 font-normal">
                              {isPeak ? 'Lớp Vàng' : 'Lớp Thường'}
                            </span>
                          </div>
                        </th>
                      )
                    })}
                  </tr>
                </thead>

                {/* TABLE BODY (FIELD ROWS & SLOTS) */}
                <tbody>
                  {FIELDS.map((field) => (
                    <tr key={field.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">

                      {/* Cột Tên Sân - Sticky Left-0 */}
                      <td className="sticky left-0 z-20 bg-slate-50 dark:bg-slate-900 border-r border-b border-slate-200 dark:border-slate-800 text-center py-4 px-2 font-bold text-slate-900 dark:text-white shadow-[2px_0_5px_rgba(0,0,0,0.02)]">
                        <div className="flex flex-col items-center justify-center">
                          <span className="text-base text-emerald-600 dark:text-emerald-400">{field.name}</span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-normal">{field.type}</span>
                        </div>
                      </td>

                      {/* Các Slots */}
                      {Array.from({ length: TOTAL_SLOTS }).map((_, slotIndex) => {

                        // 1. Kiểm tra xem slot có nằm trong booking nào không
                        const booking = bookings.find(
                          (b) =>
                            b.date === selectedDate &&
                            b.fieldId === field.id &&
                            slotIndex >= b.startIndex &&
                            slotIndex <= b.endIndex
                        )

                        const isBooked = !!booking

                        // Xác định xem slot có phải là ô bắt đầu/kết thúc của booking đã đặt không
                        const isBookedStart = isBooked && booking.startIndex === slotIndex
                        const isBookedEnd = isBooked && booking.endIndex === slotIndex

                        // 2. Kiểm tra trạng thái đang chọn (Selecting)
                        const isSelecting =
                          selection &&
                          selection.fieldId === field.id &&
                          slotIndex >= selection.start &&
                          slotIndex <= selection.end

                        const isSelectingStart = isSelecting && selection.start === slotIndex
                        const isSelectingEnd = isSelecting && selection.end === slotIndex

                        // 3. Kiểm tra giờ cao điểm
                        const isPeak = isPeakHour(slotIndex)

                        // 4. Quyết định class css & nội dung hiển thị
                        let cellClass = 'h-14 border-r border-b border-slate-200 dark:border-slate-800 transition-all duration-150 '
                        let displayContent = null

                        if (isBooked) {
                          // TRẠNG THÁI: ĐÃ ĐẶT (MÀU ĐỎ)
                          // Thiết kế block bo góc mượt mà ở điểm đầu và điểm cuối của booking
                          const roundedClass =
                            isBookedStart && isBookedEnd
                              ? 'rounded-lg m-1'
                              : isBookedStart
                                ? 'rounded-l-lg ml-1 mt-1 mb-1'
                                : isBookedEnd
                                  ? 'rounded-r-lg mr-1 mt-1 mb-1'
                                  : 'mt-1 mb-1'

                          // Viền để phân cách
                          const borderClass = 'border-t-2 border-b-2 border-red-500 ' +
                            (isBookedStart ? 'border-l-2 ' : '') +
                            (isBookedEnd ? 'border-r-2 ' : '')

                          cellClass += `bg-red-500/90 text-white font-medium cursor-pointer shadow-inner shadow-red-600/20 hover:bg-red-600 transition-all ${roundedClass} ${borderClass}`

                          // Chỉ hiển thị tên ở ô bắt đầu (hoặc ô thứ 2 nếu tên quá dài)
                          if (isBookedStart) {
                            displayContent = (
                              <div className="w-[170px] truncate text-left pl-2 text-xs font-bold leading-tight flex flex-col justify-center h-full">
                                <span>{booking.customerName}</span>
                                <span className="text-[10px] opacity-85 font-normal">{booking.phone}</span>
                              </div>
                            )
                          }
                        } else if (isSelecting) {
                          // TRẠNG THÁI: ĐANG CHỌN (MÀU CAM)
                          const roundedClass =
                            isSelectingStart && isSelectingEnd
                              ? 'rounded-lg m-1'
                              : isSelectingStart
                                ? 'rounded-l-lg ml-1 mt-1 mb-1'
                                : isSelectingEnd
                                  ? 'rounded-r-lg mr-1 mt-1 mb-1'
                                  : 'mt-1 mb-1'

                          const borderClass = 'border-t border-b border-amber-500 ' +
                            (isSelectingStart ? 'border-l ' : '') +
                            (isSelectingEnd ? 'border-r ' : '')

                          cellClass += `bg-amber-500 text-white font-semibold cursor-pointer shadow-md shadow-amber-500/20 animate-pulse ${roundedClass} ${borderClass}`

                          if (isSelectingStart) {
                            displayContent = (
                              <div className="text-left pl-2 text-[10px] font-bold leading-none flex items-center h-full">
                                <span>Bắt đầu</span>
                              </div>
                            )
                          } else if (isSelectingEnd) {
                            displayContent = (
                              <div className="text-right pr-2 text-[10px] font-bold leading-none flex items-center justify-end h-full">
                                <span>Kết thúc</span>
                              </div>
                            )
                          }
                        } else {
                          // TRẠNG THÁI: Ô TRỐNG (XÁM / XANH LÁ NHẸ)
                          cellClass += 'cursor-pointer '
                          if (isPeak) {
                            cellClass += 'bg-slate-50 dark:bg-slate-950/40 hover:bg-emerald-500/10 dark:hover:bg-emerald-500/20 border-b-2 border-b-emerald-500/10'
                            displayContent = (
                              <div className="w-full h-full flex items-end justify-end p-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/50"></span>
                              </div>
                            )
                          } else {
                            cellClass += 'bg-white hover:bg-emerald-500/10 dark:bg-slate-950 dark:hover:bg-emerald-500/20'
                          }
                        }

                        return (
                          <td
                            key={slotIndex}
                            className={cellClass}
                            onClick={() => handleSlotClick(field.id, slotIndex)}
                            title={
                              isBooked
                                ? `Đã đặt bởi ${booking.customerName} (${getSlotRangeStr(booking.startIndex, booking.endIndex)})`
                                : `Trống: ${getSlotRangeStr(slotIndex, slotIndex)} (${isPeak ? 'Giờ cao điểm' : 'Giờ thường'})`
                            }
                          >
                            <div className="w-full h-full min-h-[44px]">
                              {displayContent}
                            </div>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>

            </div>

            {/* Quick Helper Tips */}
            <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-950/50 rounded-xl p-3 border border-slate-200/50 dark:border-slate-800/50 gap-2">
              <span className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                <Sparkles className="w-4 h-4" />
                <span>Khung Giờ Vàng (17:00 - 20:30): Thu hút nhiều người đặt nhất, phụ thu cao điểm: 200k/30 phút.</span>
              </span>
              <span>Giờ thường (còn lại): 150k/30 phút.</span>
            </div>

          </div>

          {/* LIST OF BOOKINGS SEARCH RESULTS (If search active) */}
          {searchTerm && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3 shadow-md animate-in fade-in slide-in-from-bottom-2">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Search className="w-4 h-4 text-emerald-500" />
                Kết quả tìm kiếm cho "{searchTerm}" ({filteredBookings.length} kết quả)
              </h3>

              {filteredBookings.length === 0 ? (
                <p className="text-sm text-slate-400">Không tìm thấy lịch đặt nào khớp với từ khóa tìm kiếm.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredBookings.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => {
                        setSelectedBookingDetail(b)
                        setShowDetailModal(true)
                      }}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 cursor-pointer hover:border-emerald-500 hover:shadow transition-all space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                          {FIELDS.find(f => f.id === b.fieldId)?.name}
                        </span>
                        <span className="text-[11px] text-slate-400">{b.date}</span>
                      </div>
                      <div className="font-semibold text-slate-900 dark:text-white text-sm">{b.customerName}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        {b.phone}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {getSlotRangeStr(b.startIndex, b.endIndex)}
                      </div>
                      <div className="flex justify-between items-center text-xs font-bold pt-1 border-t border-slate-200/50 dark:border-slate-800/50">
                        <span className="text-slate-400">Tổng: {formatVND(b.price)}</span>
                        <span className="text-emerald-500">Cọc: {formatVND(b.deposit)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

      </main>

      {/* --- QUICK BOOKING MODAL --- */}
      {showBookingModal && selection && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">

            {/* Modal Header */}
            <div className="bg-slate-50 dark:bg-slate-950 px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold text-lg">⚽</span>
                <h3 className="font-bold text-slate-900 dark:text-white">Đặt sân mới - {FIELDS.find(f => f.id === selection.fieldId)?.name}</h3>
              </div>
              <button
                onClick={() => {
                  setShowBookingModal(false)
                  setSelection(null)
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleConfirmBooking}>
              <div className="p-6 space-y-4">

                {/* Booking Time Info */}
                <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4 flex flex-col gap-1">
                  <div className="flex items-center text-xs text-slate-400 dark:text-slate-500">
                    <Calendar className="w-3.5 h-3.5 mr-1" />
                    <span>Ngày đặt: {selectedDate}</span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-emerald-500" />
                      {getSlotRangeStr(selection.start, selection.end)}
                    </span>
                    <span className="text-xs bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                      {selectedMinutes} phút
                    </span>
                  </div>
                </div>

                {/* Input: Customer Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Tên khách đặt sân
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
                      <User className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nhập tên khách hàng..."
                      className="w-full pl-9 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                  </div>
                </div>

                {/* Input: Phone Number */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Số điện thoại
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
                      <Phone className="w-4 h-4" />
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Nhập số điện thoại liên lạc..."
                      className="w-full pl-9 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                  </div>
                </div>

                {/* Price Summary Breakdown */}
                <div className="bg-slate-50 dark:bg-slate-950 rounded-xl p-4 space-y-2 border border-slate-200 dark:border-slate-800 text-xs">
                  <div className="flex justify-between items-center text-slate-500">
                    <span>Đơn giá cơ bản (giờ thường):</span>
                    <span>150.000 VNĐ / 30p</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-500">
                    <span>Đơn giá giờ vàng (17:00 - 20:30):</span>
                    <span>200.000 VNĐ / 30p</span>
                  </div>

                  {/* Cập nhật tính số lượng slot vàng / thường */}
                  {(() => {
                    let peakSlotsCount = 0
                    let normalSlotsCount = 0
                    for (let i = selection.start; i <= selection.end; i++) {
                      if (isPeakHour(i)) peakSlotsCount++
                      else normalSlotsCount++
                    }
                    return (
                      <div className="border-t border-slate-200/50 dark:border-slate-800/50 pt-2 space-y-1 text-[11px] text-slate-400">
                        {normalSlotsCount > 0 && (
                          <div className="flex justify-between">
                            <span>Giờ thường: {normalSlotsCount} block * 150.000đ</span>
                            <span>{formatVND(normalSlotsCount * 150000)}</span>
                          </div>
                        )}
                        {peakSlotsCount > 0 && (
                          <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                            <span>Giờ vàng cao điểm: {peakSlotsCount} block * 200.000đ</span>
                            <span>{formatVND(peakSlotsCount * 200000)}</span>
                          </div>
                        )}
                      </div>
                    )
                  })()}

                  <div className="border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between items-center text-sm font-bold">
                    <span className="text-slate-900 dark:text-white">Giá tiền dự kiến:</span>
                    <span className="text-emerald-500 dark:text-emerald-400 text-base">{formatVND(calculatedPrice)}</span>
                  </div>
                </div>

                {/* Input: Deposit */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Số tiền đặt cọc (VNĐ)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
                      <DollarSign className="w-4 h-4 text-emerald-500" />
                    </span>
                    <input
                      type="number"
                      value={deposit}
                      onChange={(e) => setDeposit(e.target.value)}
                      placeholder="Nhập số tiền đặt cọc (nếu có)..."
                      className="w-full pl-9 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-semibold"
                    />
                  </div>
                  {/* Quick Deposit Selectors */}
                  <div className="flex gap-1.5 pt-1.5">
                    {[0, 100000, 200000, 500000].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setDeposit(val)}
                        className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all ${Number(deposit) === val
                          ? 'bg-emerald-500 border-emerald-500 text-white font-semibold'
                          : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                      >
                        {val === 0 ? '0đ' : formatVND(val).replace(',00 ₫', '').replace(' ₫', '')}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Modal Actions */}
              <div className="bg-slate-50 dark:bg-slate-950 px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowBookingModal(false)
                    setSelection(null)
                  }}
                  className="px-4 py-2 text-sm font-semibold rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                >
                  Hủy đặt
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/35 transition-all flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  Xác nhận đặt sân
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* --- BOOKING DETAIL MODAL (VIEW / CANCEL BOOKING) --- */}
      {showDetailModal && selectedBookingDetail && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">

            {/* Header */}
            <div className="bg-red-500/10 px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-red-500 font-bold text-lg">📋</span>
                <h3 className="font-bold text-slate-900 dark:text-white">Chi tiết đặt sân - {FIELDS.find(f => f.id === selectedBookingDetail.fieldId)?.name}</h3>
              </div>
              <button
                onClick={() => {
                  setShowDetailModal(false)
                  setSelectedBookingDetail(null)
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 space-y-4">

              {/* Customer Info Card */}
              <div className="bg-slate-50 dark:bg-slate-950 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold text-base">
                    {selectedBookingDetail.customerName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-base leading-none">{selectedBookingDetail.customerName}</h4>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">Khách hàng đặt sân</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-200/50 dark:border-slate-800/50">
                  <div>
                    <span className="text-slate-400 block">Số điện thoại:</span>
                    <a href={`tel:${selectedBookingDetail.phone}`} className="font-semibold text-slate-800 dark:text-slate-100 hover:underline flex items-center gap-1 mt-0.5">
                      <Phone className="w-3.5 h-3.5 text-emerald-500" />
                      {selectedBookingDetail.phone}
                    </a>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Thời gian:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-500" />
                      {getSlotRangeStr(selectedBookingDetail.startIndex, selectedBookingDetail.endIndex)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div>
                    <span className="text-slate-400 block">Ngày đặt:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-100">{selectedBookingDetail.date}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Tổng thời gian:</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 font-bold">
                      {(selectedBookingDetail.endIndex - selectedBookingDetail.startIndex + 1) * SLOT_DURATION_MINS} phút
                    </span>
                  </div>
                </div>
              </div>

              {/* Price Details */}
              <div className="bg-slate-50 dark:bg-slate-950 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between items-center text-slate-500">
                  <span>Tổng tiền sân tạm tính:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">{formatVND(selectedBookingDetail.price)}</span>
                </div>
                <div className="flex justify-between items-center text-slate-500">
                  <span>Số tiền khách đã đặt cọc:</span>
                  <span className="font-bold text-emerald-500">{formatVND(selectedBookingDetail.deposit)}</span>
                </div>

                <div className="border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between items-center text-sm font-bold">
                  <span className="text-slate-900 dark:text-white">Còn lại cần thu:</span>
                  <span className="text-red-500 dark:text-red-400 text-base">
                    {formatVND(Math.max(0, selectedBookingDetail.price - selectedBookingDetail.deposit))}
                  </span>
                </div>
              </div>

              {/* Helper alert */}
              <div className="bg-red-500/5 rounded-xl p-3 border border-red-500/10 flex items-start gap-2.5 text-xs text-red-600 dark:text-red-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Khi khách tới nhận sân, vui lòng thu nốt số tiền còn lại và đánh dấu hoàn tất trên hệ thống thanh toán.</span>
              </div>

            </div>

            {/* Actions Footer */}
            <div className="bg-slate-50 dark:bg-slate-950 px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center gap-2">
              <button
                type="button"
                onClick={() => handleCancelBooking(selectedBookingDetail.id)}
                className="px-4 py-2 text-sm font-semibold rounded-xl text-red-500 hover:bg-red-500/10 hover:text-red-600 transition-all flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                Hủy lịch đặt
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowDetailModal(false)
                  setSelectedBookingDetail(null)
                }}
                className="px-5 py-2 text-sm font-semibold rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-all"
              >
                Đóng lại
              </button>
            </div>

          </div>
        </div>
      )}

      {/* --- FLOATING TOAST NOTIFICATION --- */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className={`px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-sm font-semibold text-white ${toast.type === 'success'
            ? 'bg-emerald-500 border border-emerald-600'
            : toast.type === 'error'
              ? 'bg-red-500 border border-red-600'
              : 'bg-amber-500 border border-amber-600'
            }`}>
            <span>
              {toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : 'ℹ️'}
            </span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

    </div>
  )
}
