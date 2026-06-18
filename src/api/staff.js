import http from './index'

/** 员工列表 */
export function getStaffList(page = 1, size = 10) {
  return http.get('/api/staff/list', { params: { page, size } })
}

/** 新增员工 */
export function createStaff(data) {
  return http.post('/api/staff', data)
}

/** 更新员工 */
export function updateStaff(id, data) {
  return http.put(`/api/staff/${id}`, data)
}

/** 删除员工 */
export function deleteStaff(id) {
  return http.delete(`/api/staff/${id}`)
}
