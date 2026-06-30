import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO, isValid } from 'date-fns'
import { formatDistanceToNow } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(
  date: string | Date | null | undefined,
  formatStr: string = 'MMM d, yyyy'
) {
  if (!date) return 'N/A'

  const d = typeof date === 'string' ? parseISO(date) : date

  if (!isValid(d)) return 'Invalid Date'

  return format(d, formatStr)
}

export function formatDateTime(
  date: string | Date | null | undefined,
  formatStr: string = 'MMM d, yyyy hh:mm a'
) {
  if (!date) return 'N/A'

  const d = typeof date === 'string' ? parseISO(date) : date

  if (!isValid(d)) return 'Invalid Date'

  return format(d, formatStr)
}

export function formatRelativeTime(date: string | Date | null | undefined) {
  if (!date) return 'N/A'

  const d = typeof date === 'string' ? parseISO(date) : date

  if (!isValid(d)) return 'Invalid Date'

  return formatDistanceToNow(d, { addSuffix: true })
}

export function formatCurrency(amount: number, currency: string = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}