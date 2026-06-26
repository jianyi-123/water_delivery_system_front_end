import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// ============ 布局 ============
import AdminLayout from '@/layouts/AdminLayout.vue'
import CustomerLayout from '@/layouts/CustomerLayout.vue'

// ============ 认证页 ============
import CustomerLogin from '@/views/auth/CustomerLogin.vue'
import AdminLogin from '@/views/auth/AdminLogin.vue'
import Register from '@/views/auth/Register.vue'

const routes = [
  // 重定向
  { path: '/', redirect: '/login' },

  // ==================== 客户 ====================
  {
    path: '/login',
    name: 'CustomerLogin',
    component: CustomerLogin,
    meta: { guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { guest: true }
  },
  {
    path: '/customer',
    component: CustomerLayout,
    meta: { requiresAuth: true, role: 'ROLE_CUSTOMER' },
    children: [
      {
        path: 'home',
        name: 'CustomerHome',
        component: () => import('@/views/customer/Home.vue')
      },
      {
        path: 'orders',
        name: 'MyOrders',
        component: () => import('@/views/customer/MyOrders.vue')
      },
      {
        path: 'transactions',
        name: 'Transactions',
        component: () => import('@/views/customer/Transactions.vue')
      },
      {
        path: 'recharge',
        name: 'Recharge',
        component: () => import('@/views/customer/Recharge.vue')
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/customer/Profile.vue')
      }
    ]
  },

  // ==================== 管理员 ====================
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: AdminLogin,
    meta: { guest: true }
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, role: 'ROLE_ADMIN' },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/admin/Dashboard.vue'),
        meta: { title: '数据统计' }
      },
      {
        path: 'orders',
        name: 'OrderAll',
        component: () => import('@/views/admin/OrderAll.vue'),
        meta: { title: '订单管理' }
      },
      {
        path: 'products',
        name: 'ProductList',
        component: () => import('@/views/admin/ProductList.vue'),
        meta: { title: '产品管理' }
      },
      {
        path: 'suppliers',
        name: 'SupplierList',
        component: () => import('@/views/admin/SupplierList.vue'),
        meta: { title: '供应商管理' }
      },
      {
        path: 'deliveryman',
        name: 'DeliveryManList',
        component: () => import('@/views/admin/DeliveryManList.vue'),
        meta: { title: '送水员管理' }
      },
      {
        path: 'staff',
        name: 'StaffList',
        component: () => import('@/views/admin/StaffList.vue'),
        meta: { title: '管理员管理' }
      },
      {
        path: 'inbound',
        name: 'InboundList',
        component: () => import('@/views/admin/InboundList.vue'),
        meta: { title: '入库记录' }
      },
      {
        path: 'outbound',
        name: 'OutboundList',
        component: () => import('@/views/admin/OutboundList.vue'),
        meta: { title: '出库记录' }
      },
      {
        path: 'customers',
        name: 'CustomerList',
        component: () => import('@/views/admin/CustomerList.vue'),
        meta: { title: '客户管理' }
      },
      {
        path: 'backup',
        name: 'BackupRestore',
        component: () => import('@/views/admin/BackupRestore.vue'),
        meta: { title: '数据备份' }
      }
    ]
  },

  // ==================== 404 ====================
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// ============ 导航守卫 ============
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('userRole')

  // 已登录用户访问访客页 → 跳到对应首页
  if (to.meta.guest && token) {
    if (role === 'ROLE_ADMIN') {
      return next('/admin/dashboard')
    } else if (role === 'ROLE_CUSTOMER') {
      return next('/customer/home')
    }
  }

  // 需要认证的路由
  if (to.meta.requiresAuth) {
    // 未登录 → 跳到登录页
    if (!token) {
      const loginPath = to.path.startsWith('/admin') ? '/admin/login' : '/login'
      return next(loginPath)
    }
    // 角色不匹配
    if (to.meta.role && role !== to.meta.role) {
      if (role === 'ROLE_ADMIN') {
        return next('/admin/dashboard')
      } else {
        return next('/login')
      }
    }
  }

  next()
})

export default router
