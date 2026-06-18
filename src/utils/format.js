/**
 * 格式化 ISO 日期字符串为 YYYY-MM-DD HH:mm
 */
export function formatDate(isoString) {
  if (!isoString) return '-'
  const d = new Date(isoString)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

/**
 * 格式化金额 ¥xx.xx
 */
export function formatCurrency(amount) {
  if (amount == null) return '-'
  return `¥${Number(amount).toFixed(2)}`
}
