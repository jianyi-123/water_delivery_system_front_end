<template>
  <div>
    <PageHeader title="订单管理" subtitle="查看和管理所有客户订单">
      <template #actions>
        <el-button type="primary" :icon="Refresh" @click="fetchOrders">刷新</el-button>
      </template>
    </PageHeader>

    <!-- 状态筛选 -->
    <div class="status-pills">
      <span
        v-for="opt in statusOptions"
        :key="opt.value"
        class="status-pill"
        :class="{ active: statusFilter === opt.value }"
        @click="statusFilter = opt.value; page = 1; fetchOrders()"
      >
        {{ opt.label }}
      </span>
    </div>

    <!-- 表格 -->
    <el-card shadow="hover">
      <el-table :data="orders" v-loading="loading" stripe highlight-current-row>
        <el-table-column prop="id" label="订单号" width="75" />
        <el-table-column prop="customerName" label="客户" min-width="90" />
        <el-table-column prop="productName" label="产品" min-width="130" />
        <el-table-column prop="quantity" label="数量" width="65" align="center" />
        <el-table-column label="单价" width="85">
          <template #default="{ row }">¥{{ Number(row.unitPrice).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="总金额" width="95">
          <template #default="{ row }">
            <strong>¥{{ Number(row.totalAmount).toFixed(2) }}</strong>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="105">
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
        <el-table-column prop="deliveryManName" label="送水员" min-width="90" />
        <el-table-column label="派单时间" width="170">
          <template #default="{ row }">{{ formatDate(row.dispatchTime) }}</template>
        </el-table-column>
        <el-table-column label="完成时间" width="170">
          <template #default="{ row }">{{ formatDate(row.completeTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="90" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status==='PLACED'"
              type="primary"
              size="small"
              @click="openDispatch(row)"
            >
              派单
            </el-button>
            <span v-else class="no-action">-</span>
          </template>
        </el-table-column>
        <template #empty>
          <EmptyState icon="Document" title="暂无订单" />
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

    <!-- 派单弹窗 -->
    <el-dialog v-model="dispatchVisible" title="派单" width="460px">
      <el-form label-width="90px">
        <el-form-item label="订单号">
          <el-tag>{{ dispatchForm.orderId }}</el-tag>
        </el-form-item>
        <el-form-item label="选择送水员">
          <el-select
            v-model="dispatchForm.deliveryManId"
            placeholder="请选择送水员"
            filterable
            style="width: 100%"
          >
            <el-option
              v-for="dm in deliveryMen"
              :key="dm.id"
              :label="`${dm.name} (${dm.phone})`"
              :value="dm.id"
            />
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
import { OrderStatusMap, OrderStatusColorMap } from '@/utils/enums'
import { formatDate } from '@/utils/format'
import { ElMessage } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'
import EmptyState from '@/components/EmptyState.vue'

const orders = ref([])
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const total = ref(0)
const statusFilter = ref('')

const statusOptions = [
  { label: '全部', value: '' },
  { label: '已下单', value: '已下单' },
  { label: '配送中', value: '派单' },
  { label: '已完成', value: '完成' },
  { label: '已取消', value: '已取消' }
]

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
.no-action { color: var(--text-placeholder); }
</style>
