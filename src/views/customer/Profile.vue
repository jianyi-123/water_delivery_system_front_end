<template>
  <div>
    <PageHeader title="个人资料" subtitle="管理您的账户信息和联系方式" />

    <el-row :gutter="20">
      <!-- 左侧：头像 + 余额 -->
      <el-col :span="8">
        <el-card shadow="hover" class="profile-side-card">
          <div class="avatar-section">
            <el-avatar :size="80" class="profile-avatar">
              {{ info.name?.charAt(0) || 'U' }}
            </el-avatar>
            <h3 class="profile-name">{{ info.name }}</h3>
            <p class="profile-username">@{{ info.username }}</p>
          </div>
          <div class="balance-section">
            <div class="balance-label">账户余额</div>
            <div class="balance-value">¥{{ Number(info.balance).toFixed(2) }}</div>
            <el-button type="primary" size="small" class="recharge-link" @click="$router.push('/customer/recharge')">
              去充值
            </el-button>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧：信息 + 编辑 -->
      <el-col :span="16">
        <el-card shadow="hover">
          <div class="section-header">
            <h4 class="section-subtitle">基本信息</h4>
            <template v-if="!editing">
              <el-button type="primary" size="small" @click="startEdit">编辑资料</el-button>
            </template>
            <template v-else>
              <div class="edit-actions">
                <el-button size="small" @click="editing = false">取消</el-button>
                <el-button type="primary" size="small" :loading="saving" @click="handleSave">保存</el-button>
              </div>
            </template>
          </div>

          <!-- 查看模式 -->
          <el-descriptions v-if="!editing" :column="2" border>
            <el-descriptions-item label="用户名" :span="2">{{ info.username }}</el-descriptions-item>
            <el-descriptions-item label="姓名">{{ info.name }}</el-descriptions-item>
            <el-descriptions-item label="电话">{{ info.phone }}</el-descriptions-item>
            <el-descriptions-item label="地址" :span="2">{{ info.address }}</el-descriptions-item>
            <el-descriptions-item label="注册时间">{{ formatDate(info.createTime) }}</el-descriptions-item>
            <el-descriptions-item label="余额">
              <span class="info-balance">¥{{ Number(info.balance).toFixed(2) }}</span>
            </el-descriptions-item>
          </el-descriptions>

          <!-- 编辑模式 -->
          <el-form v-else ref="formRef" :model="form" label-width="80px" class="edit-form">
            <el-form-item label="姓名">
              <el-input v-model="form.name" placeholder="请输入姓名" />
            </el-form-item>
            <el-form-item label="电话">
              <el-input v-model="form.phone" placeholder="请输入手机号码" />
            </el-form-item>
            <el-form-item label="地址">
              <el-input v-model="form.address" placeholder="请输入送水地址" />
            </el-form-item>
            <el-form-item label="新密码">
              <el-input v-model="form.password" type="password" placeholder="留空则不修改密码" show-password />
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getCustomerInfo, updateCustomerInfo } from '@/api/customer'
import { formatDate } from '@/utils/format'
import { ElMessage } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'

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
  form.value = {
    name: info.value.name,
    phone: info.value.phone,
    address: info.value.address,
    password: ''
  }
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
/* 左侧卡片 */
.profile-side-card {
  text-align: center;
}
.avatar-section {
  padding: var(--spacing-lg) 0;
}
.profile-avatar {
  background: linear-gradient(135deg, #409EFF, #66b1ff);
  color: #fff;
  font-size: 32px;
  font-weight: var(--font-weight-bold);
  margin-bottom: 12px;
}
.profile-name {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  margin: 0 0 4px;
}
.profile-username {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin: 0;
}

.balance-section {
  background: linear-gradient(135deg, #f0f9eb, #e1f3d8);
  border-radius: var(--radius-md);
  padding: var(--spacing-lg);
}
.balance-label {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin-bottom: 4px;
}
.balance-value {
  font-size: 28px;
  font-weight: var(--font-weight-bold);
  color: var(--color-success);
  margin-bottom: 12px;
}
.recharge-link {
  width: 100%;
}

/* 右侧 */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
}
.section-subtitle {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  margin: 0;
  padding-left: 12px;
  border-left: 3px solid var(--color-primary);
}
.edit-actions {
  display: flex;
  gap: var(--spacing-sm);
}
.info-balance {
  color: var(--color-success);
  font-weight: var(--font-weight-semibold);
}
.edit-form {
  margin-top: var(--spacing-sm);
}
</style>
