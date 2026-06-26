<template>
  <div>
    <PageHeader title="送水员管理" subtitle="管理配送人员信息">
      <template #actions>
        <el-button type="primary" :icon="Plus" @click="openDialog()">新增送水员</el-button>
      </template>
    </PageHeader>

    <div class="filter-bar">
      <el-input v-model="search" placeholder="搜索姓名/电话..." :prefix-icon="Search" clearable style="width: 260px" />
    </div>

    <el-card shadow="hover">
      <el-table :data="filteredList" v-loading="loading" stripe highlight-current-row>
        <el-table-column prop="id" label="ID" width="65" />
        <el-table-column prop="name" label="姓名" min-width="110" />
        <el-table-column prop="phone" label="电话" width="140" />
        <el-table-column label="入职日期" width="140">
          <template #default="{ row }">{{ row.hireDate || '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="openDialog(row)">编辑</el-button>
            <el-popconfirm title="确定删除该送水员？" @confirm="handleDelete(row.id)">
              <template #reference>
                <el-button type="danger" size="small" link>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
        <template #empty>
          <EmptyState icon="User" title="暂无送水员" description="点击右上角按钮新增" />
        </template>
      </el-table>

      <div class="pagination-wrap" v-if="total > 0">
        <span class="total-text">共 {{ total }} 条记录</span>
        <el-pagination v-model:current-page="page" :page-size="size" :total="total" layout="prev, pager, next" @current-change="fetchData" />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑送水员' : '新增送水员'" width="520px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="姓名"><el-input v-model="form.name" placeholder="姓名" /></el-form-item>
        <el-form-item label="电话"><el-input v-model="form.phone" placeholder="手机号码" /></el-form-item>
        <el-form-item label="入职日期">
          <el-date-picker v-model="form.hireDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getDeliveryManList, createDeliveryMan, updateDeliveryMan, deleteDeliveryMan } from '@/api/deliveryMan'
import { ElMessage } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'
import EmptyState from '@/components/EmptyState.vue'

const list = ref([]), loading = ref(false), page = ref(1), size = ref(10), total = ref(0)
const search = ref('')
const dialogVisible = ref(false), isEdit = ref(false), editId = ref(null), submitting = ref(false)
const form = ref({ name: '', phone: '', hireDate: '' })

const filteredList = computed(() => {
  if (!search.value) return list.value
  const kw = search.value.toLowerCase()
  return list.value.filter(d => d.name?.toLowerCase().includes(kw) || d.phone?.includes(kw))
})

async function fetchData() {
  loading.value = true
  try { const data = await getDeliveryManList(page.value, size.value); list.value = data.records || []; total.value = data.total || 0 } catch { } finally { loading.value = false }
}

function openDialog(row) {
  if (row) { isEdit.value = true; editId.value = row.id; form.value = { ...row } }
  else { isEdit.value = false; editId.value = null; form.value = { name: '', phone: '', hireDate: '' } }
  dialogVisible.value = true
}

async function handleSubmit() {
  submitting.value = true
  try {
    isEdit.value ? await updateDeliveryMan(editId.value, form.value) : await createDeliveryMan(form.value)
    ElMessage.success(isEdit.value ? '更新成功' : '新增成功')
    dialogVisible.value = false; fetchData()
  } catch { } finally { submitting.value = false }
}

async function handleDelete(id) {
  try { await deleteDeliveryMan(id); ElMessage.success('删除成功'); fetchData() } catch { }
}

onMounted(() => { fetchData() })
</script>
