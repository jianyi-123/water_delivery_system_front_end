<template>
  <div>
    <PageHeader title="入库记录" subtitle="管理产品入库操作">
      <template #actions>
        <el-button type="primary" :icon="Plus" @click="openDialog">新增入库</el-button>
      </template>
    </PageHeader>

    <el-card shadow="hover">
      <el-table :data="list" v-loading="loading" stripe highlight-current-row>
        <el-table-column prop="id" label="ID" width="65" />
        <el-table-column prop="productName" label="产品" min-width="140" />
        <el-table-column prop="supplierName" label="供应商" min-width="180" />
        <el-table-column prop="quantity" label="数量" width="80" align="center" />
        <el-table-column label="进货单价" width="105">
          <template #default="{ row }">¥{{ Number(row.purchasePrice).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="入库时间" width="170">
          <template #default="{ row }">{{ formatDate(row.inboundTime) }}</template>
        </el-table-column>
        <el-table-column prop="operatorName" label="操作员" width="110" />
        <template #empty>
          <EmptyState icon="ShoppingBag" title="暂无入库记录" />
        </template>
      </el-table>

      <div class="pagination-wrap" v-if="total > 0">
        <span class="total-text">共 {{ total }} 条记录</span>
        <el-pagination v-model:current-page="page" :page-size="size" :total="total" layout="prev, pager, next" @current-change="fetchData" />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" title="新增入库" width="520px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="产品">
          <el-select v-model="form.productId" placeholder="请选择产品" filterable style="width: 100%">
            <el-option v-for="p in products" :key="p.id" :label="`${p.name} (${p.spec})`" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="供应商">
          <el-select v-model="form.supplierId" placeholder="请选择供应商" filterable style="width: 100%">
            <el-option v-for="s in suppliers" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="数量">
              <el-input-number v-model="form.quantity" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="进货单价">
              <el-input-number v-model="form.purchasePrice" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定入库</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getInboundList, createInbound } from '@/api/inbound'
import { getProductList } from '@/api/product'
import { getSupplierList } from '@/api/supplier'
import { formatDate } from '@/utils/format'
import { ElMessage } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'
import EmptyState from '@/components/EmptyState.vue'

const list = ref([]), loading = ref(false), page = ref(1), size = ref(10), total = ref(0)
const dialogVisible = ref(false), submitting = ref(false)
const products = ref([]), suppliers = ref([])
const form = ref({ productId: null, supplierId: null, quantity: 1, purchasePrice: 0 })

async function fetchData() {
  loading.value = true
  try { const data = await getInboundList(page.value, size.value); list.value = data.records || []; total.value = data.total || 0 } catch { } finally { loading.value = false }
}

async function openDialog() {
  form.value = { productId: null, supplierId: null, quantity: 1, purchasePrice: 0 }
  dialogVisible.value = true
  try {
    const [p, s] = await Promise.all([getProductList(1, 100), getSupplierList(1, 100)])
    products.value = p.records || []; suppliers.value = s.records || []
  } catch { }
}

async function handleSubmit() {
  if (!form.value.productId || !form.value.supplierId || !form.value.quantity) {
    ElMessage.warning('请完善入库信息'); return
  }
  submitting.value = true
  try { await createInbound(form.value); ElMessage.success('入库成功'); dialogVisible.value = false; fetchData() } catch { } finally { submitting.value = false }
}

onMounted(() => { fetchData() })
</script>
