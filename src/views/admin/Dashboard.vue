<template>
  <div>
    <PageHeader title="数据统计" subtitle="概览系统运营数据" />

    <!-- ========== 统计卡片 ========== -->
    <el-row :gutter="16" class="stat-row">
      <el-col :xs="12" :sm="6">
        <StatCard
          label="本月订单总数"
          :value="totalOrders"
          icon="Document"
          color="blue"
          :trend="12"
        />
      </el-col>
      <el-col :xs="12" :sm="6">
        <StatCard
          label="本月配送量（桶）"
          :value="totalDeliveryQty"
          icon="Van"
          color="orange"
          :trend="8"
        />
      </el-col>
      <el-col :xs="12" :sm="6">
        <StatCard
          label="送水员人数"
          :value="totalDeliveryMen"
          icon="User"
          color="green"
        />
      </el-col>
      <el-col :xs="12" :sm="6">
        <StatCard
          label="活跃客户数"
          :value="activeCustomers"
          icon="UserFilled"
          color="purple"
          :trend="5"
        />
      </el-col>
    </el-row>

    <!-- ========== 月份筛选 ========== -->
    <div class="filter-bar">
      <span class="filter-label">📅 统计月份</span>
      <el-date-picker
        v-model="month"
        type="month"
        value-format="YYYY-MM"
        placeholder="选择月份"
        @change="fetchData"
      />
    </div>

    <!-- ========== 图表区 ========== -->
    <el-row :gutter="20">
      <!-- 送水员月度送水量 — CSS 条形图 -->
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="chart-header">
              <span class="chart-title">送水员月度送水量</span>
              <el-tag size="small">桶</el-tag>
            </div>
          </template>

          <div v-loading="loading1">
            <div v-if="staffStats.length > 0" class="bar-chart">
              <div
                v-for="item in staffStats"
                :key="item.deliveryManId"
                class="bar-row"
              >
                <div class="bar-label">{{ item.deliveryManName }}</div>
                <div class="bar-track">
                  <div
                    class="bar-fill"
                    :style="{ width: barWidth(item.totalQuantity, staffMaxQty) }"
                  ></div>
                </div>
                <div class="bar-value">{{ item.totalQuantity }} 桶</div>
              </div>
            </div>
            <EmptyState v-else icon="Van" title="暂无送水数据" description="该月份暂无配送记录" />
          </div>
        </el-card>
      </el-col>

      <!-- 客户用水量 Top10 — 排名列表 -->
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="chart-header">
              <span class="chart-title">客户用水量 Top10</span>
              <el-tag size="small">桶</el-tag>
            </div>
          </template>

          <div v-loading="loading2">
            <div v-if="topCustomers.length > 0" class="rank-list">
              <div
                v-for="(item, idx) in topCustomers"
                :key="item.customerId"
                class="rank-row"
              >
                <div class="rank-badge" :class="'rank-' + (idx + 1)">
                  <span v-if="idx === 0">🥇</span>
                  <span v-else-if="idx === 1">🥈</span>
                  <span v-else-if="idx === 2">🥉</span>
                  <span v-else>{{ idx + 1 }}</span>
                </div>
                <div class="rank-info">
                  <div class="rank-name">{{ item.customerName }}</div>
                  <div class="rank-addr">{{ item.address }}</div>
                </div>
                <div class="rank-qty">
                  <span class="rank-qty-num">{{ item.totalQuantity }}</span>
                  <span class="rank-qty-unit">桶</span>
                </div>
              </div>
            </div>
            <EmptyState v-else icon="UserFilled" title="暂无客户数据" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- ========== 最近订单 ========== -->
    <el-card shadow="hover" class="recent-orders" style="margin-top: 20px">
      <template #header>
        <div class="chart-header">
          <span class="chart-title">最近订单</span>
          <el-button text type="primary" @click="$router.push('/admin/orders')">
            查看全部 <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
      </template>
      <el-table :data="recentOrders" v-loading="loading3" stripe size="small">
        <el-table-column prop="id" label="订单号" width="70" />
        <el-table-column prop="customerName" label="客户" min-width="80" />
        <el-table-column prop="productName" label="产品" min-width="120" />
        <el-table-column prop="quantity" label="数量" width="60" />
        <el-table-column label="金额" width="90">
          <template #default="{ row }">¥{{ Number(row.totalAmount).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="OrderStatusColorMap[row.status]" size="small" effect="plain">
              {{ OrderStatusMap[row.status] || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="时间" width="160">
          <template #default="{ row }">{{ formatDate(row.orderTime) }}</template>
        </el-table-column>
        <template #empty>
          <EmptyState icon="Document" title="暂无订单" />
        </template>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getStaffDeliveryStats, getTopCustomers } from '@/api/statistics'
import { getAllOrders } from '@/api/order'
import { OrderStatusMap, OrderStatusColorMap } from '@/utils/enums'
import { formatDate } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import EmptyState from '@/components/EmptyState.vue'

const month = ref(getCurrentMonth())
const staffStats = ref([])
const topCustomers = ref([])
const recentOrders = ref([])
const loading1 = ref(false)
const loading2 = ref(false)
const loading3 = ref(false)

// 统计汇总
const totalOrders = computed(() => recentOrders.value.length)
const totalDeliveryQty = computed(() => staffStats.value.reduce((s, i) => s + (i.totalQuantity || 0), 0))
const totalDeliveryMen = computed(() => staffStats.value.length)
const activeCustomers = computed(() => topCustomers.value.length)

// 条形图最大值
const staffMaxQty = computed(() => {
  if (staffStats.value.length === 0) return 1
  return Math.max(...staffStats.value.map(i => i.totalQuantity || 0))
})

function barWidth(val, max) {
  if (!max || max === 0) return '0%'
  return (val / max * 100).toFixed(1) + '%'
}

function getCurrentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

async function fetchData() {
  if (!month.value) return
  loading1.value = true
  loading2.value = true
  loading3.value = true
  try {
    const [staff, customers, orders] = await Promise.all([
      getStaffDeliveryStats(month.value),
      getTopCustomers(month.value),
      getAllOrders(1, 5)
    ])
    staffStats.value = staff || []
    topCustomers.value = customers || []
    recentOrders.value = (orders?.records || []).slice(0, 5)
  } catch {
    // handled
  } finally {
    loading1.value = false
    loading2.value = false
    loading3.value = false
  }
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.stat-row {
  margin-bottom: var(--spacing-lg);
}

/* 图表卡片 */
.chart-card {
  border-radius: var(--radius-lg) !important;
}
.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.chart-title {
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-size-base);
  color: var(--text-primary);
}

/* ---- CSS 条形图 ---- */
.bar-chart {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.bar-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.bar-label {
  width: 72px;
  font-size: var(--font-size-sm);
  color: var(--text-regular);
  text-align: right;
  flex-shrink: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bar-track {
  flex: 1;
  height: 24px;
  background: var(--bg-hover);
  border-radius: 12px;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #409EFF, #66b1ff);
  border-radius: 12px;
  transition: width 0.6s ease;
  min-width: 4px;
}
.bar-value {
  width: 60px;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  flex-shrink: 0;
}

/* ---- 排名列表 ---- */
.rank-list {
  display: flex;
  flex-direction: column;
}
.rank-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-lighter);
}
.rank-row:last-child {
  border-bottom: none;
}
.rank-badge {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-bold);
  color: var(--text-secondary);
  flex-shrink: 0;
}
.rank-1, .rank-2, .rank-3 {
  font-size: 20px;
}
.rank-info {
  flex: 1;
  min-width: 0;
}
.rank-name {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--text-primary);
}
.rank-addr {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.rank-qty {
  display: flex;
  align-items: baseline;
  gap: 2px;
  flex-shrink: 0;
}
.rank-qty-num {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-bold);
  color: var(--color-primary);
}
.rank-qty-unit {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}
</style>
