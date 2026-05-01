import axios, { AxiosInstance, AxiosResponse } from 'axios'

// API base URL - should be configured via environment variable
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

// Create axios instance
export const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error('❌ API Request Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor for logging
api.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url} - ${response.status}`)
    return response
  },
  (error) => {
    console.error(`❌ API Response Error: ${error.config?.method?.toUpperCase()} ${error.config?.url} - ${error.response?.status}`)
    return Promise.reject(error)
  }
)

// API Response types
export interface ApiResponse<T = any> {
  data: T
  message?: string
  status: number
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  size: number
  pages: number
}

// Auth API
export const authApi = {
  login: (username: string, password: string) =>
    api.post('/auth/login', { username, password }),
  
  register: (data: {
    username: string
    email: string
    password: string
    full_name: string
  }) => api.post('/auth/register', data),
  
  refreshToken: (refresh_token: string) =>
    api.post('/auth/refresh', { refresh_token }),
  
  changePassword: (current_password: string, new_password: string) =>
    api.post('/auth/change-password', { current_password, new_password }),
  
  resetPassword: (email: string) =>
    api.post('/auth/reset-password', { email }),
}

// Devices API
export interface Device {
  id: string
  name: string
  device_id: string
  device_type: string
  location: string
  status: 'online' | 'offline' | 'maintenance'
  last_seen: string
  battery_level: number
  signal_strength: number
  firmware_version: string
  created_at: string
  updated_at: string
}

export const devicesApi = {
  getDevices: (params?: {
    page?: number
    size?: number
    status?: string
    device_type?: string
    search?: string
  }) => api.get<PaginatedResponse<Device>>('/devices', { params }),
  
  getDevice: (id: string) => api.get<Device>(`/devices/${id}`),
  
  createDevice: (data: Partial<Device>) => api.post<Device>('/devices', data),
  
  updateDevice: (id: string, data: Partial<Device>) => 
    api.put<Device>(`/devices/${id}`, data),
  
  deleteDevice: (id: string) => api.delete(`/devices/${id}`),
  
  updateDeviceStatus: (id: string, status: string) =>
    api.patch(`/devices/${id}/status`, { status }),
  
  getDeviceStats: () => api.get('/devices/stats'),
}

// Telemetry API
export interface TelemetryData {
  timestamp: string
  temperature: number
  humidity: number
  voltage: number
  device_id: string
}

export interface TelemetryQuery {
  device_ids?: string[]
  start_time?: string
  end_time?: string
  limit?: number
  offset?: number
}

export const telemetryApi = {
  getTelemetry: (query: TelemetryQuery) =>
    api.post<TelemetryData[]>('/telemetry/query', query),
  
  getLatestTelemetry: (device_ids?: string[]) =>
    api.get<TelemetryData[]>('/telemetry/latest', { 
      params: { device_ids: device_ids?.join(',') } 
    }),
  
  getTelemetryStats: (query: TelemetryQuery) =>
    api.post('/telemetry/stats', query),
  
  ingestTelemetry: (data: TelemetryData[]) =>
    api.post('/telemetry/ingest', data),
}

// Alerts API
export interface AlertRule {
  id: string
  name: string
  description: string
  device_id: string
  field: string
  operator: string
  threshold: number
  severity: 'low' | 'medium' | 'high' | 'critical'
  is_active: boolean
  cooldown_minutes: number
  created_at: string
  updated_at: string
}

export interface AlertEvent {
  id: string
  alert_rule_id: string
  device_id: string
  message: string
  severity: string
  triggered_at: string
  acknowledged_at?: string
  acknowledged_by?: string
}

export const alertsApi = {
  getAlertRules: (params?: {
    page?: number
    size?: number
    is_active?: boolean
    device_id?: string
  }) => api.get<PaginatedResponse<AlertRule>>('/alerts', { params }),
  
  getAlertRule: (id: string) => api.get<AlertRule>(`/alerts/${id}`),
  
  createAlertRule: (data: Partial<AlertRule>) => 
    api.post<AlertRule>('/alerts', data),
  
  updateAlertRule: (id: string, data: Partial<AlertRule>) =>
    api.put<AlertRule>(`/alerts/${id}`, data),
  
  deleteAlertRule: (id: string) => api.delete(`/alerts/${id}`),
  
  toggleAlertRule: (id: string, is_active: boolean) =>
    api.patch(`/alerts/${id}/toggle`, { is_active }),
  
  getAlertEvents: (params?: {
    page?: number
    size?: number
    device_id?: string
    severity?: string
    acknowledged?: boolean
  }) => api.get<PaginatedResponse<AlertEvent>>('/alerts/events', { params }),
  
  acknowledgeAlert: (id: string) =>
    api.patch(`/alerts/events/${id}/acknowledge`),
  
  getAlertStats: () => api.get('/alerts/stats'),
}

// Reports API
export interface Report {
  id: string
  name: string
  report_type: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  format: 'json' | 'csv' | 'pdf'
  file_path?: string
  parameters: Record<string, any>
  created_at: string
  updated_at: string
  generated_at?: string
}

export const reportsApi = {
  getReports: (params?: {
    page?: number
    size?: number
    report_type?: string
    status?: string
  }) => api.get<PaginatedResponse<Report>>('/reports', { params }),
  
  getReport: (id: string) => api.get<Report>(`/reports/${id}`),
  
  generateReport: (data: {
    name: string
    report_type: string
    format: 'json' | 'csv' | 'pdf'
    parameters: Record<string, any>
  }) => api.post<Report>('/reports/generate', data),
  
  downloadReport: (id: string) => api.get(`/reports/${id}/download`, {
    responseType: 'blob',
  }),
  
  deleteReport: (id: string) => api.delete(`/reports/${id}`),
  
  getReportTemplates: () => api.get('/reports/templates'),
}

export default api
