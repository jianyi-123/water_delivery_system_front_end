<template>
  <div class="home-page">
    <!-- ========== Hero 区 ========== -->
    <div class="hero-section">
      <div class="hero-content">
        <div class="hero-greeting">
          <h1 class="hero-title">欢迎回来，{{ userName }}</h1>
          <p class="hero-date">{{ todayDate }}</p>
        </div>
        <div class="hero-stats">
          <div class="hero-stat" @click="$router.push('/customer/recharge')">
            <div class="hero-stat__icon hero-stat__icon--green">
              <el-icon :size="20"><Wallet /></el-icon>
            </div>
            <div class="hero-stat__info">
              <span class="hero-stat__label">账户余额</span>
              <span class="hero-stat__value">¥{{ balance.toFixed(2) }}</span>
            </div>
          </div>
          <div class="hero-stat" @click="$router.push('/customer/orders')">
            <div class="hero-stat__icon hero-stat__icon--blue">
              <el-icon :size="20"><Document /></el-icon>
            </div>
            <div class="hero-stat__info">
              <span class="hero-stat__label">本月订单</span>
              <span class="hero-stat__value">{{ monthOrderCount }} 笔</span>
            </div>
          </div>
          <div class="hero-stat" @click="$router.push('/customer/transactions')">
            <div class="hero-stat__icon hero-stat__icon--orange">
              <el-icon :size="20"><Money /></el-icon>
            </div>
            <div class="hero-stat__info">
              <span class="hero-stat__label">累计用水</span>
              <span class="hero-stat__value">{{ totalWater }} 桶</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ========== 产品列表 ========== -->
    <div class="products-section">
      <div class="section-header">
        <h2 class="section-title">
          <span class="title-accent"></span>
          选择产品下单
        </h2>
      </div>

      <div v-if="products.length > 0" class="product-grid">
        <div
          v-for="(product, idx) in products"
          :key="product.id"
          class="product-card"
          :style="{ animationDelay: idx * 0.05 + 's' }"
        >
          <div class="product-card__header" :class="`bg-${idx % 4}`">
            <span class="product-initial">{{ product.name?.charAt(0) || '水' }}</span>
            <span class="product-spec-badge">{{ product.spec }}</span>
          </div>
          <div class="product-card__body">
            <h3 class="product-name">{{ product.name }}</h3>
            <div class="product-price">
              <span class="price-amount">¥{{ Number(product.currentPrice).toFixed(2) }}</span>
              <span class="price-unit">/ 桶</span>
            </div>
            <div class="product-meta">
              <el-tag
                :type="product.stock > 10 ? 'success' : product.stock > 0 ? 'warning' : 'danger'"
                size="small"
                effect="plain"
              >
                {{ product.stock > 10 ? '库存充足' : product.stock > 0 ? `仅剩${product.stock}桶` : '暂时缺货' }}
              </el-tag>
            </div>
          </div>
          <div class="product-card__footer">
            <el-button
              type="primary"
              :disabled="product.stock <= 0"
              class="order-btn"
              @click="openOrder(product)"
            >
              {{ product.stock > 0 ? '立即下单' : '暂时缺货' }}
              <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <EmptyState
        v-else
        icon="ShoppingBag"
        title="暂无产品数据"
        description="请联系管理员添加可订购的桶装水产品"
      />
    </div>

    <!-- ========== 下单弹窗 ========== -->
    <el-dialog v-model="dialogVisible" title="确认下单" width="480px" class="order-dialog">
      <div class="order-product-info">
        <div class="order-product-icon">{{ orderForm.productName?.charAt(0) || '水' }}</div>
        <div class="order-product-detail">
          <strong>{{ orderForm.productName }}</strong>
          <span>{{ orderForm.spec }}</span>
        </div>
      </div>

      <el-descriptions :column="1" border style="margin-top: 16px">
        <el-descriptions-item label="单价">
          ¥{{ Number(orderForm.unitPrice).toFixed(2) }} / 桶
        </el-descriptions-item>
      </el-descriptions>

      <el-form label-width="80px" style="margin-top: 20px">
        <el-form-item label="订购数量">
          <el-input-number
            v-model="orderForm.quantity"
            :min="1"
            :max="orderForm.maxStock"
            size="large"
            @change="calcTotal"
          />
          <span class="stock-hint">（最多 {{ orderForm.maxStock }} 桶）</span>
        </el-form-item>
      </el-form>

      <div class="order-total">
        <span class="order-total__label">预估金额</span>
        <span class="order-total__amount">¥{{ totalAmount.toFixed(2) }}</span>
      </div>

      <el-alert
        type="info"
        :closable="false"
        show-icon
        style="margin-top: 12px"
        title="下单后将自动从账户余额扣款"
      />

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="ordering" @click="handleOrder">
          确认下单
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { getProductList } from '@/api/product'
import { placeOrder, getMyOrders } from '@/api/order'
import { getMyTransactions } from '@/api/transaction'
import { getCustomerInfo } from '@/api/customer'
import { ElMessage } from 'element-plus'
import EmptyState from '@/components/EmptyState.vue'
import { formatCurrency } from '@/utils/format'

const emit = defineEmits(['balance-changed'])
const auth = useAuthStore()

const userName = computed(() => auth.userName)
const balance = ref(auth.balance || 0)
const monthOrderCount = ref(0)
const totalWater = ref(0)

const products = ref([])
const dialogVisible = ref(false)
const ordering = ref(false)
const orderForm = ref({
  productId: null,
  productName: '',
  spec: '',
  unitPrice: 0,
  maxStock: 0,
  quantity: 1
})

const totalAmount = computed(() => orderForm.value.quantity * orderForm.value.unitPrice)
function calcTotal() { /* computed handles this */ }

// 中文日期
const todayDate = computed(() => {
  const now = new Date()
  const weekMap = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  return `今天是 ${now.getFullYear()} 年 ${now.getMonth() + 1} 月 ${now.getDate()} 日 ${weekMap[now.getDay()]}`
})

async function fetchProducts() {
  try {
    const data = await getProductList(1, 100)
    products.value = data.records || []
  } catch { }
}

async function fetchStats() {
  try {
    const info = await getCustomerInfo()
    balance.value = info.balance || 0
  } catch { }
  try {
    const orders = await getMyOrders(1, 100)
    const all = orders.records || []
    monthOrderCount.value = all.length
    totalWater.value = all
      .filter(o => o.status === 'COMPLETED')
      .reduce((sum, o) => sum + (o.quantity || 0), 0)
  } catch { }
}

function openOrder(product) {
  orderForm.value = {
    productId: product.id,
    productName: product.name,
    spec: product.spec,
    unitPrice: product.currentPrice,
    maxStock: product.stock,
    quantity: 1
  }
  dialogVisible.value = true
}

async function handleOrder() {
  ordering.value = true
  try {
    await placeOrder(orderForm.value.productId, orderForm.value.quantity)
    ElMessage.success('下单成功，已自动扣款')
    dialogVisible.value = false
    emit('balance-changed')
    fetchProducts()
    fetchStats()
  } catch { } finally { ordering.value = false }
}

onMounted(() => {
  fetchProducts()
  fetchStats()
})
</script>

<style scoped>
/* ---- Hero ---- */
.hero-section {
  background: linear-gradient(135deg, #409EFF 0%, #53a8ff 50%, #66b1ff 100%);
  border-radius: var(--radius-xl);
  padding: 36px 40px;
  margin-bottom: var(--spacing-lg);
  color: #fff;
  box-shadow: 0 6px 24px rgba(64, 158, 255, 0.25);
}
.hero-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--spacing-lg);
}
.hero-title {
  font-size: var(--font-size-xxl);
  font-weight: var(--font-weight-bold);
  margin: 0 0 4px;
}
.hero-date {
  font-size: var(--font-size-sm);
  opacity: 0.85;
  margin: 0;
}
.hero-stats {
  display: flex;
  gap: var(--spacing-md);
}
.hero-stat {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255,255,255,0.15);
  backdrop-filter: blur(8px);
  padding: 12px 18px;
  border-radius: 12px;
  cursor: pointer;
  transition: background var(--transition-fast);
}
.hero-stat:hover {
  background: rgba(255,255,255,0.25);
}
.hero-stat__icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.hero-stat__icon--green  { background: rgba(103,194,58,0.3); }
.hero-stat__icon--blue   { background: rgba(255,255,255,0.25); }
.hero-stat__icon--orange { background: rgba(230,162,60,0.3); }
.hero-stat__label {
  font-size: var(--font-size-xs);
  opacity: 0.85;
  display: block;
}
.hero-stat__value {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
}

/* ---- 产品区 ---- */
.products-section {
  margin-bottom: var(--spacing-lg);
}
.section-header {
  display: flex;
  align-items: center;
  margin-bottom: var(--spacing-lg);
}
.section-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
}
.title-accent {
  display: inline-block;
  width: 4px;
  height: 20px;
  background: var(--color-primary);
  border-radius: 2px;
}

/* ---- 产品网格 ---- */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--spacing-lg);
}
.product-card {
  background: #fff;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-normal);
  animation: cardEnter 0.4s ease both;
  display: flex;
  flex-direction: column;
}
.product-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

/* 彩色头部 */
.product-card__header {
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
.product-card__header.bg-0 { background: linear-gradient(135deg, #d9ecff, #ecf5ff); }
.product-card__header.bg-1 { background: linear-gradient(135deg, #e1f3d8, #f0f9eb); }
.product-card__header.bg-2 { background: linear-gradient(135deg, #faecd8, #fdf6ec); }
.product-card__header.bg-3 { background: linear-gradient(135deg, #f0e6ff, #f9f0ff); }
.product-initial {
  font-size: 42px;
  font-weight: var(--font-weight-bold);
  opacity: 0.35;
  color: var(--text-primary);
}
.product-spec-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(255,255,255,0.7);
  padding: 2px 10px;
  border-radius: 10px;
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

/* 产品信息 */
.product-card__body {
  padding: var(--spacing-md) var(--spacing-lg);
  flex: 1;
}
.product-name {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  margin: 0 0 8px;
}
.product-price {
  margin-bottom: 10px;
  display: flex;
  align-items: baseline;
  gap: 4px;
}
.price-amount {
  font-size: var(--font-size-xxl);
  font-weight: var(--font-weight-bold);
  color: var(--color-warning);
}
.price-unit {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}
.product-meta {
  margin-bottom: 4px;
}

/* 操作 */
.product-card__footer {
  padding: 0 var(--spacing-lg) var(--spacing-lg);
}
.order-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

/* ---- 下单弹窗 ---- */
.order-product-info {
  display: flex;
  align-items: center;
  gap: 14px;
}
.order-product-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #d9ecff, #ecf5ff);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: var(--font-weight-bold);
  color: var(--color-primary);
}
.order-product-detail {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.order-product-detail span {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}
.stock-hint {
  margin-left: 8px;
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
}
.order-total {
  margin-top: 16px;
  padding: 16px 20px;
  background: linear-gradient(135deg, #fef8e7, #fdf6ec);
  border-radius: var(--radius-md);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.order-total__label {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}
.order-total__amount {
  font-size: var(--font-size-xxl);
  font-weight: var(--font-weight-bold);
  color: var(--color-warning);
}
</style>
