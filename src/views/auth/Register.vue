<template>
  <AuthLayout title="客户注册" subtitle="创建账户，开始便捷订水">
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
    >
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="用户名" prop="username">
            <el-input
              v-model="form.username"
              placeholder="请输入用户名"
              :prefix-icon="User"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="密码" prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="至少3位密码"
              :prefix-icon="Lock"
              show-password
              clearable
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="姓名" prop="name">
        <el-input
          v-model="form.name"
          placeholder="请输入真实姓名"
          :prefix-icon="UserFilled"
          clearable
        />
      </el-form-item>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="电话" prop="phone">
            <el-input
              v-model="form.phone"
              placeholder="请输入手机号码"
              :prefix-icon="Phone"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="地址" prop="address">
            <el-input
              v-model="form.address"
              placeholder="请输入送水地址"
              :prefix-icon="Location"
              clearable
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item>
        <el-button
          type="primary"
          :loading="loading"
          size="large"
          class="register-btn"
          @click="handleRegister"
        >
          注 册
        </el-button>
      </el-form-item>
    </el-form>
    <div class="form-footer">
      <span class="footer-text">
        已有账号？
        <el-link type="primary" :underline="false" @click="$router.push('/login')">立即登录</el-link>
      </span>
    </div>
  </AuthLayout>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { customerRegister } from '@/api/auth'
import { User, Lock, UserFilled, Phone, Location } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import AuthLayout from './AuthLayout.vue'

const router = useRouter()
const auth = useAuthStore()

const formRef = ref(null)
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
  name: '',
  phone: '',
  address: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 3, message: '密码长度不能少于3位', trigger: 'blur' }
  ],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号码', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  address: [{ required: true, message: '请输入送水地址', trigger: 'blur' }]
}

async function handleRegister() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const data = await customerRegister(
      form.username,
      form.password,
      form.name,
      form.phone,
      form.address
    )
    auth.setAuth(data)
    ElMessage.success('注册成功，已自动登录！')
    router.push('/customer/home')
  } catch {
    // handled by interceptor
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-btn {
  width: 100%;
  height: 44px;
  font-size: var(--font-size-md);
  letter-spacing: 4px;
  background: linear-gradient(135deg, #409EFF, #66b1ff);
  border: none;
}
.register-btn:hover {
  background: linear-gradient(135deg, #337ecc, #409EFF);
}

.form-footer {
  display: flex;
  justify-content: center;
  margin-top: 8px;
}
.footer-text {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}
</style>
