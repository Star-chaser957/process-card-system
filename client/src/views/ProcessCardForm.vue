<template>
  <div class="form-container">
    <el-card shadow="hover" class="form-card">
      <template #header>
        <div class="card-header">
          <span class="title">{{ isEdit ? '编辑工艺卡' : '新建工艺卡' }}</span>
          <div class="actions">
            <el-button @click="router.back()">取消</el-button>
            <el-button type="primary" @click="handleSubmit" :loading="submitting">
              保存
            </el-button>
          </div>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-position="right"
        label-width="100px"
        class="process-form"
      >
        <!-- 基础信息 -->
        <div class="section">
          <div class="section-title">基础信息</div>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="计划单号" prop="card.planOrderNo">
                <el-input v-model="formData.card.planOrderNo" placeholder="请输入计划单号" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="客户代码" prop="card.customerCode">
                <el-input v-model="formData.card.customerCode" placeholder="请输入客户代码" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="接单日期" prop="card.orderDate">
                <el-date-picker
                  v-model="formData.card.orderDate"
                  type="date"
                  placeholder="选择日期"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="产品名称" prop="card.productName">
                <el-input v-model="formData.card.productName" placeholder="请输入产品名称" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="材质">
                <el-input v-model="formData.card.material" placeholder="请输入材质" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="交付日期">
                <el-date-picker
                  v-model="formData.card.deliveryDate"
                  type="date"
                  placeholder="选择日期"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="规格">
                <el-input v-model="formData.card.specification" placeholder="请输入规格" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="数量">
                <el-input-number
                  v-model="formData.card.quantity"
                  :min="0"
                  :precision="2"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="交货状态">
                <el-input v-model="formData.card.deliveryStatus" placeholder="请输入交货状态" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="执行标准">
                <el-input v-model="formData.card.standard" placeholder="请输入执行标准" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="技术要求">
                <el-input
                  v-model="formData.card.technicalRequirements"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入技术要求"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 工艺流程 -->
        <div class="section">
          <div class="section-title">
            工艺流程
            <el-button
              size="small"
              type="primary"
              text
              @click="expandAll = !expandAll"
            >
              {{ expandAll ? '全部收起' : '全部展开' }}
            </el-button>
          </div>

          <el-collapse v-model="activeSteps">
            <el-collapse-item
              v-for="(step, index) in formData.steps"
              :key="step.stepCode"
              :name="step.stepCode"
              :title="`${index + 1}. ${step.stepName}`"
            >
              <div class="step-form">
                <el-row :gutter="20">
                  <!-- 生产部门 -->
                  <el-col :span="6">
                    <el-form-item label="生产部门">
                      <el-input
                        v-model="step.department"
                        placeholder="生产部门"
                      />
                    </el-form-item>
                  </el-col>

                  <!-- 特殊特性 -->
                  <el-col :span="6">
                    <el-form-item label="特殊特性">
                      <el-select v-model="step.specialFeature" placeholder="选择" clearable>
                        <el-option label="关键特性 S" value="S" />
                        <el-option label="重要特性 ■" value="■" />
                        <el-option label="过程特性 △" value="△" />
                      </el-select>
                    </el-form-item>
                  </el-col>

                  <!-- 交付时间 -->
                  <el-col :span="6">
                    <el-form-item label="交付时间">
                      <el-date-picker
                        v-model="step.deliveryTime"
                        type="datetime"
                        placeholder="选择时间"
                        value-format="YYYY-MM-DD HH:mm:ss"
                        style="width: 100%"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>

                <!-- 工艺选项 -->
                <el-row v-if="getStepConfig(step.stepCode)?.processOptions?.length" :gutter="20">
                  <el-col :span="24">
                    <el-form-item label="工艺选项">
                      <el-checkbox-group v-model="step.selectedOptions">
                        <el-checkbox
                          v-for="opt in getStepConfig(step.stepCode)?.processOptions"
                          :key="opt.value"
                          :label="opt.value"
                        >
                          {{ opt.label }}
                        </el-checkbox>
                      </el-checkbox-group>
                    </el-form-item>
                  </el-col>
                </el-row>

                <!-- 工艺参数 -->
                <el-row :gutter="20">
                  <el-col :span="12" v-if="['heat_treatment'].includes(step.stepCode)">
                    <el-form-item label="工艺参数">
                      <el-input
                        v-model="step.processParamsText"
                        type="textarea"
                        :rows="2"
                        placeholder="温度、时长、冷却方式等"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12" v-if="['packaging'].includes(step.stepCode)">
                    <el-form-item label="包装方式">
                      <el-input v-model="step.packagingMethod" placeholder="包装方式" />
                    </el-form-item>
                    <el-form-item label="防护要求">
                      <el-input v-model="step.protectionReq" placeholder="防护要求" />
                    </el-form-item>
                  </el-col>
                </el-row>

                <!-- 质量要求 -->
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="质量要求">
                      <el-input
                        v-model="step.qualityRequirement"
                        type="textarea"
                        :rows="2"
                        placeholder="质量要求"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="其他要求">
                      <el-input
                        v-model="step.otherRequirement"
                        type="textarea"
                        :rows="2"
                        placeholder="其他要求"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>
            </el-collapse-item>
          </el-collapse>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getProcessCard, createProcessCard, updateProcessCard, getStepConfigs } from '@/api'
import type { StepConfig } from '@/types'

const route = useRoute()
const router = useRouter()
const formRef = ref()

const isEdit = computed(() => !!route.params.id)
const submitting = ref(false)
const stepConfigs = ref<StepConfig[]>([])
const expandAll = ref(false)
const activeSteps = ref<string[]>([])

const formData = reactive({
  card: {
    planOrderNo: '',
    customerCode: '',
    orderDate: '',
    productName: '',
    material: '',
    deliveryDate: '',
    specification: '',
    quantity: undefined as number | undefined,
    deliveryStatus: '',
    standard: '',
    technicalRequirements: ''
  },
  steps: [] as any[]
})

const rules = {
  'card.planOrderNo': [{ required: true, message: '请输入计划单号', trigger: 'blur' }],
  'card.customerCode': [{ required: true, message: '请输入客户代码', trigger: 'blur' }],
  'card.orderDate': [{ required: true, message: '请选择接单日期', trigger: 'change' }],
  'card.productName': [{ required: true, message: '请输入产品名称', trigger: 'blur' }]
}

const getStepConfig = (stepCode: string) => {
  return stepConfigs.value.find(c => c.stepCode === stepCode)
}

const initSteps = () => {
  formData.steps = stepConfigs.value.map(config => ({
    stepName: config.stepName,
    stepCode: config.stepCode,
    stepOrder: config.stepOrder,
    department: '',
    specialFeature: '',
    processType: '',
    selectedOptions: [],
    processParams: {},
    processParamsText: '',
    packagingMethod: '',
    protectionReq: '',
    qualityRequirement: '',
    deliveryTime: '',
    otherRequirement: ''
  }))
  activeSteps.value = stepConfigs.value.map(c => c.stepCode)
}

const loadData = async () => {
  if (!isEdit.value) return

  try {
    const res = await getProcessCard(Number(route.params.id))
    if (res.success) {
      const { card, steps } = res.data
      Object.assign(formData.card, card)

      // 还原工序数据
      if (steps && steps.length > 0) {
        formData.steps = stepConfigs.value.map(config => {
          const savedStep = steps.find((s: any) => s.stepName === config.stepName)
          return {
            stepName: config.stepName,
            stepCode: config.stepCode,
            stepOrder: config.stepOrder,
            department: savedStep?.department || '',
            specialFeature: savedStep?.specialFeature || '',
            processType: savedStep?.processType || '',
            selectedOptions: savedStep?.processOptions || [],
            processParams: savedStep?.processParams || {},
            processParamsText: '',
            packagingMethod: '',
            protectionReq: '',
            qualityRequirement: savedStep?.qualityRequirement || '',
            deliveryTime: savedStep?.deliveryTime || '',
            otherRequirement: savedStep?.otherRequirement || ''
          }
        })
      }
    }
  } catch (error) {
    ElMessage.error('加载数据失败')
  }
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    // 转换工序数据格式
    const steps = formData.steps.map(step => ({
      stepName: step.stepName,
      stepOrder: step.stepOrder,
      department: step.department,
      specialFeature: step.specialFeature,
      processType: step.processType,
      processOptions: step.selectedOptions,
      processParams: step.processParamsText
        ? { params: step.processParamsText }
        : {},
      qualityRequirement: step.qualityRequirement,
      deliveryTime: step.deliveryTime,
      otherRequirement: step.otherRequirement
    }))

    const payload = {
      card: { ...formData.card },
      steps
    }

    if (isEdit.value) {
      await updateProcessCard(Number(route.params.id), payload)
      ElMessage.success('更新成功')
    } else {
      await createProcessCard(payload)
      ElMessage.success('创建成功')
    }

    router.push('/')
  } catch (error: any) {
    ElMessage.error(error.message || '保存失败')
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  const configsRes = await getStepConfigs()
  if (configsRes.success) {
    stepConfigs.value = configsRes.data
    initSteps()
    loadData()
  }
})
</script>

<style scoped lang="scss">
.form-container {
  max-width: 1200px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .title {
    font-size: 18px;
    font-weight: 600;
  }
}

.section {
  margin-bottom: 30px;

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 20px;
    padding-left: 12px;
    border-left: 4px solid #c62f2f;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.step-form {
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

:deep(.el-collapse-item__header) {
  font-weight: 500;
  padding-left: 10px;
}

:deep(.el-collapse-item__content) {
  padding-bottom: 10px;
}
</style>
