<template>
  <div class="page">
    <h3 class="page-title">出库记录</h3>

    <!-- 按订单查询 -->
    <div class="filter-bar">
      <span>按订单号查询：</span>
      <el-input v-model="orderIdFilter" placeholder="输入订单ID" style="width: 180px" clearable @keyup.enter="searchByOrder" />
      <el-button type="primary" @click="searchByOrder">查询</el-button>
      <el-button @click="resetFilter">显示全部</el-button>
    </div>

    <el-table :data="list" v-loading="loading" stripe style="margin-top: 16px">
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column prop="orderId" label="订单号" width="80" />
      <el-table-column prop="productName" label="产品" min-width="120" />
      <el-table-column prop="quantity" label="数量" width="80" />
      <el-table-column label="出库单价" width="100">
        <template #default="{ row }">¥{{ Number(row.unitPriceOut).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column prop="deliveryManName" label="送水员" min-width="80" />
      <el-table-column label="出库时间" width="160">
        <template #default="{ row }">{{ formatDate(row.outboundTime) }}</template>
      </el-table-column>
    </el-table>

    <div class="pagination-wrap" v-if="!isSearching">
      <el-pagination v-model:current-page="page" :page-size="size" :total="total" layout="total, prev, pager, next" @current-change="fetchData" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getOutboundList, getOutboundByOrder } from '@/api/outbound'
import { formatDate } from '@/utils/format'

const list = ref([]), loading = ref(false), page = ref(1), size = ref(10), total = ref(0)
const orderIdFilter = ref('')
const isSearching = ref(false)

async function fetchData() {
  loading.value = true
  try {
    const data = await getOutboundList(page.value, size.value)
    list.value = data.records || []
    total.value = data.total || 0
  } catch { } finally { loading.value = false }
}

async function searchByOrder() {
  const id = orderIdFilter.value.trim()
  if (!id) { resetFilter(); return }
  loading.value = true; isSearching.value = true
  try {
    const data = await getOutboundByOrder(Number(id))
    list.value = Array.isArray(data) ? data : [data]
    total.value = list.value.length
  } catch { } finally { loading.value = false }
}

function resetFilter() {
  orderIdFilter.value = ''
  isSearching.value = false
  page.value = 1
  fetchData()
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.page { max-width: 1100px; }
.page-title { margin-bottom: 12px; color: #303133; }
.filter-bar { display: flex; align-items: center; gap: 8px; color: #606266; }
.pagination-wrap { margin-top: 16px; display: flex; justify-content: flex-end; }
</style>
