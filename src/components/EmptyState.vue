<template>
  <div class="empty-state">
    <div class="empty-state__icon">
      <el-icon :size="64"><component :is="icon" /></el-icon>
    </div>
    <h4 class="empty-state__title">{{ title }}</h4>
    <p v-if="description" class="empty-state__desc">{{ description }}</p>
    <el-button v-if="actionText" type="primary" @click="$emit('action')">
      {{ actionText }}
    </el-button>
  </div>
</template>

<script setup>
defineProps({
  icon: { type: String, default: 'Inbox' },
  title: { type: String, default: '暂无数据' },
  description: { type: String, default: '' },
  actionText: { type: String, default: '' }
})

defineEmits(['action'])
</script>

<style scoped>
.empty-state {
  text-align: center;
  padding: 80px 20px;
}
.empty-state__icon {
  color: var(--border-base);
  margin-bottom: var(--spacing-lg);
}
.empty-state__title {
  font-size: var(--font-size-md);
  color: var(--text-regular);
  margin: 0 0 var(--spacing-sm);
  font-weight: var(--font-weight-medium);
}
.empty-state__desc {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin: 0 0 var(--spacing-lg);
}
</style>
