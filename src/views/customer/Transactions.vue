<template>
  <div class="page">
    <h3 class="page-title">费用流水</h3>

    <el-table :data="list" v-loading="loading" stripe>
      <el-table-column prop="id" label="流水号" width="70" />
      <el-table-column label="类型" width="100">
        <template #default="{ row }">
          <el-tag :type="TransactionTypeColorMap[row.type]" size="small">
            {{ TransactionTypeMap[row.type] || row.type }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="变动金额" width="120">
        <template #default="{ row }">
          <span :style="{ color: (row.type === 'RECHARGE' || row.type === '充值') ? '#67c23a' : '#f56c6c', fontWeight: 'bold' }">
            {{ (row.type === 'RECHARGE' || row.type === '充值') ? '+' : '-' }}¥{{ Number(row.changeAmount).toFixed(2) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="余额" width="100">
        <template #default="{ row }">¥{{ Number(row.balanceAfter).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="时间" width="160">
        <template #default="{ row }">{{ formatDate(row.createTime) }}</template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" min-width="150" />
    </el-table>

    <div class="pagination-wrap">
      <el-pagination v-model:current-page="page" :page-size="size" :total="total" layout="total, prev, pager, next" @current-change="fetchData" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getMyTransactions } from '@/api/transaction'
import { TransactionTypeMap, TransactionTypeColorMap } from '@/utils/enums'
import { formatDate } from '@/utils/format'

const list = ref([]), loading = ref(false), page = ref(1), size = ref(10), total = ref(0)

async function fetchData() {
  loading.value = true
  try { const data = await getMyTransactions(page.value, size.value); list.value = data.records || []; total.value = data.total || 0 } catch { } finally { loading.value = false }
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.page { max-width: 1100px; }
.page-title { margin-bottom: 16px; color: #303133; }
.pagination-wrap { margin-top: 16px; display: flex; justify-content: flex-end; }
</style>
