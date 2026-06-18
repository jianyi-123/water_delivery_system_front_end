import http from './index'

/** 我的费用流水 */
export function getMyTransactions(page = 1, size = 10) {
  return http.get('/api/transactions/my', { params: { page, size } })
}
