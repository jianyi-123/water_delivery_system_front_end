<template>
  <div class="page">
    <h3 class="page-title">账户充值</h3>

    <el-card shadow="never" style="max-width: 500px; margin: 0 auto;">
      <div class="balance-display">
        <span>当前余额</span>
        <span class="balance-amount">¥{{ balance.toFixed(2) }}</span>
      </div>

      <el-form ref="formRef" :model="form" label-width="80px" style="margin-top: 24px">
        <el-form-item label="充值金额">
          <el-input-number v-model="form.amount" :precision="2" :min="0.01" style="width: 100%" placeholder="请输入充值金额" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" placeholder="充值说明（可选）" />
        </el-form-item>
        <el-form-item>
          <el-button type="success" :loading="submitting" style="width: 100%" size="large" @click="handleRecharge">
            确认充值
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { recharge, getCustomerInfo } from '@/api/customer'
import { ElMessage } from 'element-plus'

const emit = defineEmits(['balance-changed'])

const balance = ref(0)
const submitting = ref(false)
const form = ref({ amount: 100, remark: '' })

async function fetchBalance() {
  try {
    const info = await getCustomerInfo()
    balance.value = info.balance || 0
  } catch { }
}

async function handleRecharge() {
  if (!form.value.amount || form.value.amount <= 0) {
    ElMessage.warning('请输入有效的充值金额')
    return
  }
  submitting.value = true
  try {
    await recharge(form.value.amount, form.value.remark || '账户充值')
    ElMessage.success('充值成功')
    form.value.amount = 100
    form.value.remark = ''
    fetchBalance()
    emit('balance-changed')
  } catch { } finally { submitting.value = false }
}

onMounted(() => { fetchBalance() })
</script>

<style scoped>
.page { max-width: 1100px; }
.page-title { margin-bottom: 24px; color: #303133; }
.balance-display {
  text-align: center;
  padding: 20px 0;
  background: #f5f7fa;
  border-radius: 8px;
}
.balance-display > span:first-child {
  display: block;
  color: #909399;
  font-size: 14px;
  margin-bottom: 8px;
}
.balance-amount {
  font-size: 32px;
  font-weight: bold;
  color: #67c23a;
}
</style>
