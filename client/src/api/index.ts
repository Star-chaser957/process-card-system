import axios from 'axios'
import type { ProcessCard, StepConfig, Pagination } from '@/types'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000
})

// 获取工序配置
export const getStepConfigs = () =>
  api.get('/process-cards/step-configs').then(res => res.data)

// 获取工艺卡列表
export const getProcessCards = (params: {
  page?: number
  pageSize?: number
  keyword?: string
  startDate?: string
  endDate?: string
}) =>
  api.get('/process-cards', { params }).then(res => res.data)

// 获取单张工艺卡
export const getProcessCard = (id: number) =>
  api.get(`/process-cards/${id}`).then(res => res.data)

// 创建工艺卡
export const createProcessCard = (data: { card: Partial<ProcessCard>; steps: any[] }) =>
  api.post('/process-cards', data).then(res => res.data)

// 更新工艺卡
export const updateProcessCard = (id: number, data: { card: Partial<ProcessCard>; steps: any[] }) =>
  api.put(`/process-cards/${id}`, data).then(res => res.data)

// 删除工艺卡
export const deleteProcessCard = (id: number) =>
  api.delete(`/process-cards/${id}`).then(res => res.data)

// 导出单张PDF
export const exportPDF = (id: number) =>
  api.get(`/process-cards/${id}/pdf`, { responseType: 'blob' }).then(res => res.data)

// 批量导出
export const batchExport = (ids: number[]) =>
  api.post('/process-cards/batch-export', { ids }, { responseType: 'blob' }).then(res => res.data)
