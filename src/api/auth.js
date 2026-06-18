import http from './index'

/**
 * 客户登录
 */
export function customerLogin(username, password) {
  return http.post('/api/auth/customer/login', { username, password })
}

/**
 * 管理员登录
 */
export function adminLogin(loginAccount, password) {
  return http.post('/api/auth/admin/login', { loginAccount, password })
}

/**
 * 客户注册
 */
export function customerRegister(username, password, name, phone, address) {
  return http.post('/api/auth/customer/register', {
    username, password, name, phone, address
  })
}
