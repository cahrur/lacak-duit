import { api } from '../utils/api'
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../types'

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', credentials)
    return response.data
  },

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', userData)
    return response.data
  },

  async getProfile(): Promise<User> {
    const response = await api.get<{ user: User }>('/auth/profile')
    return response.data.user
  },

  async updateSalary(data: { name: string; salary: number }): Promise<User> {
    const response = await api.put<{ message: string; user: User }>('/auth/profile', data)
    return response.data.user
  },
}
