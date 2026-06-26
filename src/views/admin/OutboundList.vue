<template>
  <div>
    <PageHeader title="出库记录" subtitle="查看派单自动生成的出库记录" />

    <div class="filter-bar">
      <span class="filter-label">按订单号查询</span>
      <el-input v-model="orderIdFilter" placeholder="输入订单ID" style="width: 200px" clearable @keyup.enter="searchByOrder">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-button type="primary" @click="searchByOrder">查询</el-button>
      <el-button @click="resetFilter">显示全部</el-button>
    </div>

    <el-card shadow="hover">
      <el-table :data="list" v-loading="loading" stripe highlight-current-row>
        <el-table-column prop="id" label="ID" width="65" />
        <el-table-column prop="orderId" label="订单号" width="85" />
        <el-table-column prop="productName" label="产品" min-width="140" />
        <el-table-column prop="quantity" label="数量" width="80" align="center" />
        <el-table-column label="出库单价" width="105">
          <template #default="{ row }">¥{{ Number(row.unitPriceOut).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="deliveryManName" label="送水员" min-width="100" />
        <el-table-column label="出库时间" width="170">
          <template #default="{ row }">{{ formatDate(row.outboundTime) }}</template>
        </el-table-column>
        <template #empty>
          <EmptyState icon="Box" title="暂无出库记录" />
        </template>
      </el-table>

      <div class="pagination-wrap" v-if="!isSearching && total > 0">
        <span class="total-text">共 {{ total }} 条记录</span>
        <el-pagination v-model:current-page="page" :page-size="size" :total="total" layout="prev, pager, next" @current-change="fetchData" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getOutboundList, getOutboundByOrder } from '@/api/outbound'
import { formatDate } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import EmptyState from '@/components/EmptyState.vue'

const list = ref([]), loading = ref(false), page = ref(1), size = ref(10), total = ref(0)
const orderIdFilter = ref(''), isSearching = ref(false)

async function fetchData() {
  loading.value = true
  try { const data = await getOutboundList(page.value, size.value); list.value = data.records || []; total.value = data.total || 0 } catch { } finally { loading.value = false }
}

async function searchByOrder() {
  const id = orderIdFilter.value.trim()
  if (!id) { resetFilter(); return }
  loading.value = true; isSearching.value = true
  try { const data = await getOutboundByOrder(Number(id)); list.value = Array.isArray(data) ? data : [data]; total.value = list.value.length } catch { } finally { loading.value = false }
}

function resetFilter() { orderIdFilter.value = ''; isSearching.value = false; page.value = 1; fetchData() }

onMounted(() => { fetchData() })
</script>
