import http from './index'

// ==================== 客户接口 ====================

/** 下单 */
export function placeOrder(productId, quantity) {
  return http.post('/api/orders', { productId, quantity })
}

/** 我的订单 */
export function getMyOrders(page = 1, size = 10) {
  return http.get('/api/orders/my', { params: { page, size } })
}

/** 取消订单 */
export function cancelOrder(id) {
  return http.delete(`/api/orders/cancel/${id}`)
}

/** 确认完成 */
export function completeOrder(id) {
  return http.put(`/api/orders/complete/${id}`)
}

// ==================== 管理员接口 ====================

/** 所有订单（可筛选状态） */
export function getAllOrders(page = 1, size = 10, status) {
  return http.get('/api/orders/all', { params: { page, size, status } })
}

/** 派单 */
export function dispatchOrder(orderId, deliveryManId) {
  return http.put('/api/orders/dispatch', { orderId, deliveryManId })
}
