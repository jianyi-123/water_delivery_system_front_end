import http from './index'

/** 配送员列表 */
export function getDeliveryManList(page = 1, size = 10) {
  return http.get('/api/deliveryman/list', { params: { page, size } })
}

/** 新增配送员 */
export function createDeliveryMan(data) {
  return http.post('/api/deliveryman', data)
}

/** 更新配送员 */
export function updateDeliveryMan(id, data) {
  return http.put(`/api/deliveryman/${id}`, data)
}

/** 删除配送员 */
export function deleteDeliveryMan(id) {
  return http.delete(`/api/deliveryman/${id}`)
}
