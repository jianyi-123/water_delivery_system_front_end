<template>
  <div class="auth-wrapper">
    <!-- 左侧品牌区 -->
    <div class="auth-brand">
      <div class="brand-content">
        <div class="brand-icon-wrapper">
          <span class="brand-icon">💧</span>
        </div>
        <h1 class="brand-title">桶装水配送管理系统</h1>
        <p class="brand-subtitle">专业 · 高效 · 便捷</p>
        <div class="brand-features">
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>在线下单，配送到家</span>
          </div>
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>账户充值，余额自动扣款</span>
          </div>
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>订单追踪，实时掌握配送状态</span>
          </div>
        </div>
      </div>
      <div class="brand-footer">
        © 2026 桶装水配送管理系统
      </div>
    </div>

    <!-- 右侧表单区 -->
    <div class="auth-form-area">
      <div class="form-card">
        <div class="form-card-header">
          <h2 class="form-title">{{ title }}</h2>
          <p class="form-desc">{{ subtitle }}</p>
        </div>
        <div class="form-card-body">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' }
})
</script>

<style scoped>
.auth-wrapper {
  height: 100vh;
  display: flex;
  overflow: hidden;
  background: linear-gradient(135deg, #e8f4fd 0%, #f0f9ff 30%, #f5f7fa 100%);
}

/* ---- 左侧品牌区 ---- */
.auth-brand {
  flex: 0 0 42%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 60px;
  position: relative;
  background: linear-gradient(160deg, #e8f4fd 0%, #d9ecff 40%, #c6e2ff 100%);
}
.brand-content {
  max-width: 380px;
  text-align: center;
  animation: fadeInUp 0.6s ease;
}
.brand-icon-wrapper {
  width: 88px;
  height: 88px;
  margin: 0 auto 24px;
  background: linear-gradient(135deg, #409EFF, #66b1ff);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 24px rgba(64, 158, 255, 0.3);
}
.brand-icon {
  font-size: 44px;
}
.brand-title {
  font-size: 26px;
  font-weight: var(--font-weight-bold);
  color: var(--text-primary);
  margin-bottom: 8px;
}
.brand-subtitle {
  font-size: var(--font-size-md);
  color: var(--color-primary);
  font-weight: var(--font-weight-medium);
  margin-bottom: 40px;
  letter-spacing: 8px;
}
.brand-features {
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--text-regular);
  font-size: var(--font-size-sm);
}
.feature-item .el-icon {
  color: var(--color-success);
  font-size: 18px;
  flex-shrink: 0;
}
.brand-footer {
  position: absolute;
  bottom: 24px;
  font-size: var(--font-size-xs);
  color: var(--text-placeholder);
}

/* ---- 右侧表单区 ---- */
.auth-form-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}
.form-card {
  width: 100%;
  max-width: 420px;
  background: #fff;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  padding: 40px;
  animation: fadeInUp 0.5s ease 0.1s both;
}
.form-card-header {
  text-align: center;
  margin-bottom: 32px;
}
.form-title {
  font-size: var(--font-size-xxl);
  font-weight: var(--font-weight-bold);
  color: var(--text-primary);
  margin-bottom: 8px;
}
.form-desc {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

/* ---- 动画 ---- */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ---- 响应式 ---- */
@media (max-width: 768px) {
  .auth-brand {
    display: none;
  }
  .auth-form-area {
    padding: 20px;
  }
  .form-card {
    padding: 28px 24px;
  }
}
</style>
