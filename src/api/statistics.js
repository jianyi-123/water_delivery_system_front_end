import http from './index'

/** 送水员月度送水量统计 */
export function getStaffDeliveryStats(month) {
  return http.get('/api/stat/staffdelivery', { params: { month } })
}

/** 月度用水量 Top10 客户 */
export function getTopCustomers(month) {
  return http.get('/api/stat/topcustomers', { params: { month } })
}
