<template>
  <div class="page">
    <h3 class="page-title">个人资料</h3>

    <el-card shadow="never" style="max-width: 600px;">
      <el-descriptions v-if="!editing" :column="1" border>
        <el-descriptions-item label="用户名">{{ info.username }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ info.name }}</el-descriptions-item>
        <el-descriptions-item label="电话">{{ info.phone }}</el-descriptions-item>
        <el-descriptions-item label="地址">{{ info.address }}</el-descriptions-item>
        <el-descriptions-item label="余额">¥{{ Number(info.balance).toFixed(2) }}</el-descriptions-item>
      </el-descriptions>

      <el-form v-else ref="formRef" :model="form" label-width="80px">
        <el-form-item label="姓名"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="电话"><el-input v-model="form.phone" /></el-form-item>
        <el-form-item label="地址"><el-input v-model="form.address" /></el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="form.password" type="password" placeholder="留空则不修改密码" show-password />
        </el-form-item>
      </el-form>

      <div style="margin-top: 20px">
        <template v-if="!editing">
          <el-button type="primary" @click="startEdit">编辑资料</el-button>
        </template>
        <template v-else>
          <el-button @click="editing = false">取消</el-button>
          <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
        </template>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getCustomerInfo, updateCustomerInfo } from '@/api/customer'
import { ElMessage } from 'element-plus'

const info = ref({})
const editing = ref(false)
const saving = ref(false)
const form = ref({ name: '', phone: '', address: '', password: '' })

async function fetchInfo() {
  try {
    const data = await getCustomerInfo()
    info.value = data
  } catch { }
}

function startEdit() {
  form.value = { name: info.value.name, phone: info.value.phone, address: info.value.address, password: '' }
  editing.value = true
}

async function handleSave() {
  saving.value = true
  try {
    const payload = { ...form.value }
    if (!payload.password) delete payload.password
    await updateCustomerInfo(payload)
    ElMessage.success('资料更新成功')
    editing.value = false
    fetchInfo()
  } catch { } finally { saving.value = false }
}

onMounted(() => { fetchInfo() })
</script>

<style scoped>
.page { max-width: 1100px; }
.page-title { margin-bottom: 16px; color: #303133; }
</style>
