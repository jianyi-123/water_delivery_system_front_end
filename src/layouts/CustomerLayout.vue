<template>
  <el-container class="customer-layout">
    <!-- ========== 顶栏 ========== -->
    <el-header class="customer-header">
      <div class="header-inner">
        <!-- 品牌区 -->
        <div class="brand" @click="$router.push('/customer/home')">
          <span class="brand-icon">💧</span>
          <div class="brand-text">
            <span class="brand-name">桶装水配送</span>
            <span class="brand-tagline">便捷订水 · 健康生活</span>
          </div>
        </div>

        <!-- 导航链接 -->
        <nav class="header-nav">
          <router-link to="/customer/home" class="nav-link" active-class="nav-link--active">
            <el-icon><HomeFilled /></el-icon>
            <span>首页</span>
          </router-link>
          <router-link to="/customer/orders" class="nav-link" active-class="nav-link--active">
            <el-icon><Document /></el-icon>
            <span>我的订单</span>
          </router-link>
          <router-link to="/customer/transactions" class="nav-link" active-class="nav-link--active">
            <el-icon><Money /></el-icon>
            <span>费用流水</span>
          </router-link>
          <router-link to="/customer/recharge" class="nav-link" active-class="nav-link--active">
            <el-icon><Wallet /></el-icon>
            <span>账户充值</span>
          </router-link>
          <router-link to="/customer/profile" class="nav-link" active-class="nav-link--active">
            <el-icon><User /></el-icon>
            <span>个人资料</span>
          </router-link>
        </nav>

        <!-- 右侧用户区 -->
        <div class="header-actions">
          <div class="balance-pill" v-if="balance > 0" @click="$router.push('/customer/recharge')">
            <el-icon><Coin /></el-icon>
            <span>¥{{ balance.toFixed(2) }}</span>
          </div>
          <el-dropdown trigger="click" placement="bottom-end">
            <div class="user-area">
              <el-avatar :size="32" class="user-avatar">
                {{ auth.userName?.charAt(0) || 'U' }}
              </el-avatar>
              <span class="user-name">{{ auth.userName }}</span>
              <el-icon class="user-arrow"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item disabled>
                  <div class="dropdown-user-info">
                    <strong>{{ auth.userName }}</strong>
                    <span>{{ auth.loginAccount }}</span>
                  </div>
                </el-dropdown-item>
                <el-dropdown-item @click="$router.push('/customer/profile')">
                  <el-icon><User /></el-icon>个人资料
                </el-dropdown-item>
                <el-dropdown-item @click="$router.push('/customer/orders')">
                  <el-icon><Document /></el-icon>我的订单
                </el-dropdown-item>
                <el-dropdown-item @click="$router.push('/customer/transactions')">
                  <el-icon><Money /></el-icon>费用流水
                </el-dropdown-item>
                <el-dropdown-item divided @click="$router.push('/customer/recharge')">
                  <el-icon><Wallet /></el-icon>账户充值
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </el-header>

    <!-- ========== 内容区 ========== -->
    <el-main class="customer-main">
      <router-view v-slot="{ Component }">
        <transition name="page-fade" mode="out-in">
          <component :is="Component" @balance-changed="refreshBalance" />
        </transition>
      </router-view>
    </el-main>
  </el-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ElMessageBox } from 'element-plus'
import { getCustomerInfo } from '@/api/customer'

const router = useRouter()
const auth = useAuthStore()

const balance = ref(auth.balance || 0)

async function refreshBalance() {
  try {
    const info = await getCustomerInfo()
    balance.value = info.balance || 0
    auth.setBalance(info.balance || 0)
  } catch {
    // ignore
  }
}

async function handleLogout() {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch {
    return
  }
  auth.logout()
  router.push('/login')
}

onMounted(() => {
  refreshBalance()
})
</script>

<style scoped>
.customer-layout {
  height: 100vh;
  overflow: hidden;
  background: var(--bg-page);
  flex-direction: column;
}

/* ---- 顶栏 ---- */
.customer-header {
  height: var(--header-height);
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  padding: 0;
  flex-shrink: 0;
  z-index: var(--z-header);
}
.header-inner {
  max-width: 1300px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  padding: 0 var(--spacing-lg);
  gap: var(--spacing-lg);
}

/* ---- 品牌 ---- */
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  flex-shrink: 0;
}
.brand-icon {
  font-size: 28px;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e8f4fd, #d9ecff);
  border-radius: 10px;
}
.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}
.brand-name {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-bold);
  color: var(--text-primary);
}
.brand-tagline {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

/* ---- 导航 ---- */
.header-nav {
  display: flex;
  gap: 4px;
  flex: 1;
  justify-content: center;
}
.nav-link {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 14px;
  border-radius: 8px;
  font-size: var(--font-size-sm);
  color: var(--text-regular);
  text-decoration: none;
  transition: all var(--transition-fast);
  white-space: nowrap;
}
.nav-link:hover {
  color: var(--color-primary);
  background: var(--color-primary-lightest);
}
.nav-link--active {
  color: var(--color-primary);
  background: var(--color-primary-lightest);
  font-weight: var(--font-weight-medium);
}

/* ---- 右侧操作区 ---- */
.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}
.balance-pill {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 14px;
  background: linear-gradient(135deg, #f0f9eb, #e1f3d8);
  border-radius: 20px;
  cursor: pointer;
  color: var(--color-success);
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-size-sm);
  transition: all var(--transition-fast);
}
.balance-pill:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(103, 194, 58, 0.25);
}
.user-area {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  transition: background var(--transition-fast);
}
.user-area:hover {
  background: var(--bg-hover);
}
.user-avatar {
  background: linear-gradient(135deg, #409EFF, #66b1ff);
  color: #fff;
  font-weight: var(--font-weight-semibold);
}
.user-name {
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  font-weight: var(--font-weight-medium);
}
.user-arrow {
  font-size: 12px;
  color: var(--text-secondary);
}

.dropdown-user-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 4px 0;
}
.dropdown-user-info span {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

/* ---- 内容区 ---- */
.customer-main {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-lg);
  max-width: 1300px;
  margin: 0 auto;
  width: 100%;
}
</style>
