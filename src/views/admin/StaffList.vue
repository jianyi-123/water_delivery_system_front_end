<template>
  <div class="page">
    <div class="page-header">
      <h3 class="page-title">管理员管理</h3>
      <el-button type="primary" @click="openDialog()">新增管理员</el-button>
    </div>

    <el-table :data="list" v-loading="loading" stripe>
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column prop="name" label="姓名" min-width="100" />
      <el-table-column prop="phone" label="电话" width="140" />
      <el-table-column prop="loginAccount" label="登录账号" min-width="140" />
      <el-table-column label="操作" width="140" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" link @click="openDialog(row)">编辑</el-button>
          <el-popconfirm title="确定删除该管理员？" @confirm="handleDelete(row.id)">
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

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑管理员' : '新增管理员'" width="480px">
      <el-form ref="formRef" :model="form" label-width="80px">
        <el-form-item label="姓名"><el-input v-model="form.name" placeholder="姓名" /></el-form-item>
        <el-form-item label="电话"><el-input v-model="form.phone" placeholder="手机号码" /></el-form-item>
        <el-form-item label="登录账号"><el-input v-model="form.loginAccount" placeholder="登录账号" /></el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" :placeholder="isEdit ? '留空则不修改密码' : '请输入密码'" show-password />
        </el-form-item>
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
import { getStaffList, createStaff, updateStaff, deleteStaff } from '@/api/staff'
import { ElMessage } from 'element-plus'

const list = ref([]), loading = ref(false), page = ref(1), size = ref(10), total = ref(0)
const dialogVisible = ref(false), isEdit = ref(false), editId = ref(null), submitting = ref(false)
const form = ref({ name: '', phone: '', loginAccount: '', password: '' })

async function fetchData() {
  loading.value = true
  try { const data = await getStaffList(page.value, size.value); list.value = data.records || []; total.value = data.total || 0 } catch { } finally { loading.value = false }
}

function openDialog(row) {
  if (row) { isEdit.value = true; editId.value = row.id; form.value = { name: row.name, phone: row.phone, loginAccount: row.loginAccount, password: '' } }
  else { isEdit.value = false; editId.value = null; form.value = { name: '', phone: '', loginAccount: '', password: '' } }
  dialogVisible.value = true
}

async function handleSubmit() {
  submitting.value = true
  try {
    const payload = { ...form.value }
    if (isEdit.value && !payload.password) delete payload.password // 不修改密码
    if (isEdit.value) { await updateStaff(editId.value, payload); ElMessage.success('更新成功') }
    else { await createStaff(payload); ElMessage.success('新增成功') }
    dialogVisible.value = false; fetchData()
  } catch { } finally { submitting.value = false }
}

async function handleDelete(id) {
  try { await deleteStaff(id); ElMessage.success('删除成功'); fetchData() } catch { }
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.page { max-width: 1100px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-title { color: #303133; margin: 0; }
.pagination-wrap { margin-top: 16px; display: flex; justify-content: flex-end; }
</style>
