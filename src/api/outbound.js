import http from './index'

/** 出库记录列表 */
export function getOutboundList(page = 1, size = 10) {
  return http.get('/api/outbound/list', { params: { page, size } })
}

/** 按订单查询出库记录 */
export function getOutboundByOrder(orderId) {
  return http.get(`/api/outbound/by-order/${orderId}`)
}
