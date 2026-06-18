import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

/**
 * Axios 实例
 * - baseURL 为空，由 Vite proxy 处理 /api 请求
 * - 请求拦截器：自动附加 JWT token
 * - 响应拦截器：解包 ApiResponse，处理错误
 */
const http = axios.create({
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
})

// ============ 请求拦截器 ============
http.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => Promise.reject(error)
)

// ============ 响应拦截器 ============
http.interceptors.response.use(
  response => {
    const res = response.data
    // code === 200 表示成功，返回解包后的 data
    if (res.code === 200) {
      return res.data
    }
    // 业务错误
    ElMessage.error(res.message || '操作失败')
    return Promise.reject(new Error(res.message || '操作失败'))
  },
  error => {
    // 尝试从 HTTP 错误响应中提取业务错误信息
    if (error.response?.data) {
      const res = error.response.data
      if (res.code === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('userId')
        localStorage.removeItem('userName')
        localStorage.removeItem('userRole')
        const role = localStorage.getItem('userRole_temp')
        localStorage.removeItem('userRole_temp')
        ElMessage.error('登录已过期，请重新登录')
        router.push(role === 'ROLE_ADMIN' ? '/admin/login' : '/login')
      } else if (res.code === 403) {
        ElMessage.error('暂无权限执行此操作')
      } else {
        ElMessage.error(res.message || '系统繁忙，请稍后重试')
      }
    } else {
      ElMessage.error('网络错误，请检查网络连接')
    }
    return Promise.reject(error)
  }
)

export default http
