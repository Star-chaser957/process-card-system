export interface ProcessCard {
  id?: number
  cardNo?: string
  planOrderNo: string
  customerCode: string
  orderDate: string
  productName: string
  material: string
  deliveryDate: string
  specification: string
  quantity: number
  deliveryStatus: string
  standard: string
  technicalRequirements: string
  creator?: string
  createTime?: string
  updateTime?: string
  steps?: ProcessStep[]
}

export interface ProcessStep {
  id?: number
  cardId?: number
  stepName: string
  stepOrder: number
  department: string
  specialFeature: string
  processType: string
  processOptions: Record<string, boolean>
  processParams: Record<string, string>
  qualityRequirement: string
  deliveryTime: string
  otherRequirement: string
}

export interface StepConfig {
  id: number
  stepName: string
  stepCode: string
  stepOrder: number
  hasDepartment: boolean
  hasSpecialFeature: boolean
  processOptions: Array<{ label: string; value: string }>
  qualityFields: string[]
  isActive: boolean
}

export interface Pagination {
  total: number
  page: number
  pageSize: number
}
