import http from './index'

/** 获取个人信息 */
export function getCustomerInfo() {
  return http.get('/api/customer/info')
}

/** 修改个人信息 */
export function updateCustomerInfo(updates) {
  return http.put('/api/customer/info', updates)
}

/** 充值 */
export function recharge(amount, remark) {
  return http.post('/api/customer/recharge', { amount, remark })
}

// ==================== 管理员接口 ====================

/** 管理员获取客户列表 */
export function getCustomerList(page = 1, size = 10) {
  return http.get('/api/customer/admin/list', { params: { page, size } })
}

/** 管理员获取客户详情 */
export function getCustomerDetail(id) {
  return http.get(`/api/customer/admin/${id}`)
}
