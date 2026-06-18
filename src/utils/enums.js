/**
 * 订单状态中文映射
 */
export const OrderStatusMap = {
  PLACED: '已下单',
  DISPATCHED: '配送中',
  COMPLETED: '已完成',
  CANCELLED: '已取消'
}

/**
 * 订单状态对应 Element Plus Tag 颜色
 */
export const OrderStatusColorMap = {
  PLACED: 'warning',
  DISPATCHED: '',
  COMPLETED: 'success',
  CANCELLED: 'info'
}

/**
 * 订单状态下拉选项（label 给用户看，value 发送给后端筛选）
 * value 必须匹配数据库存储值（dbValue），不是显示名（displayName）
 */
export const OrderStatusOptions = [
  { label: '全部', value: '' },
  { label: '已下单', value: '已下单' },
  { label: '配送中', value: '派单' },
  { label: '已完成', value: '完成' },
  { label: '已取消', value: '已取消' }
]

/**
 * 交易类型中文映射
 */
export const TransactionTypeMap = {
  RECHARGE: '充值',
  CONSUME: '消费',
  REFUND: '退款',
  DISCOUNT: '优惠减免'
}

/**
 * 交易类型颜色
 */
export const TransactionTypeColorMap = {
  RECHARGE: 'success',
  CONSUME: 'danger',
  REFUND: 'warning',
  DISCOUNT: 'info'
}
