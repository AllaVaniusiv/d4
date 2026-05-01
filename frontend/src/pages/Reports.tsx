import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format, subDays } from 'date-fns'
import { reportsApi } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import { 
  FileText, 
  Plus, 
  Download, 
  Trash2, 
  Search,
  Filter,
  Calendar,
  BarChart3,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle
} from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'

interface Report {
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

const Reports: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data: reportsData, isLoading, error } = useQuery({
    queryKey: ['reports', page, statusFilter, typeFilter, searchTerm],
    queryFn: () => reportsApi.getReports({
      page,
      size: 10,
      status: statusFilter === 'all' ? undefined : statusFilter,
      report_type: typeFilter === 'all' ? undefined : typeFilter,
      search: searchTerm || undefined,
    }),
  })

  const deleteReportMutation = useMutation({
    mutationFn: reportsApi.deleteReport,
    onSuccess: () => {
      toast.success('Report deleted successfully')
      queryClient.invalidateQueries({ queryKey: ['reports'] })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete report')
    },
  })

  const downloadReportMutation = useMutation({
    mutationFn: reportsApi.downloadReport,
    onSuccess: (response: any) => {
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.download = `report_${Date.now()}.${response.config.format || 'json'}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast.success('Report downloaded successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to download report')
    },
  })

  const handleDelete = (reportId: string) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      deleteReportMutation.mutate(reportId)
    }
  }

  const handleDownload = (reportId: string, format: string) => {
    downloadReportMutation.mutate({ id: reportId, format })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-100'
      case 'processing':
        return 'text-blue-600 bg-blue-100'
      case 'failed':
        return 'text-red-600 bg-red-100'
      case 'pending':
        return 'text-yellow-600 bg-yellow-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4" />
      case 'processing':
        return <Clock className="h-4 w-4" />
      case 'failed':
        return <XCircle className="h-4 w-4" />
      case 'pending':
        return <AlertCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getReportTypeIcon = (type: string) => {
    switch (type) {
      case 'device_summary':
        return <BarChart3 className="h-4 w-4" />
      case 'telemetry_analysis':
        return <FileText className="h-4 w-4" />
      case 'alert_history':
        return <AlertCircle className="h-4 w-4" />
      case 'performance_metrics':
        return <BarChart3 className="h-4 w-4" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  const reports = reportsData?.data?.items || []
  const totalPages = reportsData?.data?.pages || 1

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        {user?.role === 'admin' && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4 mr-2" />
            Generate Report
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
                placeholder="Search reports..."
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
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
              </select>
              
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Types</option>
                <option value="device_summary">Device Summary</option>
                <option value="telemetry_analysis">Telemetry Analysis</option>
                <option value="alert_history">Alert History</option>
                <option value="performance_metrics">Performance Metrics</option>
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

      {/* Reports List */}
      {!isLoading && !error && (
        <div className="space-y-4">
          {reports.map((report: Report) => (
            <div key={report.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <div className="flex items-center mr-3">
                      {getReportTypeIcon(report.report_type)}
                      <h3 className="ml-2 text-lg font-semibold text-gray-900">{report.name}</h3>
                    </div>
                    <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                      {getStatusIcon(report.status)}
                      <span className="ml-1 uppercase">{report.status}</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="block">Type:</span>
                      <span className="font-medium text-gray-900 capitalize">
                        {report.report_type.replace('_', ' ')}
                      </span>
                    </div>
                    <div>
                      <span className="block">Format:</span>
                      <span className="font-medium text-gray-900 uppercase">{report.format}</span>
                    </div>
                    <div>
                      <span className="block">Created:</span>
                      <span className="font-medium text-gray-900">
                        {format(new Date(report.created_at), 'MMM dd, HH:mm')}
                      </span>
                    </div>
                    {report.generated_at && (
                      <div>
                        <span className="block">Generated:</span>
                        <span className="font-medium text-gray-900">
                          {format(new Date(report.generated_at), 'MMM dd, HH:mm')}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {report.parameters && Object.keys(report.parameters).length > 0 && (
                    <div className="mt-3">
                      <span className="text-sm text-gray-600">Parameters:</span>
                      <div className="mt-1 text-xs bg-gray-50 p-2 rounded font-mono">
                        {JSON.stringify(report.parameters, null, 2)}
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Actions */}
                <div className="flex items-center space-x-2 ml-4">
                  {report.status === 'completed' && report.file_path && (
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleDownload(report.id, 'json')}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        title="Download as JSON"
                        disabled={downloadReportMutation.isLoading}
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDownload(report.id, 'csv')}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-md transition-colors"
                        title="Download as CSV"
                        disabled={downloadReportMutation.isLoading}
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                  
                  {user?.role === 'admin' && (
                    <button
                      onClick={() => handleDelete(report.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      title="Delete Report"
                      disabled={deleteReportMutation.isLoading}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {reports.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No reports found</h3>
          <p className="text-gray-500">
            {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
              ? 'Try adjusting your search or filter criteria'
              : 'Generate your first report to get started'
            }
          </p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="text-center py-12">
          <p className="text-red-600">Failed to load reports</p>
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

      {/* Create Report Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Generate Report</h2>
            
            <ReportForm
              onSubmit={() => {
                setShowCreateModal(false)
                queryClient.invalidateQueries({ queryKey: ['reports'] })
              }}
              onCancel={() => setShowCreateModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}

// Report Form Component
interface ReportFormProps {
  onSubmit: () => void
  onCancel: () => void
}

const ReportForm: React.FC<ReportFormProps> = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    report_type: 'device_summary',
    format: 'json',
    parameters: {
      start_date: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
      end_date: format(new Date(), 'yyyy-MM-dd'),
    },
  })

  const generateMutation = useMutation({
    mutationFn: reportsApi.generateReport,
    onSuccess: () => {
      toast.success('Report generation started successfully')
      onSubmit()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to generate report')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    generateMutation.mutate(formData)
  }

  const isLoading = generateMutation.isLoading

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Report Name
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

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Report Type
          </label>
          <select
            value={formData.report_type}
            onChange={(e) => setFormData(prev => ({ ...prev, report_type: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            disabled={isLoading}
          >
            <option value="device_summary">Device Summary</option>
            <option value="telemetry_analysis">Telemetry Analysis</option>
            <option value="alert_history">Alert History</option>
            <option value="performance_metrics">Performance Metrics</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Format
          </label>
          <select
            value={formData.format}
            onChange={(e) => setFormData(prev => ({ ...prev, format: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            disabled={isLoading}
          >
            <option value="json">JSON</option>
            <option value="csv">CSV</option>
            <option value="pdf">PDF</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Date Range
        </label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-600 mb-1">Start Date</label>
            <input
              type="date"
              required
              value={formData.parameters.start_date}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                parameters: { ...prev.parameters, start_date: e.target.value }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">End Date</label>
            <input
              type="date"
              required
              value={formData.parameters.end_date}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                parameters: { ...prev.parameters, end_date: e.target.value }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
            />
          </div>
        </div>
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
          {isLoading ? 'Generating...' : 'Generate Report'}
        </button>
      </div>
    </form>
  )
}

export default Reports
