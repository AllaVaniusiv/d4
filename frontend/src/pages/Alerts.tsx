import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { alertsApi, devicesApi } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import { 
  AlertTriangle, 
  Plus, 
  Edit, 
  Trash2, 
  ToggleLeft,
  ToggleRight,
  Search,
  Filter,
  Bell,
  BellOff,
  CheckCircle
} from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'

interface AlertRule {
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

interface AlertEvent {
  id: string
  alert_rule_id: string
  device_id: string
  message: string
  severity: string
  triggered_at: string
  acknowledged_at?: string
  acknowledged_by?: string
}

const Alerts: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'rules' | 'events'>('rules')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [severityFilter, setSeverityFilter] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingRule, setEditingRule] = useState<AlertRule | null>(null)
  const { user } = useAuth()
  const queryClient = useQueryClient()

  // Fetch alert rules
  const { data: rulesData, isLoading: rulesLoading } = useQuery({
    queryKey: ['alert-rules', page, statusFilter, searchTerm],
    queryFn: () => alertsApi.getAlertRules({
      page,
      size: 10,
      is_active: statusFilter === 'all' ? undefined : statusFilter === 'active',
      search: searchTerm || undefined,
    }),
    enabled: activeTab === 'rules',
  })

  // Fetch alert events
  const { data: eventsData, isLoading: eventsLoading } = useQuery({
    queryKey: ['alert-events', page, severityFilter, searchTerm],
    queryFn: () => alertsApi.getAlertEvents({
      page,
      size: 10,
      severity: severityFilter === 'all' ? undefined : severityFilter,
      search: searchTerm || undefined,
    }),
    enabled: activeTab === 'events',
  })

  // Fetch devices for dropdown
  const { data: devicesData } = useQuery({
    queryKey: ['devices-list'],
    queryFn: () => devicesApi.getDevices({ size: 100 }),
  })

  const deleteRuleMutation = useMutation({
    mutationFn: alertsApi.deleteAlertRule,
    onSuccess: () => {
      toast.success('Alert rule deleted successfully')
      queryClient.invalidateQueries({ queryKey: ['alert-rules'] })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete alert rule')
    },
  })

  const toggleRuleMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) =>
      alertsApi.toggleAlertRule(id, is_active),
    onSuccess: () => {
      toast.success(`Alert rule ${is_active ? 'activated' : 'deactivated'} successfully`)
      queryClient.invalidateQueries({ queryKey: ['alert-rules'] })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to toggle alert rule')
    },
  })

  const acknowledgeAlertMutation = useMutation({
    mutationFn: alertsApi.acknowledgeAlert,
    onSuccess: () => {
      toast.success('Alert acknowledged successfully')
      queryClient.invalidateQueries({ queryKey: ['alert-events'] })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to acknowledge alert')
    },
  })

  const handleDelete = (ruleId: string) => {
    if (window.confirm('Are you sure you want to delete this alert rule?')) {
      deleteRuleMutation.mutate(ruleId)
    }
  }

  const handleToggle = (ruleId: string, isActive: boolean) => {
    toggleRuleMutation.mutate({ id: ruleId, is_active: !isActive })
  }

  const handleAcknowledge = (eventId: string) => {
    acknowledgeAlertMutation.mutate(eventId)
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'text-red-600 bg-red-100'
      case 'high':
        return 'text-orange-600 bg-orange-100'
      case 'medium':
        return 'text-yellow-600 bg-yellow-100'
      case 'low':
        return 'text-blue-600 bg-blue-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getOperatorSymbol = (operator: string) => {
    switch (operator) {
      case 'gt': return '>'
      case 'gte': return '>='
      case 'lt': return '<'
      case 'lte': return '<='
      case 'eq': return '='
      case 'ne': return '!='
      default: return operator
    }
  }

  const isLoading = activeTab === 'rules' ? rulesLoading : eventsLoading
  const data = activeTab === 'rules' ? rulesData?.data : eventsData?.data
  const items = data?.items || []
  const totalPages = data?.pages || 1

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Alert Management</h1>
        {user?.role === 'admin' && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Alert Rule
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('rules')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              activeTab === 'rules'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Alert Rules
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              activeTab === 'events'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Alert Events
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={activeTab === 'rules' ? statusFilter : severityFilter}
                onChange={(e) => activeTab === 'rules' ? setStatusFilter(e.target.value) : setSeverityFilter(e.target.value)}
                className="border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                {activeTab === 'rules' ? (
                  <>
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </>
                ) : (
                  <>
                    <option value="all">All Severities</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </>
                )}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {/* Alert Rules */}
      {activeTab === 'rules' && !isLoading && (
        <div className="space-y-4">
          {items.map((rule: AlertRule) => (
            <div key={rule.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{rule.name}</h3>
                    <div className={`ml-3 px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(rule.severity)}`}>
                      {rule.severity.toUpperCase()}
                    </div>
                    <div className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                      rule.is_active ? 'text-green-600 bg-green-100' : 'text-gray-600 bg-gray-100'
                    }`}>
                      {rule.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </div>
                  </div>
                  
                  <p className="text-gray-600 mb-3">{rule.description}</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Device:</span>
                      <span className="ml-2 font-medium">{rule.device_id}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Field:</span>
                      <span className="ml-2 font-medium">{rule.field}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Condition:</span>
                      <span className="ml-2 font-medium">
                        {rule.field} {getOperatorSymbol(rule.operator)} {rule.threshold}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Cooldown:</span>
                      <span className="ml-2 font-medium">{rule.cooldown_minutes} minutes</span>
                    </div>
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex items-center space-x-2 ml-4">
                  {user?.role === 'admin' && (
                    <>
                      <button
                        onClick={() => setEditingRule(rule)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        title="Edit Rule"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(rule.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete Rule"
                        disabled={deleteRuleMutation.isLoading}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => handleToggle(rule.id, rule.is_active)}
                    className="p-2 text-gray-600 hover:bg-gray-50 rounded-md transition-colors"
                    title={rule.is_active ? 'Deactivate' : 'Activate'}
                    disabled={toggleRuleMutation.isLoading}
                  >
                    {rule.is_active ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Alert Events */}
      {activeTab === 'events' && !isLoading && (
        <div className="space-y-4">
          {items.map((event: AlertEvent) => (
            <div key={event.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(event.severity)}`}>
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      {event.severity.toUpperCase()}
                    </div>
                    {event.acknowledged_at ? (
                      <div className="ml-3 flex items-center text-green-600">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        <span className="text-xs">ACKNOWLEDGED</span>
                      </div>
                    ) : (
                      <div className="ml-3 flex items-center text-orange-600">
                        <Bell className="h-4 w-4 mr-1" />
                        <span className="text-xs">PENDING</span>
                      </div>
                    )}
                  </div>
                  
                  <p className="text-gray-900 font-medium mb-2">{event.message}</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Device:</span>
                      <span className="ml-2 font-medium">{event.device_id}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Triggered:</span>
                      <span className="ml-2 font-medium">
                        {format(new Date(event.triggered_at), 'MMM dd, HH:mm')}
                      </span>
                    </div>
                    {event.acknowledged_at && (
                      <>
                        <div>
                          <span className="text-gray-500">Acknowledged:</span>
                          <span className="ml-2 font-medium">
                            {format(new Date(event.acknowledged_at), 'MMM dd, HH:mm')}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">By:</span>
                          <span className="ml-2 font-medium">{event.acknowledged_by}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                
                {/* Actions */}
                {!event.acknowledged_at && user?.role !== 'viewer' && (
                  <button
                    onClick={() => handleAcknowledge(event.id)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                    title="Acknowledge Alert"
                    disabled={acknowledgeAlertMutation.isLoading}
                  >
                    <CheckCircle className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {items.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No {activeTab === 'rules' ? 'alert rules' : 'alert events'} found
          </h3>
          <p className="text-gray-500">
            {searchTerm || (statusFilter !== 'all' && activeTab === 'rules') || (severityFilter !== 'all' && activeTab === 'events')
              ? 'Try adjusting your search or filter criteria'
              : activeTab === 'rules'
              ? 'Create your first alert rule to start monitoring'
              : 'No alert events have been triggered yet'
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

      {/* Create/Edit Alert Rule Modal */}
      {(showCreateModal || editingRule) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingRule ? 'Edit Alert Rule' : 'Create Alert Rule'}
            </h2>
            
            <AlertRuleForm
              rule={editingRule}
              devices={devicesData?.data?.items || []}
              onSubmit={() => {
                setShowCreateModal(false)
                setEditingRule(null)
                queryClient.invalidateQueries({ queryKey: ['alert-rules'] })
              }}
              onCancel={() => {
                setShowCreateModal(false)
                setEditingRule(null)
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

// Alert Rule Form Component
interface AlertRuleFormProps {
  rule: AlertRule | null
  devices: any[]
  onSubmit: () => void
  onCancel: () => void
}

const AlertRuleForm: React.FC<AlertRuleFormProps> = ({ rule, devices, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: rule?.name || '',
    description: rule?.description || '',
    device_id: rule?.device_id || '',
    field: rule?.field || 'temperature',
    operator: rule?.operator || 'gt',
    threshold: rule?.threshold || 0,
    severity: rule?.severity || 'medium',
    cooldown_minutes: rule?.cooldown_minutes || 5,
  })

  const createMutation = useMutation({
    mutationFn: alertsApi.createAlertRule,
    onSuccess: () => {
      toast.success('Alert rule created successfully')
      onSubmit()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create alert rule')
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: any) => alertsApi.updateAlertRule(rule!.id, data),
    onSuccess: () => {
      toast.success('Alert rule updated successfully')
      onSubmit()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update alert rule')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (rule) {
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
          Rule Name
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
          Description
        </label>
        <textarea
          required
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          disabled={isLoading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Device
        </label>
        <select
          value={formData.device_id}
          onChange={(e) => setFormData(prev => ({ ...prev, device_id: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          disabled={isLoading}
        >
          <option value="">Select a device</option>
          {devices.map((device: any) => (
            <option key={device.id} value={device.device_id}>
              {device.name} ({device.device_id})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Field
          </label>
          <select
            value={formData.field}
            onChange={(e) => setFormData(prev => ({ ...prev, field: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            disabled={isLoading}
          >
            <option value="temperature">Temperature</option>
            <option value="humidity">Humidity</option>
            <option value="voltage">Voltage</option>
            <option value="battery_level">Battery Level</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Operator
          </label>
          <select
            value={formData.operator}
            onChange={(e) => setFormData(prev => ({ ...prev, operator: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            disabled={isLoading}
          >
            <option value="gt">Greater than (&gt;)</option>
            <option value="gte">Greater than or equal (&gt;=)</option>
            <option value="lt">Less than (&lt;)</option>
            <option value="lte">Less than or equal (&lt;=)</option>
            <option value="eq">Equal (=)</option>
            <option value="ne">Not equal (!=)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Threshold
          </label>
          <input
            type="number"
            required
            step="0.1"
            value={formData.threshold}
            onChange={(e) => setFormData(prev => ({ ...prev, threshold: parseFloat(e.target.value) }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cooldown (minutes)
          </label>
          <input
            type="number"
            required
            min="1"
            value={formData.cooldown_minutes}
            onChange={(e) => setFormData(prev => ({ ...prev, cooldown_minutes: parseInt(e.target.value) }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            disabled={isLoading}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Severity
        </label>
        <select
          value={formData.severity}
          onChange={(e) => setFormData(prev => ({ ...prev, severity: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          disabled={isLoading}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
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
          {isLoading ? 'Saving...' : (rule ? 'Update' : 'Create')}
        </button>
      </div>
    </form>
  )
}

export default Alerts
