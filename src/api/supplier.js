import http from './index'

/** 供应商列表 */
export function getSupplierList(page = 1, size = 10) {
  return http.get('/api/supplier/list', { params: { page, size } })
}

/** 新增供应商 */
export function createSupplier(data) {
  return http.post('/api/supplier', data)
}

/** 更新供应商 */
export function updateSupplier(id, data) {
  return http.put(`/api/supplier/${id}`, data)
}

/** 删除供应商 */
export function deleteSupplier(id) {
  return http.delete(`/api/supplier/${id}`)
}
