import { api } from '../utils/api'
import { Pocket, PocketRequest } from '../types'

export const pocketService = {
  async createPocket(data: PocketRequest): Promise<{ message: string; pocket: Pocket }> {
    const response = await api.post<{ message: string; pocket: Pocket }>('/pockets', data)
    return response.data
  },

  async getPockets(): Promise<{ pockets: Pocket[]; total_percentage: number; remaining: number }> {
    const response = await api.get<{ pockets: Pocket[]; total_percentage: number; remaining: number }>('/pockets')
    return response.data
  },

  async getPocket(id: number): Promise<{ pocket: Pocket }> {
    const response = await api.get<{ pocket: Pocket }>(`/pockets/${id}`)
    return response.data
  },

  async updatePocket(id: number, data: PocketRequest): Promise<{ message: string; pocket: Pocket }> {
    const response = await api.put<{ message: string; pocket: Pocket }>(`/pockets/${id}`, data)
    return response.data
  },

  async deletePocket(id: number): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/pockets/${id}`)
    return response.data
  },

  async allocateSalary(): Promise<{ message: string; salary: number; pockets: Pocket[] }> {
    const response = await api.post<{ message: string; salary: number; pockets: Pocket[] }>('/pockets/allocate')
    return response.data
  },
}
