import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userId = ref(Number(localStorage.getItem('userId')) || 0)
  const userName = ref(localStorage.getItem('userName') || '')
  const userRole = ref(localStorage.getItem('userRole') || '')
  const loginAccount = ref(localStorage.getItem('loginAccount') || '')
  const balance = ref(Number(localStorage.getItem('balance')) || 0)

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => userRole.value === 'ROLE_ADMIN')
  const isCustomer = computed(() => userRole.value === 'ROLE_CUSTOMER')

  /**
   * 保存登录信息
   * @param {Object} data - 登录接口返回的数据
   */
  function setAuth(data) {
    token.value = data.token
    userId.value = data.userId
    userName.value = data.name
    userRole.value = data.role
    loginAccount.value = data.loginAccount || ''
    balance.value = data.balance || 0

    localStorage.setItem('token', data.token)
    localStorage.setItem('userId', String(data.userId))
    localStorage.setItem('userName', data.name)
    localStorage.setItem('userRole', data.role)
    if (data.loginAccount) localStorage.setItem('loginAccount', data.loginAccount)
    if (data.balance) localStorage.setItem('balance', String(data.balance))
  }

  /**
   * 更新余额（充值或消费后）
   */
  function setBalance(val) {
    balance.value = val
    localStorage.setItem('balance', String(val))
  }

  /**
   * 退出登录
   */
  function logout() {
    token.value = ''
    userId.value = 0
    userName.value = ''
    userRole.value = ''
    loginAccount.value = ''
    balance.value = 0

    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('userName')
    localStorage.removeItem('userRole')
    localStorage.removeItem('loginAccount')
    localStorage.removeItem('balance')
  }

  return {
    token, userId, userName, userRole, loginAccount, balance,
    isLoggedIn, isAdmin, isCustomer,
    setAuth, setBalance, logout
  }
})
