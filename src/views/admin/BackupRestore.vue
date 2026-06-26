<template>
  <div>
    <PageHeader title="数据备份与恢复" subtitle="保护您的系统数据安全" />

    <el-row :gutter="24">
      <!-- 备份 -->
      <el-col :span="12">
        <el-card shadow="hover" class="backup-card">
          <div class="card-icon card-icon--blue">
            <el-icon :size="28"><Download /></el-icon>
          </div>
          <h3 class="card-title">数据库备份</h3>
          <p class="card-desc">将当前数据库数据导出为备份文件，建议定期执行备份以确保数据安全。</p>
          <el-button type="primary" :loading="backingUp" size="large" class="card-action" @click="handleBackup">
            <el-icon><Download /></el-icon> 执行备份
          </el-button>
          <div v-if="backupResult" class="result-box">
            <el-icon><CircleCheck /></el-icon>
            <div>
              <strong>备份成功!</strong>
              <p v-if="backupResult.fileName">文件：{{ backupResult.fileName }}</p>
              <p v-if="backupResult.size">大小：{{ formatSize(backupResult.size) }}</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 恢复 -->
      <el-col :span="12">
        <el-card shadow="hover" class="backup-card">
          <div class="card-icon card-icon--red">
            <el-icon :size="28"><Upload /></el-icon>
          </div>
          <h3 class="card-title">数据库恢复</h3>
          <p class="card-desc">从备份文件恢复数据库，恢复将覆盖现有数据，请谨慎操作。</p>
          <el-alert type="warning" :closable="false" show-icon title="恢复操作将覆盖现有数据，请谨慎执行！" style="margin-bottom: 16px" />
          <el-form label-width="80px">
            <el-form-item label="备份路径">
              <el-input v-model="restorePath" placeholder="请输入备份文件路径（如 ./backup/xxx.sql）" />
            </el-form-item>
          </el-form>
          <el-popconfirm title="恢复到指定备份将覆盖当前所有数据，确定继续？" @confirm="handleRestore">
            <template #reference>
              <el-button type="danger" :loading="restoring" size="large" class="card-action">
                <el-icon><Warning /></el-icon> 执行恢复
              </el-button>
            </template>
          </el-popconfirm>
          <div v-if="restoreResult" class="result-box result-success">
            <el-icon><CircleCheck /></el-icon>
            <div><strong>恢复成功!</strong></div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { backupDatabase, restoreDatabase } from '@/api/admin'
import { ElMessage } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'

const backingUp = ref(false), restoring = ref(false)
const backupResult = ref(null), restoreResult = ref(false)
const restorePath = ref('')

function formatSize(bytes) {
  if (!bytes) return '-'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

async function handleBackup() {
  backingUp.value = true; backupResult.value = null
  try { const data = await backupDatabase(); backupResult.value = data; ElMessage.success('备份成功') } catch { } finally { backingUp.value = false }
}

async function handleRestore() {
  if (!restorePath.value.trim()) { ElMessage.warning('请输入备份文件路径'); return }
  restoring.value = true; restoreResult.value = false
  try { await restoreDatabase(restorePath.value); restoreResult.value = true; ElMessage.success('恢复成功') } catch { } finally { restoring.value = false }
}
</script>

<style scoped>
.backup-card {
  border-radius: var(--radius-lg) !important;
  text-align: center;
  padding: var(--spacing-md) 0;
}
.card-icon {
  width: 64px; height: 64px;
  border-radius: 16px;
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto var(--spacing-md);
}
.card-icon--blue { background: linear-gradient(135deg, #d9ecff, #ecf5ff); color: #409EFF; }
.card-icon--red  { background: linear-gradient(135deg, #fde2e2, #fef0f0); color: #F56C6C; }
.card-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  margin: 0 0 8px;
}
.card-desc {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin: 0 auto var(--spacing-lg);
  max-width: 320px;
  line-height: 1.6;
}
.card-action { width: 200px; }
.result-box {
  margin-top: var(--spacing-lg);
  padding: 14px 18px;
  background: #f0f9eb;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  gap: 10px;
  color: #67C23A;
  text-align: left;
}
.result-box p { margin: 2px 0 0; font-size: var(--font-size-xs); color: var(--text-secondary); }
.result-success { background: #f0f9eb; }
</style>
