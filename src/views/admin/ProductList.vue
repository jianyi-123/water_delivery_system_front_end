<template>
  <div>
    <PageHeader title="产品管理" subtitle="维护桶装水产品信息与库存">
      <template #actions>
        <el-button type="primary" :icon="Plus" @click="openDialog()">新增产品</el-button>
      </template>
    </PageHeader>

    <!-- 搜索 -->
    <div class="filter-bar">
      <el-input
        v-model="search"
        placeholder="搜索产品名称..."
        :prefix-icon="Search"
        clearable
        style="width: 260px"
        @input="fetchData"
      />
    </div>

    <el-card shadow="hover">
      <el-table :data="filteredList" v-loading="loading" stripe highlight-current-row>
        <el-table-column prop="id" label="ID" width="65" />
        <el-table-column prop="name" label="产品名称" min-width="160">
          <template #default="{ row }">
            <span class="product-name-cell">{{ row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="spec" label="规格" width="120" />
        <el-table-column prop="supplierName" label="供应商" min-width="160" />
        <el-table-column label="单价" width="100">
          <template #default="{ row }">¥{{ Number(row.currentPrice).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="库存" width="90">
          <template #default="{ row }">
            <el-tag
              :type="row.stock > 10 ? 'success' : row.stock > 0 ? 'warning' : 'danger'"
              size="small"
              effect="plain"
            >
              {{ row.stock }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="openDialog(row)">编辑</el-button>
            <el-popconfirm title="确定删除该产品？" @confirm="handleDelete(row.id)">
              <template #reference>
                <el-button type="danger" size="small" link>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
        <template #empty>
          <EmptyState icon="Goods" title="暂无产品" description="点击右上角按钮新增产品" />
        </template>
      </el-table>

      <div class="pagination-wrap" v-if="total > 0">
        <span class="total-text">共 {{ total }} 条记录</span>
        <el-pagination v-model:current-page="page" :page-size="size" :total="total" layout="prev, pager, next" @current-change="fetchData" />
      </div>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑产品' : '新增产品'" width="520px">
      <el-form ref="formRef" :model="form" label-width="80px">
        <el-form-item label="产品名称">
          <el-input v-model="form.name" placeholder="请输入产品名称" />
        </el-form-item>
        <el-form-item label="规格">
          <el-input v-model="form.spec" placeholder="如：18.9L" />
        </el-form-item>
        <el-form-item label="供应商">
          <el-select v-model="form.supplierId" placeholder="请选择供应商" filterable style="width: 100%">
            <el-option v-for="s in suppliers" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="单价">
              <el-input-number v-model="form.currentPrice" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库存">
              <el-input-number v-model="form.stock" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getProductList, createProduct, updateProduct, deleteProduct } from '@/api/product'
import { getSupplierList } from '@/api/supplier'
import { ElMessage } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'
import EmptyState from '@/components/EmptyState.vue'

const list = ref([]), loading = ref(false), page = ref(1), size = ref(10), total = ref(0)
const search = ref('')
const suppliers = ref([])
const dialogVisible = ref(false), isEdit = ref(false), editId = ref(null), submitting = ref(false)
const form = ref({ name: '', spec: '', currentPrice: 0, stock: 0, supplierId: null })

const filteredList = computed(() => {
  if (!search.value) return list.value
  const kw = search.value.toLowerCase()
  return list.value.filter(p => p.name?.toLowerCase().includes(kw))
})

async function fetchData() {
  loading.value = true
  try { const data = await getProductList(page.value, size.value); list.value = data.records || []; total.value = data.total || 0 } catch { } finally { loading.value = false }
}

async function openDialog(row) {
  if (row) { isEdit.value = true; editId.value = row.id; form.value = { ...row } }
  else { isEdit.value = false; editId.value = null; form.value = { name: '', spec: '', currentPrice: 0, stock: 0, supplierId: null } }
  dialogVisible.value = true
  try { const s = await getSupplierList(1, 100); suppliers.value = s.records || [] } catch { }
}

async function handleSubmit() {
  submitting.value = true
  try {
    isEdit.value ? await updateProduct(editId.value, form.value) : await createProduct(form.value)
    ElMessage.success(isEdit.value ? '更新成功' : '新增成功')
    dialogVisible.value = false; fetchData()
  } catch { } finally { submitting.value = false }
}

async function handleDelete(id) {
  try { await deleteProduct(id); ElMessage.success('删除成功'); fetchData() } catch { }
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.product-name-cell {
  font-weight: var(--font-weight-medium);
}
</style>
