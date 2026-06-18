<template>
  <div class="page">
    <h3 class="page-title">我的订单</h3>

    <el-table :data="orders" v-loading="loading" stripe>
      <el-table-column prop="id" label="订单号" width="70" />
      <el-table-column prop="productName" label="产品" min-width="120" />
      <el-table-column prop="quantity" label="数量（桶）" width="100" />
      <el-table-column label="单价" width="90">
        <template #default="{ row }">¥{{ Number(row.unitPrice).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="总金额" width="90">
        <template #default="{ row }">¥{{ Number(row.totalAmount).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="OrderStatusColorMap[row.status]" size="small">
            {{ OrderStatusMap[row.status] || row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="下单时间" width="160">
        <template #default="{ row }">{{ formatDate(row.orderTime) }}</template>
      </el-table-column>
      <el-table-column prop="deliveryManName" label="送水员" min-width="80" />
      <el-table-column label="操作" width="140" fixed="right">
        <template #default="{ row }">
          <el-popconfirm
            v-if="row.status === 'PLACED'"
            title="确定取消该订单？"
            @confirm="handleCancel(row.id)"
          >
            <template #reference>
              <el-button type="danger" size="small">取消订单</el-button>
            </template>
          </el-popconfirm>
          <el-popconfirm
            v-if="row.status === 'DISPATCHED'"
            title="确认已收到水？"
            @confirm="handleComplete(row.id)"
          >
            <template #reference>
              <el-button type="success" size="small">确认收货</el-button>
            </template>
          </el-popconfirm>
          <span v-if="row.status === 'COMPLETED' || row.status === 'CANCELLED'" style="color: #c0c4cc">-</span>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-wrap">
      <el-pagination v-model:current-page="page" :page-size="size" :total="total" layout="total, prev, pager, next" @current-change="fetchOrders" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getMyOrders, cancelOrder, completeOrder } from '@/api/order'
import { OrderStatusMap, OrderStatusColorMap } from '@/utils/enums'
import { formatDate } from '@/utils/format'
import { ElMessage } from 'element-plus'

const orders = ref([])
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const total = ref(0)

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
    ElMessage.success('订单已取消')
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
.page { max-width: 1100px; }
.page-title { margin-bottom: 16px; color: #303133; }
.pagination-wrap { margin-top: 16px; display: flex; justify-content: flex-end; }
</style>
