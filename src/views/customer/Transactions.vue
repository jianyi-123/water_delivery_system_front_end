<template>
  <div>
    <PageHeader title="费用流水" subtitle="查看所有账户变动记录" />

    <!-- 顶部汇总 -->
    <el-row :gutter="16" class="summary-row">
      <el-col :span="8">
        <div class="summary-card summary-card--green">
          <span class="summary-label">总收入</span>
          <span class="summary-value">¥{{ totalIncome.toFixed(2) }}</span>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="summary-card summary-card--red">
          <span class="summary-label">总支出</span>
          <span class="summary-value">¥{{ totalExpense.toFixed(2) }}</span>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="summary-card summary-card--blue">
          <span class="summary-label">当前余额</span>
          <span class="summary-value">¥{{ latestBalance.toFixed(2) }}</span>
        </div>
      </el-col>
    </el-row>

    <!-- 筛选 -->
    <div class="status-pills">
      <span
        v-for="opt in typeOptions"
        :key="opt.value"
        class="status-pill"
        :class="{ active: activeType === opt.value }"
        @click="activeType = opt.value"
      >
        {{ opt.label }}
      </span>
    </div>

    <!-- 表格 -->
    <el-card shadow="hover">
      <el-table :data="filteredList" v-loading="loading" stripe highlight-current-row>
        <el-table-column prop="id" label="流水号" width="80" />
        <el-table-column label="类型" width="110">
          <template #default="{ row }">
            <el-tag :type="TransactionTypeColorMap[row.type]" size="small" effect="plain">
              <el-icon style="margin-right:2px">
                <Top v-if="row.type==='RECHARGE' || row.type==='充值'" />
                <Bottom v-else-if="row.type==='CONSUME' || row.type==='消费'" />
                <Back v-else-if="row.type==='REFUND' || row.type==='退款'" />
                <Discount v-else />
              </el-icon>
              {{ TransactionTypeMap[row.type] || row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="变动金额" width="130" align="right">
          <template #default="{ row }">
            <span
              class="amount-cell"
              :class="row.type==='RECHARGE'||row.type==='REFUND'?'amount-plus':'amount-minus'"
            >
              {{ row.type==='RECHARGE'||row.type==='REFUND'?'+':'-' }}¥{{ Math.abs(Number(row.changeAmount)).toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="余额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ Number(row.balanceAfter).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="时间" width="170">
          <template #default="{ row }">{{ formatDate(row.createTime) }}</template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="180" show-overflow-tooltip />
        <template #empty>
          <EmptyState icon="Money" title="暂无交易记录" description="充值或下单后将在这里显示" />
        </template>
      </el-table>

      <div class="pagination-wrap" v-if="total > 0">
        <span class="total-text">共 {{ total }} 条记录</span>
        <el-pagination
          v-model:current-page="page"
          :page-size="size"
          :total="total"
          layout="prev, pager, next"
          @current-change="fetchData"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getMyTransactions } from '@/api/transaction'
import { TransactionTypeMap, TransactionTypeColorMap } from '@/utils/enums'
import { formatDate } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import EmptyState from '@/components/EmptyState.vue'

const list = ref([])
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const total = ref(0)
const activeType = ref('')

const typeOptions = [
  { label: '全部', value: '' },
  { label: '充值', value: 'RECHARGE' },
  { label: '消费', value: 'CONSUME' },
  { label: '退款', value: 'REFUND' }
]

const filteredList = computed(() => {
  if (!activeType.value) return list.value
  return list.value.filter(t => t.type === activeType.value)
})

const totalIncome = computed(() =>
  list.value
    .filter(t => t.type === 'RECHARGE' || t.type === 'REFUND')
    .reduce((s, t) => s + Math.abs(Number(t.changeAmount)), 0)
)
const totalExpense = computed(() =>
  list.value
    .filter(t => t.type === 'CONSUME')
    .reduce((s, t) => s + Math.abs(Number(t.changeAmount)), 0)
)
const latestBalance = computed(() => {
  if (list.value.length > 0) return Number(list.value[0].balanceAfter)
  return 0
})

async function fetchData() {
  loading.value = true
  try {
    const data = await getMyTransactions(page.value, size.value)
    list.value = data.records || []
    total.value = data.total || 0
  } catch { } finally { loading.value = false }
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.summary-row {
  margin-bottom: var(--spacing-lg);
}
.summary-card {
  border-radius: var(--radius-md);
  padding: var(--spacing-md) var(--spacing-lg);
  color: #fff;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.summary-card--green  { background: linear-gradient(135deg, #67C23A, #85ce61); }
.summary-card--red    { background: linear-gradient(135deg, #F56C6C, #f78989); }
.summary-card--blue   { background: linear-gradient(135deg, #409EFF, #66b1ff); }
.summary-label {
  font-size: var(--font-size-xs);
  opacity: 0.9;
}
.summary-value {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
}

.amount-cell {
  font-weight: var(--font-weight-semibold);
}
.amount-plus { color: var(--color-success); }
.amount-minus { color: var(--color-danger); }
</style>
