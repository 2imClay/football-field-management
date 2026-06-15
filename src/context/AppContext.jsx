import { useState, useEffect, useMemo } from 'react'
import { AppContext } from './appContext'

// --- CẤU HÌNH HỆ THỐNG ---
// --- DEFAULT DATA ---
const DEFAULT_FIELDS = [
  { id: 'f1', name: 'Sân 5A', type: 'Sân 5 người', priceNormal: 150000, pricePeak: 200000, status: 'active', description: 'Sân cỏ nhân tạo chất lượng cao, có mái che' },
  { id: 'f2', name: 'Sân 5B', type: 'Sân 5 người', priceNormal: 150000, pricePeak: 200000, status: 'active', description: 'Sân cỏ nhân tạo tiêu chuẩn, ngoài trời' },
  { id: 'f3', name: 'Sân 5C', type: 'Sân 5 người', priceNormal: 150000, pricePeak: 200000, status: 'active', description: 'Sân cỏ nhân tạo mới, có đèn chiếu sáng' },
  { id: 'f4', name: 'Sân 5D', type: 'Sân 5 người', priceNormal: 150000, pricePeak: 200000, status: 'active', description: 'Sân cỏ nhân tạo có khu vực nghỉ ngơi' },
  { id: 'f5', name: 'Sân 5E', type: 'Sân 5 người', priceNormal: 150000, pricePeak: 200000, status: 'maintenance', description: 'Sân đang bảo trì, dự kiến hoàn thành 20/06' }
]

const DEFAULT_BOOKINGS = [
  {
    id: 'b1', fieldId: 'f1', startIndex: 4, endIndex: 6,
    customerName: 'Nguyễn Văn An', phone: '0912345678',
    deposit: 200000, price: 450000, date: '2026-06-12',
    paymentStatus: 'partial', createdAt: '2026-06-11T10:30:00'
  },
  {
    id: 'b2', fieldId: 'f1', startIndex: 22, endIndex: 25,
    customerName: 'Lê Hoàng Nam', phone: '0987654321',
    deposit: 300000, price: 800000, date: '2026-06-12',
    paymentStatus: 'partial', createdAt: '2026-06-11T14:00:00'
  },
  {
    id: 'b3', fieldId: 'f2', startIndex: 1, endIndex: 3,
    customerName: 'Phạm Thanh Bình', phone: '0934567890',
    deposit: 150000, price: 450000, date: '2026-06-12',
    paymentStatus: 'paid', createdAt: '2026-06-10T08:00:00'
  },
  {
    id: 'b4', fieldId: 'f2', startIndex: 20, endIndex: 22,
    customerName: 'Trần Quốc Tuấn', phone: '0901234567',
    deposit: 200000, price: 500000, date: '2026-06-12',
    paymentStatus: 'unpaid', createdAt: '2026-06-11T16:30:00'
  },
  {
    id: 'b5', fieldId: 'f3', startIndex: 26, endIndex: 29,
    customerName: 'Nguyễn Minh Hải', phone: '0977112233',
    deposit: 300000, price: 750000, date: '2026-06-12',
    paymentStatus: 'partial', createdAt: '2026-06-11T09:15:00'
  },
  {
    id: 'b6', fieldId: 'f4', startIndex: 8, endIndex: 10,
    customerName: 'Vũ Minh Huy', phone: '0966554433',
    deposit: 150000, price: 450000, date: '2026-06-12',
    paymentStatus: 'paid', createdAt: '2026-06-10T20:00:00'
  },
  // Thêm data lịch sử để phong phú hơn
  {
    id: 'b7', fieldId: 'f1', startIndex: 10, endIndex: 13,
    customerName: 'Nguyễn Văn An', phone: '0912345678',
    deposit: 200000, price: 600000, date: '2026-06-11',
    paymentStatus: 'paid', createdAt: '2026-06-09T11:00:00'
  },
  {
    id: 'b8', fieldId: 'f3', startIndex: 4, endIndex: 7,
    customerName: 'Lê Hoàng Nam', phone: '0987654321',
    deposit: 250000, price: 600000, date: '2026-06-11',
    paymentStatus: 'paid', createdAt: '2026-06-10T07:00:00'
  },
  {
    id: 'b9', fieldId: 'f2', startIndex: 14, endIndex: 17,
    customerName: 'Trần Quốc Tuấn', phone: '0901234567',
    deposit: 0, price: 600000, date: '2026-06-10',
    paymentStatus: 'paid', createdAt: '2026-06-08T14:30:00'
  },
  {
    id: 'b10', fieldId: 'f4', startIndex: 22, endIndex: 25,
    customerName: 'Phạm Thanh Bình', phone: '0934567890',
    deposit: 400000, price: 800000, date: '2026-06-10',
    paymentStatus: 'paid', createdAt: '2026-06-09T16:00:00'
  },
  {
    id: 'b11', fieldId: 'f1', startIndex: 14, endIndex: 17,
    customerName: 'Đỗ Thị Lan', phone: '0945678901',
    deposit: 300000, price: 600000, date: '2026-06-09',
    paymentStatus: 'paid', createdAt: '2026-06-07T10:00:00'
  },
  {
    id: 'b12', fieldId: 'f5', startIndex: 6, endIndex: 9,
    customerName: 'Nguyễn Minh Hải', phone: '0977112233',
    deposit: 200000, price: 600000, date: '2026-06-09',
    paymentStatus: 'paid', createdAt: '2026-06-08T08:30:00'
  },
  {
    id: 'b13', fieldId: 'f3', startIndex: 22, endIndex: 27,
    customerName: 'Vũ Minh Huy', phone: '0966554433',
    deposit: 500000, price: 1200000, date: '2026-06-08',
    paymentStatus: 'paid', createdAt: '2026-06-07T19:00:00'
  },
  {
    id: 'b14', fieldId: 'f2', startIndex: 8, endIndex: 11,
    customerName: 'Nguyễn Văn An', phone: '0912345678',
    deposit: 200000, price: 600000, date: '2026-06-08',
    paymentStatus: 'paid', createdAt: '2026-06-06T12:00:00'
  }
]

export function AppProvider({ children }) {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme) return savedTheme === 'dark'
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true
  })
  const [fields, setFields] = useState(DEFAULT_FIELDS)
  const [bookings, setBookings] = useState(DEFAULT_BOOKINGS)
  const [toast, setToast] = useState(null)

  // Dark mode effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDarkMode])

  // Toast auto-dismiss
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [toast])

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
  }

  const toggleDarkMode = () => setIsDarkMode((current) => !current)

  // --- FIELD CRUD ---
  const addField = (field) => {
    const newField = { ...field, id: 'f_' + Date.now() }
    setFields([...fields, newField])
    showToast(`Đã thêm sân "${newField.name}" thành công!`)
    return newField
  }

  const updateField = (id, updates) => {
    setFields(fields.map(f => f.id === id ? { ...f, ...updates } : f))
    showToast('Đã cập nhật thông tin sân thành công!')
  }

  const deleteField = (id) => {
    const field = fields.find(f => f.id === id)
    const hasBookings = bookings.some(b => b.fieldId === id)
    if (hasBookings) {
      showToast('Không thể xóa sân đang có lịch đặt!', 'error')
      return false
    }
    setFields(fields.filter(f => f.id !== id))
    showToast(`Đã xóa sân "${field?.name}" thành công!`)
    return true
  }

  // --- BOOKING CRUD ---
  const addBooking = (booking) => {
    const newBooking = {
      ...booking,
      id: 'b_' + Date.now(),
      paymentStatus: booking.deposit > 0 ? 'partial' : 'unpaid',
      createdAt: new Date().toISOString()
    }
    setBookings([...bookings, newBooking])
    showToast(`Đặt sân thành công cho ${newBooking.customerName}!`)
    return newBooking
  }

  const cancelBooking = (id) => {
    setBookings(bookings.filter(b => b.id !== id))
    showToast('Đã hủy lịch đặt sân thành công!')
  }

  const updatePaymentStatus = (id, status) => {
    setBookings(bookings.map(b => b.id === id ? { ...b, paymentStatus: status } : b))
    const statusText = status === 'paid' ? 'Đã thanh toán' : status === 'partial' ? 'Đã đặt cọc' : 'Chưa thanh toán'
    showToast(`Cập nhật trạng thái: ${statusText}`)
  }

  // --- COMPUTED: Active fields for booking grid ---
  const activeFields = useMemo(() => {
    return fields.filter(f => f.status === 'active')
  }, [fields])

  const value = {
    isDarkMode,
    toggleDarkMode,
    fields,
    activeFields,
    bookings,
    toast,
    setToast,
    showToast,
    addField,
    updateField,
    deleteField,
    addBooking,
    setBookings,
    cancelBooking,
    updatePaymentStatus,
  }

  return (
    <AppContext.Provider value={value}>
      {children}
      {/* FLOATING TOAST */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[100] animate-in slide-in-from-bottom-5 fade-in duration-300">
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
    </AppContext.Provider>
  )
}
