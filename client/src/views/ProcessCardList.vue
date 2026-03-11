<template>
  <div class="list-container">
    <!-- 搜索区域 -->
    <el-card class="search-card" shadow="hover">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="单号/客户/产品"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 操作栏 -->
    <div class="toolbar">
      <el-button type="primary" @click="router.push('/create')">
        <el-icon><Plus /></el-icon>新建工艺卡
      </el-button>
      <el-button :disabled="selectedIds.length === 0" @click="handleBatchExport">
        <el-icon><Download /></el-icon>批量导出 ({{ selectedIds.length }})
      </el-button>
    </div>

    <!-- 数据表格 -->
    <el-card shadow="hover">
      <el-table
        v-loading="loading"
        :data="tableData"
        @selection-change="handleSelectionChange"
        border
        stripe
      >
        <el-table-column type="selection" width="50" />
        <el-table-column prop="cardNo" label="单据编号" width="160" show-overflow-tooltip />
        <el-table-column prop="planOrderNo" label="计划单号" width="140" show-overflow-tooltip />
        <el-table-column prop="customerCode" label="客户代码" width="100" />
        <el-table-column prop="productName" label="产品名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="material" label="材质" width="100" />
        <el-table-column prop="specification" label="规格" width="120" />
        <el-table-column prop="quantity" label="数量" width="80" align="right" />
        <el-table-column prop="orderDate" label="接单日期" width="110" />
        <el-table-column prop="deliveryDate" label="交付日期" width="110" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button-group>
              <el-button size="small" @click="handleEdit(row)">编辑</el-button>
              <el-button size="small" type="primary" @click="handleExport(row)">导出</el-button>
              <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
            </el-button-group>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getProcessCards, deleteProcessCard, exportPDF, batchExport } from '@/api'
import { downloadBlob } from '@/utils/download'
import type { ProcessCard } from '@/types'

const router = useRouter()

const loading = ref(false)
const tableData = ref<ProcessCard[]>([])
const selectedIds = ref<number[]>([])

const searchForm = reactive({
  keyword: '',
  dateRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getProcessCards({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      startDate: searchForm.dateRange?.[0],
      endDate: searchForm.dateRange?.[1]
    })
    if (res.success) {
      tableData.value = res.data
      pagination.total = res.pagination.total
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.dateRange = []
  handleSearch()
}

const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  fetchData()
}

const handleCurrentChange = (val: number) => {
  pagination.page = val
  fetchData()
}

const handleSelectionChange = (rows: ProcessCard[]) => {
  selectedIds.value = rows.filter(r => r.id).map(r => r.id!)
}

const handleEdit = (row: ProcessCard) => {
  router.push(`/edit/${row.id}`)
}

const handleDelete = async (row: ProcessCard) => {
  try {
    await ElMessageBox.confirm('确定删除该工艺卡吗？', '提示', { type: 'warning' })
    await deleteProcessCard(row.id!)
    ElMessage.success('删除成功')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleExport = async (row: ProcessCard) => {
  try {
    const blob = await exportPDF(row.id!)
    downloadBlob(blob, `${row.cardNo}.pdf`)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const handleBatchExport = async () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要导出的工艺卡')
    return
  }
  try {
    const blob = await batchExport(selectedIds.value)
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    downloadBlob(blob, `工艺卡批量导出_${date}.zip`)
    ElMessage.success('批量导出成功')
  } catch (error) {
    ElMessage.error('批量导出失败')
  }
}

onMounted(fetchData)
</script>

<style scoped>
.list-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.search-card {
  :deep(.el-card__body) {
    padding-bottom: 0;
  }
}

.toolbar {
  display: flex;
  gap: 12px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
