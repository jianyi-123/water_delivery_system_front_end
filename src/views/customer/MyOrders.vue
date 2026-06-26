<template>
  <div>
    <PageHeader title="我的订单" subtitle="查看和管理您的所有订水记录" />

    <!-- 状态筛选 -->
    <div class="status-pills">
      <span
        v-for="opt in statusOptions"
        :key="opt.value"
        class="status-pill"
        :class="{ active: activeStatus === opt.value }"
        @click="activeStatus = opt.value"
      >
        {{ opt.label }}
        <span v-if="opt.count !== undefined" class="pill-count">{{ opt.count }}</span>
      </span>
    </div>

    <!-- 表格 -->
    <el-card shadow="hover">
      <el-table :data="filteredOrders" v-loading="loading" stripe highlight-current-row>
        <el-table-column prop="id" label="订单号" width="80" />
        <el-table-column prop="productName" label="产品" min-width="140" />
        <el-table-column prop="quantity" label="数量（桶）" width="100" align="center" />
        <el-table-column label="单价" width="90">
          <template #default="{ row }">¥{{ Number(row.unitPrice).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="总金额" width="100">
          <template #default="{ row }">
            <strong>¥{{ Number(row.totalAmount).toFixed(2) }}</strong>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="OrderStatusColorMap[row.status]" size="small" effect="plain">
              <el-icon style="margin-right:2px">
                <Clock v-if="row.status==='PLACED'" />
                <Van v-else-if="row.status==='DISPATCHED'" />
                <Check v-else-if="row.status==='COMPLETED'" />
                <Close v-else />
              </el-icon>
              {{ OrderStatusMap[row.status] || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="下单时间" width="170">
          <template #default="{ row }">{{ formatDate(row.orderTime) }}</template>
        </el-table-column>
        <el-table-column prop="deliveryManName" label="送水员" min-width="100" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <template v-if="row.status==='PLACED'">
              <el-popconfirm title="确定取消该订单？" @confirm="handleCancel(row.id)">
                <template #reference>
                  <el-button type="danger" size="small" plain>取消</el-button>
                </template>
              </el-popconfirm>
            </template>
            <template v-else-if="row.status==='DISPATCHED'">
              <el-popconfirm title="确认已收到水？" @confirm="handleComplete(row.id)">
                <template #reference>
                  <el-button type="success" size="small">确认收货</el-button>
                </template>
              </el-popconfirm>
            </template>
            <span v-else class="no-action">-</span>
          </template>
        </el-table-column>
        <template #empty>
          <EmptyState icon="Document" title="还没有订单" description="去首页浏览产品并下单吧" />
        </template>
      </el-table>

      <div class="pagination-wrap" v-if="total > 0">
        <span class="total-text">共 {{ total }} 条记录</span>
        <el-pagination
          v-model:current-page="page"
          :page-size="size"
          :total="total"
          layout="prev, pager, next"
          @current-change="fetchOrders"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getMyOrders, cancelOrder, completeOrder } from '@/api/order'
import { OrderStatusMap, OrderStatusColorMap } from '@/utils/enums'
import { formatDate } from '@/utils/format'
import { ElMessage } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'
import EmptyState from '@/components/EmptyState.vue'

const emit = defineEmits(['balance-changed'])

const orders = ref([])
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const total = ref(0)
const activeStatus = ref('')

const statusOptions = [
  { label: '全部', value: '' },
  { label: '已下单', value: 'PLACED' },
  { label: '配送中', value: 'DISPATCHED' },
  { label: '已完成', value: 'COMPLETED' },
  { label: '已取消', value: 'CANCELLED' }
]

const filteredOrders = computed(() => {
  if (!activeStatus.value) return orders.value
  return orders.value.filter(o => o.status === activeStatus.value)
})

async function fetchOrders() {
  loading.value = true
  try {
    const data = await getMyOrders(page.value, size.value)
    orders.value = data.records || []
    total.value = data.total || 0
  } catch { } finally { loading.value = false }
}

async function handleCancel(id) {
  try {
    await cancelOrder(id)
    ElMessage.success('订单已取消，金额已退回余额')
    emit('balance-changed')
    fetchOrders()
  } catch { }
}

async function handleComplete(id) {
  try {
    await completeOrder(id)
    ElMessage.success('已确认收货')
    fetchOrders()
  } catch { }
}

onMounted(() => { fetchOrders() })
</script>

<style scoped>
.no-action {
  color: var(--text-placeholder);
}
</style>
