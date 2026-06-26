<template>
  <div class="page-header">
    <div class="page-header__left">
      <h2 class="page-header__title">
        <span class="title-accent"></span>
        {{ title }}
      </h2>
      <p v-if="subtitle" class="page-header__subtitle">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.actions" class="page-header__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' }
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--spacing-lg);
  flex-wrap: wrap;
  gap: var(--spacing-md);
}
.page-header__left {
  flex: 1;
}
.page-header__title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
}
.title-accent {
  display: inline-block;
  width: 4px;
  height: 22px;
  background: var(--color-primary);
  border-radius: 2px;
}
.page-header__subtitle {
  margin: 4px 0 0 14px;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}
.page-header__actions {
  flex-shrink: 0;
}
</style>
