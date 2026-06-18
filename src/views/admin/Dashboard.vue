<template>
  <div class="page">
    <h3 class="page-title">数据统计</h3>

    <div class="filter-bar">
      <span>选择月份：</span>
      <el-month-picker
        v-model="month"
        value-format="YYYY-MM"
        placeholder="选择月份"
        @change="fetchData"
      />
    </div>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span class="card-title">送水员月度送水量</span>
          </template>
          <el-table :data="staffStats" v-loading="loading1" stripe>
            <el-table-column prop="deliveryManId" label="编号" width="80" />
            <el-table-column prop="deliveryManName" label="送水员" min-width="120" />
            <el-table-column prop="totalQuantity" label="送水数量（桶）" min-width="140" sortable />
          </el-table>
          <div v-if="staffStats.length === 0 && !loading1" class="empty-hint">暂无数据</div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span class="card-title">客户用水量 Top10</span>
          </template>
          <el-table :data="topCustomers" v-loading="loading2" stripe>
            <el-table-column type="index" label="排名" width="60" />
            <el-table-column prop="customerName" label="客户" min-width="100" />
            <el-table-column prop="address" label="地址" min-width="140" />
            <el-table-column prop="phone" label="电话" min-width="120" />
            <el-table-column prop="totalQuantity" label="用水量（桶）" min-width="120" sortable />
          </el-table>
          <div v-if="topCustomers.length === 0 && !loading2" class="empty-hint">暂无数据</div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getStaffDeliveryStats, getTopCustomers } from '@/api/statistics'

const month = ref(getCurrentMonth())
const staffStats = ref([])
const topCustomers = ref([])
const loading1 = ref(false)
const loading2 = ref(false)

function getCurrentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

async function fetchData() {
  if (!month.value) return
  loading1.value = true
  loading2.value = true
  try {
    const [staff, customers] = await Promise.all([
      getStaffDeliveryStats(month.value),
      getTopCustomers(month.value)
    ])
    staffStats.value = staff || []
    topCustomers.value = customers || []
  } catch {
    // handled
  } finally {
    loading1.value = false
    loading2.value = false
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.page { max-width: 1100px; }
.page-title { margin-bottom: 16px; color: #303133; }

.filter-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #606266;
}

.card-title {
  font-weight: 600;
  color: #303133;
}

.empty-hint {
  text-align: center;
  padding: 40px 0;
  color: #909399;
}
</style>
