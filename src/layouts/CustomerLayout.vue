<template>
  <el-container class="customer-layout">
    <!-- 顶栏 -->
    <el-header class="customer-header">
      <div class="header-left">
        <span class="system-name" @click="$router.push('/customer/home')">💧 桶装水配送系统</span>
      </div>
      <div class="header-right">
        <span class="balance" v-if="balance > 0">余额：¥{{ balance.toFixed(2) }}</span>
        <el-dropdown trigger="click">
          <span class="user-info">
            {{ auth.userName }}
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="$router.push('/customer/profile')">个人资料</el-dropdown-item>
              <el-dropdown-item @click="$router.push('/customer/orders')">我的订单</el-dropdown-item>
              <el-dropdown-item @click="$router.push('/customer/transactions')">费用流水</el-dropdown-item>
              <el-dropdown-item divided @click="$router.push('/customer/recharge')">账户充值</el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <!-- 内容区 -->
    <el-main class="customer-main">
      <router-view @balance-changed="refreshBalance" />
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
  background: #f5f7fa;
}

.customer-header {
  background: #fff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 60px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.header-left .system-name {
  font-size: 18px;
  font-weight: bold;
  color: #409EFF;
  cursor: pointer;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.balance {
  font-size: 15px;
  color: #67c23a;
  font-weight: 500;
}

.user-info {
  cursor: pointer;
  color: #333;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.customer-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px 24px;
}
</style>
