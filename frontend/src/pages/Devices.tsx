import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { devicesApi } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import { 
  Cpu, 
  Plus, 
  Edit, 
  Trash2, 
  Power, 
  Wifi, 
  WifiOff, 
  Settings,
  Search,
  Filter
} from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'

interface Device {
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

const Devices: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingDevice, setEditingDevice] = useState<Device | null>(null)
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data: devicesData, isLoading, error } = useQuery({
    queryKey: ['devices', page, statusFilter, searchTerm],
    queryFn: () => devicesApi.getDevices({
      page,
      size: 10,
      status: statusFilter === 'all' ? undefined : statusFilter,
      search: searchTerm || undefined,
    }),
  })

  const deleteDeviceMutation = useMutation({
    mutationFn: devicesApi.deleteDevice,
    onSuccess: () => {
      toast.success('Device deleted successfully')
      queryClient.invalidateQueries({ queryKey: ['devices'] })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete device')
    },
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      devicesApi.updateDeviceStatus(id, status),
    onSuccess: () => {
      toast.success('Device status updated successfully')
      queryClient.invalidateQueries({ queryKey: ['devices'] })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update device status')
    },
  })

  const handleDelete = (deviceId: string) => {
    if (window.confirm('Are you sure you want to delete this device?')) {
      deleteDeviceMutation.mutate(deviceId)
    }
  }

  const handleStatusChange = (deviceId: string, newStatus: string) => {
    updateStatusMutation.mutate({ id: deviceId, status: newStatus })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'text-green-600 bg-green-100'
      case 'offline':
        return 'text-red-600 bg-red-100'
      case 'maintenance':
        return 'text-yellow-600 bg-yellow-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
        return <Wifi className="h-4 w-4" />
      case 'offline':
        return <WifiOff className="h-4 w-4" />
      case 'maintenance':
        return <Settings className="h-4 w-4" />
      default:
        return <Power className="h-4 w-4" />
    }
  }

  const getBatteryColor = (level: number) => {
    if (level > 60) return 'text-green-600'
    if (level > 30) return 'text-yellow-600'
    return 'text-red-600'
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Failed to load devices</p>
      </div>
    )
  }

  const devices = devicesData?.data?.items || []
  const totalPages = devicesData?.data?.pages || 1

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Device Management</h1>
        {user?.role === 'admin' && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Device
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search devices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Status</option>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Device Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {devices.map((device: Device) => (
          <div key={device.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <Cpu className="h-8 w-8 text-blue-600 mr-3" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{device.name}</h3>
                    <p className="text-sm text-gray-500">{device.device_id}</p>
                  </div>
                </div>
                <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(device.status)}`}>
                  {getStatusIcon(device.status)}
                  <span className="ml-1 capitalize">{device.status}</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Type</span>
                  <span className="text-sm font-medium">{device.device_type}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Location</span>
                  <span className="text-sm font-medium">{device.location}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Battery</span>
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                      <div 
                        className={`h-2 rounded-full ${
                          device.battery_level > 60 ? 'bg-green-500' :
                          device.battery_level > 30 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${device.battery_level}%` }}
                      ></div>
                    </div>
                    <span className={`text-sm font-medium ${getBatteryColor(device.battery_level)}`}>
                      {device.battery_level}%
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Signal</span>
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${device.signal_strength}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-blue-600">
                      {device.signal_strength}%
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Last Seen</span>
                  <span className="text-sm font-medium">
                    {format(new Date(device.last_seen), 'MMM dd, HH:mm')}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                  {user?.role === 'admin' && (
                    <>
                      <button
                        onClick={() => setEditingDevice(device)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        title="Edit Device"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(device.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete Device"
                        disabled={deleteDeviceMutation.isLoading}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
                
                <select
                  value={device.status}
                  onChange={(e) => handleStatusChange(device.id, e.target.value)}
                  className="text-sm border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  disabled={updateStatusMutation.isLoading}
                >
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {devices.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <Cpu className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No devices found</h3>
          <p className="text-gray-500">
            {searchTerm || statusFilter !== 'all' 
              ? 'Try adjusting your search or filter criteria' 
              : 'Get started by adding your first device'
            }
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2 mt-6">
          <button
            onClick={() => setPage(prev => Math.max(1, prev - 1))}
            disabled={page === 1}
            className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
          
          <button
            onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
            disabled={page === totalPages}
            className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}

      {/* Create/Edit Device Modal */}
      {(showCreateModal || editingDevice) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingDevice ? 'Edit Device' : 'Add New Device'}
            </h2>
            
            <DeviceForm
              device={editingDevice}
              onSubmit={() => {
                setShowCreateModal(false)
                setEditingDevice(null)
                queryClient.invalidateQueries({ queryKey: ['devices'] })
              }}
              onCancel={() => {
                setShowCreateModal(false)
                setEditingDevice(null)
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

// Device Form Component
interface DeviceFormProps {
  device: Device | null
  onSubmit: () => void
  onCancel: () => void
}

const DeviceForm: React.FC<DeviceFormProps> = ({ device, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: device?.name || '',
    device_id: device?.device_id || '',
    device_type: device?.device_type || 'sensor',
    location: device?.location || '',
  })

  const createMutation = useMutation({
    mutationFn: devicesApi.createDevice,
    onSuccess: () => {
      toast.success('Device created successfully')
      onSubmit()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create device')
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: any) => devicesApi.updateDevice(device!.id, data),
    onSuccess: () => {
      toast.success('Device updated successfully')
      onSubmit()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update device')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (device) {
      updateMutation.mutate(formData)
    } else {
      createMutation.mutate(formData)
    }
  }

  const isLoading = createMutation.isLoading || updateMutation.isLoading

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Device Name
        </label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          disabled={isLoading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Device ID
        </label>
        <input
          type="text"
          required
          value={formData.device_id}
          onChange={(e) => setFormData(prev => ({ ...prev, device_id: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          disabled={isLoading || !!device}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Device Type
        </label>
        <select
          value={formData.device_type}
          onChange={(e) => setFormData(prev => ({ ...prev, device_type: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          disabled={isLoading}
        >
          <option value="sensor">Sensor</option>
          <option value="actuator">Actuator</option>
          <option value="gateway">Gateway</option>
          <option value="controller">Controller</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Location
        </label>
        <input
          type="text"
          required
          value={formData.location}
          onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          disabled={isLoading}
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Saving...' : (device ? 'Update' : 'Create')}
        </button>
      </div>
    </form>
  )
}

export default Devices
