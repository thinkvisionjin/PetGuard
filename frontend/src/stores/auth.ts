import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import apiClient from '@/api/client'

interface User {
  id: number
  email: string
  role: string
  full_name: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('access_token'))
  
  const isAuthenticated = computed(() => !!token.value)
  const userRole = computed(() => user.value?.role)
  
  async function login(email: string, password: string) {
    const formData = new FormData()
    formData.append('username', email)
    formData.append('password', password)
    
    const response = await apiClient.post('/auth/login', formData)
    token.value = response.data.access_token
    user.value = response.data.user
    
    localStorage.setItem('access_token', token.value!)
  }
  
  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('access_token')
  }
  
  return {
    user,
    token,
    isAuthenticated,
    userRole,
    login,
    logout,
  }
})
