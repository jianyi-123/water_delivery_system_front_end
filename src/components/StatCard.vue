<template>
  <el-card shadow="hover" class="stat-card" :class="`stat-card--${color}`">
    <div class="stat-card__inner">
      <div class="stat-card__icon" :class="`stat-card__icon--${color}`">
        <el-icon :size="22"><component :is="icon" /></el-icon>
      </div>
      <div class="stat-card__body">
        <div class="stat-card__label">{{ label }}</div>
        <div class="stat-card__value">{{ value }}</div>
        <div v-if="trend !== undefined" class="stat-card__trend" :class="trend >= 0 ? 'up' : 'down'">
          <el-icon><component :is="trend >= 0 ? 'Top' : 'Bottom'" /></el-icon>
          {{ Math.abs(trend) }}%
          <span class="trend-label">较上月</span>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  icon: { type: String, default: 'DataAnalysis' },
  color: { type: String, default: 'blue' },  // blue | green | orange | purple
  trend: { type: Number, default: undefined }  // positive = up, negative = down
})
</script>

<style scoped>
.stat-card {
  border-radius: var(--radius-lg) !important;
  transition: all var(--transition-normal);
  cursor: default;
}
.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg) !important;
}

.stat-card__inner {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

/* 图标圆 */
.stat-card__icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.stat-card__icon--blue   { background: linear-gradient(135deg, #d9ecff, #ecf5ff); color: #409EFF; }
.stat-card__icon--green  { background: linear-gradient(135deg, #e1f3d8, #f0f9eb); color: #67C23A; }
.stat-card__icon--orange { background: linear-gradient(135deg, #faecd8, #fdf6ec); color: #E6A23C; }
.stat-card__icon--purple { background: linear-gradient(135deg, #f0e6ff, #f9f0ff); color: #9b59b6; }

.stat-card__label {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin-bottom: 4px;
}
.stat-card__value {
  font-size: 26px;
  font-weight: var(--font-weight-bold);
  color: var(--text-primary);
  line-height: 1.2;
}
.stat-card__trend {
  font-size: var(--font-size-xs);
  display: flex;
  align-items: center;
  gap: 2px;
  margin-top: 4px;
}
.stat-card__trend.up {
  color: var(--color-success);
}
.stat-card__trend.down {
  color: var(--color-danger);
}
.trend-label {
  color: var(--text-secondary);
  font-weight: var(--font-weight-normal);
}
</style>
