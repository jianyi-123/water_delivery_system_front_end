import http from './index'

/** 添加入库记录 */
export function createInbound(data) {
  return http.post('/api/inbound', data)
}

/** 入库记录列表 */
export function getInboundList(page = 1, size = 10) {
  return http.get('/api/inbound/list', { params: { page, size } })
}
