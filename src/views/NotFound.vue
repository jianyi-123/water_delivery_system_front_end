<template>
  <div class="not-found">
    <div class="not-found__bg">
      <span class="bg-droplet" v-for="i in 12" :key="i">💧</span>
    </div>
    <div class="not-found__content">
      <div class="nf-code">
        <span class="nf-digit">4</span>
        <span class="nf-icon">💧</span>
        <span class="nf-digit">4</span>
      </div>
      <h2 class="nf-title">页面未找到</h2>
      <p class="nf-desc">您访问的页面不存在或已被移除</p>
      <div class="nf-actions">
        <el-button type="primary" size="large" @click="goHome">
          <el-icon><HomeFilled /></el-icon> 返回首页
        </el-button>
        <el-button size="large" @click="$router.back()">
          <el-icon><Back /></el-icon> 返回上一页
        </el-button>
      </div>
    </div>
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
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e8f4fd 0%, #f0f9ff 50%, #f5f7fa 100%);
  position: relative;
  overflow: hidden;
}

/* 背景水滴装饰 */
.not-found__bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}
.bg-droplet {
  position: absolute;
  font-size: 24px;
  opacity: 0.08;
  animation: floatAround 20s linear infinite;
}
.bg-droplet:nth-child(1)  { top: 10%; left: 5%; animation-delay: 0s; }
.bg-droplet:nth-child(2)  { top: 20%; left: 90%; animation-delay: 2s; }
.bg-droplet:nth-child(3)  { top: 5%; left: 50%; animation-delay: 4s; }
.bg-droplet:nth-child(4)  { top: 80%; left: 15%; animation-delay: 1s; }
.bg-droplet:nth-child(5)  { top: 70%; left: 80%; animation-delay: 3s; }
.bg-droplet:nth-child(6)  { top: 40%; left: 10%; animation-delay: 5s; }
.bg-droplet:nth-child(7)  { top: 90%; left: 40%; animation-delay: 6s; }
.bg-droplet:nth-child(8)  { top: 35%; left: 75%; animation-delay: 7s; }
.bg-droplet:nth-child(9)  { top: 55%; left: 30%; animation-delay: 8s; }
.bg-droplet:nth-child(10) { top: 15%; left: 60%; animation-delay: 9s; }
.bg-droplet:nth-child(11) { top: 60%; left: 85%; animation-delay: 10s; }
.bg-droplet:nth-child(12) { top: 75%; left: 55%; animation-delay: 11s; }

@keyframes floatAround {
  0%   { transform: translateY(0) rotate(0deg); }
  50%  { transform: translateY(-30px) rotate(180deg); }
  100% { transform: translateY(0) rotate(360deg); }
}

/* 内容 */
.not-found__content {
  position: relative;
  z-index: 1;
  text-align: center;
}
.nf-code {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: var(--spacing-md);
}
.nf-digit {
  font-size: 120px;
  font-weight: var(--font-weight-bold);
  color: var(--color-primary);
  line-height: 1;
  text-shadow: 0 4px 20px rgba(64, 158, 255, 0.3);
}
.nf-icon {
  font-size: 64px;
  animation: bounce 2s ease infinite;
}
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}
.nf-title {
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  margin: 0 0 8px;
}
.nf-desc {
  font-size: var(--font-size-md);
  color: var(--text-secondary);
  margin: 0 0 var(--spacing-xl);
}
.nf-actions {
  display: flex;
  gap: var(--spacing-md);
  justify-content: center;
}
</style>
