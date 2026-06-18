import http from './index'

/** 产品列表 */
export function getProductList(page = 1, size = 10) {
  return http.get('/api/product/list', { params: { page, size } })
}

/** 新增产品 */
export function createProduct(data) {
  return http.post('/api/product', data)
}

/** 更新产品 */
export function updateProduct(id, data) {
  return http.put(`/api/product/${id}`, data)
}

/** 删除产品 */
export function deleteProduct(id) {
  return http.delete(`/api/product/${id}`)
}
