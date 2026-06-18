<template>
  <div class="page">
    <div class="page-header">
      <h3 class="page-title">供应商管理</h3>
      <el-button type="primary" @click="openDialog()">新增供应商</el-button>
    </div>

    <el-table :data="list" v-loading="loading" stripe>
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column prop="name" label="供应商名称" min-width="200" />
      <el-table-column prop="contact" label="联系人" width="120" />
      <el-table-column prop="phone" label="联系电话" width="140" />
      <el-table-column label="操作" width="140" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" link @click="openDialog(row)">编辑</el-button>
          <el-popconfirm title="确定删除该供应商？" @confirm="handleDelete(row.id)">
            <template #reference>
              <el-button type="danger" size="small" link>删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-wrap">
      <el-pagination v-model:current-page="page" :page-size="size" :total="total" layout="total, prev, pager, next" @current-change="fetchData" />
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑供应商' : '新增供应商'" width="480px">
      <el-form ref="formRef" :model="form" label-width="80px">
        <el-form-item label="名称"><el-input v-model="form.name" placeholder="供应商名称" /></el-form-item>
        <el-form-item label="联系人"><el-input v-model="form.contact" placeholder="联系人" /></el-form-item>
        <el-form-item label="电话"><el-input v-model="form.phone" placeholder="联系电话" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getSupplierList, createSupplier, updateSupplier, deleteSupplier } from '@/api/supplier'
import { ElMessage } from 'element-plus'

const list = ref([]), loading = ref(false), page = ref(1), size = ref(10), total = ref(0)
const dialogVisible = ref(false), isEdit = ref(false), editId = ref(null), submitting = ref(false)
const form = ref({ name: '', contact: '', phone: '' })

async function fetchData() {
  loading.value = true
  try { const data = await getSupplierList(page.value, size.value); list.value = data.records || []; total.value = data.total || 0 } catch { } finally { loading.value = false }
}

function openDialog(row) {
  if (row) { isEdit.value = true; editId.value = row.id; form.value = { ...row } }
  else { isEdit.value = false; editId.value = null; form.value = { name: '', contact: '', phone: '' } }
  dialogVisible.value = true
}

async function handleSubmit() {
  submitting.value = true
  try {
    if (isEdit.value) { await updateSupplier(editId.value, form.value); ElMessage.success('更新成功') }
    else { await createSupplier(form.value); ElMessage.success('新增成功') }
    dialogVisible.value = false; fetchData()
  } catch { } finally { submitting.value = false }
}

async function handleDelete(id) {
  try { await deleteSupplier(id); ElMessage.success('删除成功'); fetchData() } catch { }
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.page { max-width: 1100px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-title { color: #303133; margin: 0; }
.pagination-wrap { margin-top: 16px; display: flex; justify-content: flex-end; }
</style>
