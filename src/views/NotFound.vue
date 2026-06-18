<template>
  <div class="not-found">
    <h1>404</h1>
    <p>页面未找到</p>
    <el-button type="primary" @click="goHome">返回首页</el-button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function goHome() {
  const role = localStorage.getItem('userRole')
  if (role === 'ROLE_ADMIN') {
    router.push('/admin/dashboard')
  } else {
    router.push('/login')
  }
}
</script>

<style scoped>
.not-found {
  height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 16px;
  background: #f5f7fa;
}

.not-found h1 {
  font-size: 80px;
  color: #409EFF;
  margin: 0;
}

.not-found p {
  font-size: 18px;
  color: #909399;
}
</style>
