export const START_HOUR = 6
export const END_HOUR = 22
export const SLOT_DURATION_MINS = 30
export const TOTAL_SLOTS = (END_HOUR - START_HOUR) * 2

export const getSlotStartTimeStr = (index) => {
  const totalMins = START_HOUR * 60 + index * SLOT_DURATION_MINS
  const h = Math.floor(totalMins / 60)
  const m = totalMins % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

export const getSlotEndTimeStr = (index) => {
  const totalMins = START_HOUR * 60 + (index + 1) * SLOT_DURATION_MINS
  const h = Math.floor(totalMins / 60)
  const m = totalMins % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

export const getSlotRangeStr = (startIndex, endIndex) => {
  return `${getSlotStartTimeStr(startIndex)} - ${getSlotEndTimeStr(endIndex)}`
}

export const isPeakHour = (index) => {
  return index >= 22 && index <= 28
}

export const getSlotPrice = (index) => {
  return isPeakHour(index) ? 200000 : 150000
}

export const formatVND = (amount) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
}
