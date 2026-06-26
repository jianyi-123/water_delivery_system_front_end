<template>
  <el-container class="admin-layout">
    <!-- ========== 侧边栏 ========== -->
    <el-aside :width="isCollapse ? '64px' : '220px'" class="admin-aside">
      <!-- Logo -->
      <div class="logo" @click="goHome">
        <span class="logo-icon">💧</span>
        <transition name="logo-text">
          <span v-if="!isCollapse" class="logo-label">桶装水配送管理</span>
        </transition>
      </div>

      <!-- 菜单 -->
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :collapse-transition="false"
        router
        background-color="transparent"
        text-color="rgba(255,255,255,0.65)"
        active-text-color="#ffffff"
        class="sidebar-menu"
      >
        <el-menu-item index="/admin/dashboard">
          <el-icon><DataAnalysis /></el-icon>
          <span>数据统计</span>
        </el-menu-item>
        <el-menu-item index="/admin/orders">
          <el-icon><Document /></el-icon>
          <span>订单管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/customers">
          <el-icon><UserFilled /></el-icon>
          <span>客户管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/products">
          <el-icon><Goods /></el-icon>
          <span>产品管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/inbound">
          <el-icon><ShoppingBag /></el-icon>
          <span>入库记录</span>
        </el-menu-item>
        <el-menu-item index="/admin/outbound">
          <el-icon><Box /></el-icon>
          <span>出库记录</span>
        </el-menu-item>
        <el-menu-item index="/admin/deliveryman">
          <el-icon><Van /></el-icon>
          <span>送水员管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/staff">
          <el-icon><Setting /></el-icon>
          <span>管理员管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/suppliers">
          <el-icon><OfficeBuilding /></el-icon>
          <span>供应商管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/backup">
          <el-icon><Download /></el-icon>
          <span>数据备份</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <!-- ========== 主区域 ========== -->
    <el-container class="main-container">
      <!-- 顶栏 -->
      <el-header class="admin-header">
        <div class="header-left">
          <el-button
            class="collapse-btn"
            :icon="isCollapse ? Expand : Fold"
            text
            @click="isCollapse = !isCollapse"
          />
          <el-breadcrumb separator="/" class="header-breadcrumb">
            <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">
              <el-icon><HomeFilled /></el-icon>
            </el-breadcrumb-item>
            <el-breadcrumb-item v-if="currentTitle">{{ currentTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-tooltip content="暂无新通知" placement="bottom">
            <el-button class="notice-btn" text circle>
              <el-icon :size="18"><Bell /></el-icon>
            </el-button>
          </el-tooltip>
          <el-dropdown trigger="click" placement="bottom-end">
            <div class="user-area">
              <el-avatar :size="32" class="user-avatar">
                {{ auth.userName?.charAt(0) || 'A' }}
              </el-avatar>
              <span class="user-name">{{ auth.userName }}</span>
              <el-icon class="user-arrow"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item disabled>
                  <div class="dropdown-user-info">
                    <strong>{{ auth.userName }}</strong>
                    <span>系统管理员</span>
                  </div>
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 内容区 -->
      <el-main class="admin-main">
        <router-view v-slot="{ Component }">
          <transition name="page-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ElMessageBox } from 'element-plus'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const isCollapse = ref(false)

const activeMenu = computed(() => route.path)

// 面包屑标题映射
const titleMap = {
  '/admin/dashboard': '数据统计',
  '/admin/orders': '订单管理',
  '/admin/products': '产品管理',
  '/admin/suppliers': '供应商管理',
  '/admin/deliveryman': '送水员管理',
  '/admin/staff': '管理员管理',
  '/admin/inbound': '入库记录',
  '/admin/outbound': '出库记录',
  '/admin/customers': '客户管理',
  '/admin/backup': '数据备份'
}
const currentTitle = computed(() => titleMap[route.path] || '')

function goHome() {
  router.push('/admin/dashboard')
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
  router.push('/admin/login')
}
</script>

<style scoped>
.admin-layout {
  height: 100vh;
  overflow: hidden;
}

/* ---- 侧边栏 ---- */
.admin-aside {
  background: linear-gradient(180deg, #001529 0%, #002140 100%);
  transition: width var(--transition-normal);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);
  z-index: var(--z-sidebar);
}

.logo {
  height: var(--header-height);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0;
  padding: 0 16px;
}
.logo-icon {
  font-size: 22px;
  flex-shrink: 0;
}
.logo-label {
  color: #fff;
  font-size: 15px;
  font-weight: var(--font-weight-semibold);
  white-space: nowrap;
  overflow: hidden;
}

/* ---- 菜单 ---- */
.sidebar-menu {
  border-right: none !important;
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 8px 0;
}
.sidebar-menu .el-menu-item {
  margin: 2px 8px;
  border-radius: 8px;
  height: 44px;
  line-height: 44px;
  transition: all var(--transition-fast);
}
.sidebar-menu .el-menu-item:hover {
  background: rgba(255, 255, 255, 0.08) !important;
  color: #fff !important;
}
.sidebar-menu .el-menu-item.is-active {
  background: var(--color-primary) !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.35);
}
.sidebar-menu .el-menu-item .el-icon {
  font-size: 18px;
}

/* ---- 主容器 ---- */
.main-container {
  flex-direction: column;
  overflow: hidden;
}

/* ---- 顶栏 ---- */
.admin-header {
  background: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: var(--header-height);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  z-index: var(--z-header);
  flex-shrink: 0;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.collapse-btn {
  font-size: 18px;
  color: var(--text-regular);
  transition: color var(--transition-fast);
}
.collapse-btn:hover {
  color: var(--color-primary);
}
.header-breadcrumb {
  font-size: var(--font-size-sm);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 4px;
}
.notice-btn {
  color: var(--text-secondary);
}
.notice-btn:hover {
  color: var(--color-primary);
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
  font-size: var(--font-size-base);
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
.admin-main {
  background: var(--bg-page);
  padding: var(--spacing-lg);
  overflow-y: auto;
  flex: 1;
}
</style>
