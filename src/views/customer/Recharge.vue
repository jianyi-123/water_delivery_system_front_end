<template>
  <div>
    <PageHeader title="账户充值" subtitle="充值后可自动扣款下单，方便快捷" />

    <el-row :gutter="24" justify="center">
      <el-col :span="12">
        <el-card shadow="hover" class="recharge-card">
          <!-- 余额展示 -->
          <div class="balance-display">
            <div class="balance-icon">
              <el-icon :size="28"><Wallet /></el-icon>
            </div>
            <div class="balance-info">
              <span class="balance-label">当前余额</span>
              <span class="balance-amount">¥{{ balance.toFixed(2) }}</span>
            </div>
          </div>

          <!-- 快捷金额 -->
          <div class="quick-amounts">
            <span class="quick-label">快捷金额</span>
            <div class="quick-pills">
              <button
                v-for="val in quickAmounts"
                :key="val"
                class="quick-pill"
                :class="{ active: form.amount === val }"
                @click="form.amount = val"
              >
                ¥{{ val }}
              </button>
            </div>
          </div>

          <!-- 表单 -->
          <el-form ref="formRef" :model="form" label-width="80px" class="recharge-form">
            <el-form-item label="充值金额">
              <el-input-number
                v-model="form.amount"
                :precision="2"
                :min="0.01"
                :step="50"
                style="width: 100%"
                size="large"
                placeholder="请输入充值金额"
              />
            </el-form-item>
            <el-form-item label="备注">
              <el-input
                v-model="form.remark"
                placeholder="充值说明（可选）"
                maxlength="50"
                show-word-limit
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="success"
                :loading="submitting"
                size="large"
                class="submit-btn"
                @click="handleRecharge"
              >
                确认充值
              </el-button>
            </el-form-item>
          </el-form>

          <el-alert
            type="info"
            :closable="false"
            show-icon
            title="充值金额将存入账户余额，下单时自动扣款"
          />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { recharge, getCustomerInfo } from '@/api/customer'
import { ElMessage } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'

const emit = defineEmits(['balance-changed'])

const balance = ref(0)
const submitting = ref(false)
const form = ref({ amount: 100, remark: '' })
const quickAmounts = [50, 100, 200, 500]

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
    ElMessage.success('充值成功！')
    form.value.amount = 100
    form.value.remark = ''
    fetchBalance()
    emit('balance-changed')
  } catch { } finally { submitting.value = false }
}

onMounted(() => { fetchBalance() })
</script>

<style scoped>
.recharge-card {
  border-radius: var(--radius-lg) !important;
}

/* 余额 */
.balance-display {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-lg);
  background: linear-gradient(135deg, #f0f9eb, #e1f3d8);
  border-radius: var(--radius-lg);
  margin-bottom: var(--spacing-lg);
}
.balance-icon {
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #67C23A, #85ce61);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
}
.balance-info {
  display: flex;
  flex-direction: column;
}
.balance-label {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}
.balance-amount {
  font-size: 32px;
  font-weight: var(--font-weight-bold);
  color: var(--color-success);
}

/* 快捷金额 */
.quick-amounts {
  margin-bottom: var(--spacing-lg);
}
.quick-label {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin-bottom: 8px;
  display: block;
}
.quick-pills {
  display: flex;
  gap: var(--spacing-sm);
}
.quick-pill {
  flex: 1;
  padding: 10px 0;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  background: var(--bg-card);
  color: var(--text-regular);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: all var(--transition-fast);
}
.quick-pill:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
.quick-pill.active {
  background: var(--color-primary-lightest);
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.recharge-form {
  margin-bottom: var(--spacing-md);
}
.submit-btn {
  width: 100%;
  height: 44px;
  font-size: var(--font-size-md);
  letter-spacing: 4px;
}
</style>
