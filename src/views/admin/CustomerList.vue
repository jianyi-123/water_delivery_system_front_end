<template>
  <div>
    <PageHeader title="客户管理" subtitle="查看管理所有注册客户" />

    <div class="filter-bar">
      <el-input v-model="search" placeholder="搜索姓名/电话..." :prefix-icon="Search" clearable style="width: 260px" />
    </div>

    <el-card shadow="hover">
      <el-table :data="filteredList" v-loading="loading" stripe highlight-current-row>
        <el-table-column prop="id" label="ID" width="55" />
        <el-table-column prop="name" label="姓名" min-width="90" />
        <el-table-column prop="username" label="用户名" min-width="100" />
        <el-table-column prop="phone" label="电话" width="130" />
        <el-table-column prop="address" label="地址" min-width="180" show-overflow-tooltip />
        <el-table-column label="余额" width="100">
          <template #default="{ row }">
            <span :class="{ 'low-balance': Number(row.balance) < 10 }">
              ¥{{ Number(row.balance).toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="注册时间" width="170">
          <template #default="{ row }">{{ formatDate(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="openDetail(row.id)">详情</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <EmptyState icon="UserFilled" title="暂无客户" />
        </template>
      </el-table>

      <div class="pagination-wrap" v-if="total > 0">
        <span class="total-text">共 {{ total }} 条记录</span>
        <el-pagination v-model:current-page="page" :page-size="size" :total="total" layout="prev, pager, next" @current-change="fetchData" />
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="客户详情" width="520px">
      <template v-if="detail">
        <div class="detail-header">
          <el-avatar :size="56" class="detail-avatar">{{ detail.name?.charAt(0) }}</el-avatar>
          <div>
            <strong>{{ detail.name }}</strong>
            <p>@{{ detail.username }}</p>
          </div>
        </div>
        <el-descriptions :column="2" border style="margin-top: 16px">
          <el-descriptions-item label="电话">{{ detail.phone }}</el-descriptions-item>
          <el-descriptions-item label="余额">
            <span class="info-balance">¥{{ Number(detail.balance).toFixed(2) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="地址" :span="2">{{ detail.address }}</el-descriptions-item>
          <el-descriptions-item label="注册时间">{{ formatDate(detail.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="ID">{{ detail.id }}</el-descriptions-item>
        </el-descriptions>
      </template>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getCustomerList, getCustomerDetail } from '@/api/customer'
import { formatDate } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import EmptyState from '@/components/EmptyState.vue'

const list = ref([]), loading = ref(false), page = ref(1), size = ref(10), total = ref(0)
const search = ref('')
const detailVisible = ref(false), detail = ref(null)

const filteredList = computed(() => {
  if (!search.value) return list.value
  const kw = search.value.toLowerCase()
  return list.value.filter(c => c.name?.toLowerCase().includes(kw) || c.phone?.includes(kw))
})

async function fetchData() {
  loading.value = true
  try { const data = await getCustomerList(page.value, size.value); list.value = data.records || []; total.value = data.total || 0 } catch { } finally { loading.value = false }
}

async function openDetail(id) {
  detailVisible.value = true; detail.value = null
  try { detail.value = await getCustomerDetail(id) } catch { detailVisible.value = false }
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.low-balance { color: var(--color-danger); font-weight: var(--font-weight-semibold); }
.detail-header { display: flex; align-items: center; gap: 14px; }
.detail-avatar { background: linear-gradient(135deg, #409EFF, #66b1ff); color: #fff; font-size: 22px; font-weight: var(--font-weight-bold); }
.detail-header p { margin: 2px 0 0; font-size: var(--font-size-sm); color: var(--text-secondary); }
.info-balance { color: var(--color-success); font-weight: var(--font-weight-semibold); }
</style>
