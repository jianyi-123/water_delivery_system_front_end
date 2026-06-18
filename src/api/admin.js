import http from './index'

/** 数据库备份 */
export function backupDatabase() {
  return http.post('/api/admin/backup')
}

/** 数据库恢复 */
export function restoreDatabase(filePath) {
  return http.post('/api/admin/restore', { filePath })
}
