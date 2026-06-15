import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarCheck, Phone, Search, UserRound, X } from 'lucide-react'
import { useApp } from '../context/useApp'
import { formatVND, getSlotRangeStr } from '../context/appUtils'

const normalize = (value) => value.toString().trim().toLowerCase()

export default function GlobalCustomerSearch() {
  const { bookings, fields } = useApp()
  const navigate = useNavigate()
  const wrapperRef = useRef(null)
  const [query, setQuery] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  const customers = useMemo(() => {
    const customerMap = new Map()

    bookings.forEach((booking) => {
      const current = customerMap.get(booking.phone) || {
        phone: booking.phone,
        name: booking.customerName,
        bookings: [],
        totalSpent: 0,
        latestBooking: booking,
      }

      const latestBooking = booking.date >= current.latestBooking.date ? booking : current.latestBooking

      customerMap.set(booking.phone, {
        ...current,
        name: booking.customerName,
        bookings: [...current.bookings, booking],
        totalSpent: current.totalSpent + booking.price,
        latestBooking,
      })
    })

    return Array.from(customerMap.values()).sort((a, b) => b.latestBooking.date.localeCompare(a.latestBooking.date))
  }, [bookings])

  const results = useMemo(() => {
    const keyword = normalize(query)
    if (!keyword) return []

    return customers
      .filter((customer) =>
        normalize(customer.name).includes(keyword) ||
        customer.phone.includes(keyword)
      )
      .slice(0, 6)
  }, [customers, query])

  const showResults = isFocused && query.trim().length > 0

  const getFieldName = (fieldId) => fields.find((field) => field.id === fieldId)?.name || 'N/A'

  const handleSelectCustomer = (phone) => {
    setQuery('')
    setIsFocused(false)
    navigate(`/customers?search=${encodeURIComponent(phone)}`)
  }

  return (
    <div ref={wrapperRef} className="relative w-full max-w-sm">
      <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
        <Search className="w-4 h-4" />
      </span>
      <input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={(event) => {
          if (!wrapperRef.current?.contains(event.relatedTarget)) {
            setIsFocused(false)
          }
        }}
        placeholder="Tìm nhanh tên khách, SĐT..."
        className="w-full pl-9 pr-9 py-1.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery('')}
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
          title="Xóa tìm kiếm"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {showResults && (
        <div className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30">
          {results.length > 0 ? (
            <div className="max-h-96 overflow-y-auto custom-scrollbar p-2">
              {results.map((customer) => {
                const latestBooking = customer.latestBooking
                return (
                  <button
                    key={customer.phone}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleSelectCustomer(customer.phone)}
                    className="w-full rounded-lg px-3 py-3 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white">
                        {customer.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{customer.name}</p>
                          <span className="shrink-0 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            {customer.bookings.length} lượt
                          </span>
                        </div>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <Phone className="h-3 w-3" />
                          {customer.phone}
                        </p>
                        <div className="mt-2 grid grid-cols-1 gap-1 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <CalendarCheck className="h-3 w-3 text-emerald-500" />
                            {latestBooking.date} · {getFieldName(latestBooking.fieldId)} · {getSlotRangeStr(latestBooking.startIndex, latestBooking.endIndex)}
                          </span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            Tổng chi tiêu: {formatVND(customer.totalSpent)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="p-5 text-center">
              <UserRound className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Không tìm thấy khách hàng</p>
              <p className="mt-1 text-xs text-slate-500">Thử nhập tên hoặc số điện thoại khác.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
