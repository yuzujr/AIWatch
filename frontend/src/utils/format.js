function parseUtcTimestamp(value) {
  if (!value) return null
  if (value instanceof Date) return value

  const raw = String(value)
  const normalized = /(?:Z|[+-]\d{2}:\d{2})$/.test(raw) ? raw : `${raw}Z`
  const parsed = new Date(normalized)

  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function formatShortDateTime(value) {
  if (!value) return ''
  const parsed = parseUtcTimestamp(value)
  if (!parsed) return ''

  const formatter = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

  const parts = Object.fromEntries(
    formatter.formatToParts(parsed).map((item) => [item.type, item.value])
  )

  return `${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`
}

export function formatBeijingDateTime(value) {
  if (!value) return ''
  const parsed = parseUtcTimestamp(value)
  if (!parsed) return ''

  const formatter = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

  const parts = Object.fromEntries(
    formatter.formatToParts(parsed).map((item) => [item.type, item.value])
  )

  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`
}
