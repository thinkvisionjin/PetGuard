import { defineStore } from 'pinia'
import { ref } from 'vue'
import apiClient from '@/api/client'

interface Pet {
  id: number
  name: string
  species: string
  breed: string
  gender: string
  owner_id: number
}

export const usePetStore = defineStore('pet', () => {
  const pets = ref<Pet[]>([])
  const currentPet = ref<Pet | null>(null)
  const loading = ref(false)
  
  async function fetchPets(params?: { owner_id?: number; search?: string }) {
    loading.value = true
    try {
      const response = await apiClient.get('/pets/', { params })
      pets.value = response.data.items
    } finally {
      loading.value = false
    }
  }
  
  async function fetchPet(id: number) {
    loading.value = true
    try {
      const response = await apiClient.get(`/pets/${id}`)
      currentPet.value = response.data
    } finally {
      loading.value = false
    }
  }
  
  return {
    pets,
    currentPet,
    loading,
    fetchPets,
    fetchPet,
  }
})
