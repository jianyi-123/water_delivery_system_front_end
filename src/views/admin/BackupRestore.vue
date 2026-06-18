<template>
  <div class="page">
    <h3 class="page-title">数据备份与恢复</h3>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card shadow="never">
          <template #header><span class="card-title">数据库备份</span></template>
          <p style="color: #606266; margin-bottom: 16px;">将当前数据库数据导出为备份文件，建议定期执行。</p>
          <el-button type="primary" :loading="backingUp" :icon="Download" @click="handleBackup">执行备份</el-button>
          <div v-if="backupResult" class="result-box">
            <p><strong>备份成功!</strong></p>
            <p v-if="backupResult.fileName">文件：{{ backupResult.fileName }}</p>
            <p v-if="backupResult.size">大小：{{ backupResult.size }}</p>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never">
          <template #header><span class="card-title">数据库恢复</span></template>
          <el-alert type="warning" :closable="false" title="恢复操作将覆盖现有数据，请谨慎执行！" show-icon style="margin-bottom: 16px;" />
          <el-form label-width="80px">
            <el-form-item label="备份路径">
              <el-input v-model="restorePath" placeholder="请输入备份文件路径" />
            </el-form-item>
          </el-form>
          <el-popconfirm title="恢复到指定备份将覆盖当前所有数据，确定继续？" @confirm="handleRestore">
            <template #reference>
              <el-button type="danger" :loading="restoring">执行恢复</el-button>
            </template>
          </el-popconfirm>
          <div v-if="restoreResult" class="result-box success">
            <p><strong>恢复成功!</strong></p>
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

const backingUp = ref(false)
const restoring = ref(false)
const backupResult = ref(null)
const restoreResult = ref(false)
const restorePath = ref('')

async function handleBackup() {
  backingUp.value = true
  backupResult.value = null
  try {
    const data = await backupDatabase()
    backupResult.value = data
    ElMessage.success('备份成功')
  } catch { } finally { backingUp.value = false }
}

async function handleRestore() {
  if (!restorePath.value.trim()) {
    ElMessage.warning('请输入备份文件路径')
    return
  }
  restoring.value = true
  restoreResult.value = false
  try {
    await restoreDatabase(restorePath.value)
    restoreResult.value = true
    ElMessage.success('恢复成功')
  } catch { } finally { restoring.value = false }
}
</script>

<style scoped>
.page { max-width: 1100px; }
.page-title { margin-bottom: 16px; color: #303133; }
.card-title { font-weight: 600; }
.result-box { margin-top: 16px; padding: 12px 16px; background: #f0f9eb; border-radius: 6px; color: #67c23a; }
.result-box p { margin: 4px 0; }
.result-box.success { background: #f0f9eb; color: #67c23a; }
</style>
