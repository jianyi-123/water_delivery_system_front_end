<template>
  <div class="page">
    <h3 class="page-title">产品浏览</h3>
    <p class="page-desc">选择您需要的桶装水进行下单</p>

    <el-row :gutter="20">
      <el-col v-for="product in products" :key="product.id" :span="8" style="margin-bottom: 20px">
        <el-card shadow="hover" class="product-card">
          <div class="product-name">{{ product.name }}</div>
          <div class="product-spec">{{ product.spec }}</div>
          <div class="product-price">¥{{ Number(product.currentPrice).toFixed(2) }} / 桶</div>
          <div class="product-stock">库存：{{ product.stock }} 桶</div>
          <el-button type="primary" :disabled="product.stock <= 0" style="margin-top: 12px; width: 100%" @click="openOrder(product)">
            {{ product.stock > 0 ? '立即下单' : '暂时缺货' }}
          </el-button>
        </el-card>
      </el-col>
    </el-row>

    <div v-if="products.length === 0" style="text-align: center; padding: 60px 0; color: #909399;">
      暂无产品数据
    </div>

    <!-- 下单弹窗 -->
    <el-dialog v-model="dialogVisible" title="确认下单" width="480px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="产品">{{ orderForm.productName }}</el-descriptions-item>
        <el-descriptions-item label="规格">{{ orderForm.spec }}</el-descriptions-item>
        <el-descriptions-item label="单价">¥{{ Number(orderForm.unitPrice).toFixed(2) }}</el-descriptions-item>
      </el-descriptions>

      <el-form label-width="80px" style="margin-top: 20px">
        <el-form-item label="数量">
          <el-input-number v-model="orderForm.quantity" :min="1" :max="orderForm.maxStock" @change="calcTotal" />
          <span style="margin-left: 8px; color: #909399;">（最多 {{ orderForm.maxStock }} 桶）</span>
        </el-form-item>
        <el-form-item label="预估金额">
          <span style="font-size: 18px; color: #e6a23c; font-weight: bold;">¥{{ totalAmount.toFixed(2) }}</span>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="ordering" @click="handleOrder">确认下单</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getProductList } from '@/api/product'
import { placeOrder } from '@/api/order'
import { ElMessage } from 'element-plus'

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

const totalAmount = computed(() => {
  return orderForm.value.quantity * orderForm.value.unitPrice
})

function calcTotal() { /* computed auto-updates */ }

async function fetchProducts() {
  try {
    const data = await getProductList(1, 100)
    products.value = data.records || []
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
    ElMessage.success('下单成功')
    dialogVisible.value = false
    fetchProducts() // 刷新库存
  } catch { } finally { ordering.value = false }
}

onMounted(() => { fetchProducts() })
</script>

<style scoped>
.page { max-width: 1000px; }
.page-title { margin-bottom: 4px; color: #303133; }
.page-desc { color: #909399; margin-bottom: 20px; }
.product-card { text-align: center; }
.product-name { font-size: 18px; font-weight: bold; color: #303133; }
.product-spec { color: #909399; margin-top: 4px; }
.product-price { font-size: 20px; color: #e6a23c; font-weight: bold; margin-top: 8px; }
.product-stock { color: #606266; margin-top: 4px; font-size: 13px; }
</style>
