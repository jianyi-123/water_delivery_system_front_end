<template>
  <div class="page">
    <h3 class="page-title">订单管理</h3>

    <div class="filter-bar">
      <span>状态筛选：</span>
      <el-select v-model="statusFilter" placeholder="全部" clearable style="width: 140px" @change="fetchOrders">
        <el-option v-for="opt in OrderStatusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
      </el-select>
    </div>

    <el-table :data="orders" v-loading="loading" stripe style="margin-top: 16px">
      <el-table-column prop="id" label="订单号" width="70" />
      <el-table-column prop="customerName" label="客户" min-width="80" />
      <el-table-column prop="productName" label="产品" min-width="120" />
      <el-table-column prop="quantity" label="数量" width="60" />
      <el-table-column label="单价" width="80">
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
      <el-table-column label="派单时间" width="160">
        <template #default="{ row }">{{ formatDate(row.dispatchTime) }}</template>
      </el-table-column>
      <el-table-column label="完成时间" width="160">
        <template #default="{ row }">{{ formatDate(row.completeTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status === 'PLACED'" type="primary" size="small" @click="openDispatch(row)">派单</el-button>
          <span v-else style="color: #c0c4cc">-</span>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-wrap">
      <el-pagination v-model:current-page="page" :page-size="size" :total="total" layout="total, prev, pager, next" @current-change="fetchOrders" />
    </div>

    <el-dialog v-model="dispatchVisible" title="派单" width="400px">
      <el-form label-width="80px">
        <el-form-item label="订单号"><span>{{ dispatchForm.orderId }}</span></el-form-item>
        <el-form-item label="选择送水员">
          <el-select v-model="dispatchForm.deliveryManId" placeholder="请选择送水员" style="width: 100%">
            <el-option v-for="dm in deliveryMen" :key="dm.id" :label="dm.name + ' (' + dm.phone + ')'" :value="dm.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dispatchVisible = false">取消</el-button>
        <el-button type="primary" :loading="dispatching" @click="handleDispatch">确认派单</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getAllOrders, dispatchOrder } from '@/api/order'
import { getDeliveryManList } from '@/api/deliveryMan'
import { OrderStatusMap, OrderStatusColorMap, OrderStatusOptions } from '@/utils/enums'
import { formatDate } from '@/utils/format'
import { ElMessage } from 'element-plus'

const orders = ref([])
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const total = ref(0)
const statusFilter = ref('')

const dispatchVisible = ref(false)
const dispatching = ref(false)
const deliveryMen = ref([])
const dispatchForm = ref({ orderId: null, deliveryManId: null })

async function fetchOrders() {
  loading.value = true
  try {
    const data = await getAllOrders(page.value, size.value, statusFilter.value || undefined)
    orders.value = data.records || []
    total.value = data.total || 0
  } catch { } finally { loading.value = false }
}

async function openDispatch(row) {
  dispatchForm.value = { orderId: row.id, deliveryManId: null }
  dispatchVisible.value = true
  try {
    const data = await getDeliveryManList(1, 100)
    deliveryMen.value = data.records || []
  } catch { deliveryMen.value = [] }
}

async function handleDispatch() {
  if (!dispatchForm.value.deliveryManId) {
    ElMessage.warning('请选择送水员')
    return
  }
  dispatching.value = true
  try {
    await dispatchOrder(dispatchForm.value.orderId, dispatchForm.value.deliveryManId)
    ElMessage.success('派单成功')
    dispatchVisible.value = false
    fetchOrders()
  } catch { } finally { dispatching.value = false }
}

onMounted(() => { fetchOrders() })
</script>

<style scoped>
.page { max-width: 1300px; }
.page-title { margin-bottom: 16px; color: #303133; }
.filter-bar { display: flex; align-items: center; gap: 8px; color: #606266; }
.pagination-wrap { margin-top: 16px; display: flex; justify-content: flex-end; }
</style>
