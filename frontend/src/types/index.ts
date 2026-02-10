// Common types for the application

export interface User {
  id: number
  email: string
  full_name: string
  role: string
}

export interface Pet {
  id: number
  name: string
  species: string
  breed: string
  gender: string
  birth_date?: string
  weight?: number
  owner_id: number
  ehr_data?: Record<string, any>
}

export interface Owner {
  id: number
  name: string
  phone: string
  email?: string
  address?: string
}

export interface Appointment {
  id: number
  owner_id: number
  pet_id: number
  doctor_id?: number
  appoint_time: string
  status: string
  no_show_probability?: number
}

export interface MedicalRecord {
  id: number
  pet_id: number
  doctor_id: number
  symptoms_raw?: string
  diagnosis?: string
  treatment_plan?: string
  created_at: string
}
