<template>
  <AuthLayout title="客户登录" subtitle="登录您的账户开始订水">
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      @keyup.enter="handleLogin"
    >
      <el-form-item prop="username">
        <el-input
          v-model="form.username"
          placeholder="请输入用户名"
          size="large"
          :prefix-icon="User"
          clearable
        />
      </el-form-item>
      <el-form-item prop="password">
        <el-input
          v-model="form.password"
          type="password"
          placeholder="请输入密码"
          size="large"
          :prefix-icon="Lock"
          show-password
          clearable
        />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          :loading="loading"
          size="large"
          class="login-btn"
          @click="handleLogin"
        >
          登 录
        </el-button>
      </el-form-item>
    </el-form>
    <div class="form-footer">
      <span class="footer-text">
        还没有账号？
        <el-link type="primary" :underline="false" @click="$router.push('/register')">立即注册</el-link>
      </span>
      <el-link type="info" :underline="false" @click="$router.push('/admin/login')">
        管理员登录
      </el-link>
    </div>
  </AuthLayout>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { customerLogin } from '@/api/auth'
import { User, Lock } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import AuthLayout from './AuthLayout.vue'

const router = useRouter()
const auth = useAuthStore()

const formRef = ref(null)
const loading = ref(false)

const form = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function handleLogin() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const data = await customerLogin(form.username, form.password)
    auth.setAuth(data)
    ElMessage.success('登录成功，欢迎回来！')
    router.push('/customer/home')
  } catch {
    // handled by interceptor
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-btn {
  width: 100%;
  height: 44px;
  font-size: var(--font-size-md);
  letter-spacing: 4px;
  background: linear-gradient(135deg, #409EFF, #66b1ff);
  border: none;
}
.login-btn:hover {
  background: linear-gradient(135deg, #337ecc, #409EFF);
}

.form-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}
.footer-text {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}
</style>
