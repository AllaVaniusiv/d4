import React, { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { format, subHours } from 'date-fns'
import { devicesApi, telemetryApi, alertsApi } from '../services/api'
import { Cpu, Thermometer, Droplets, Battery, AlertTriangle, TrendingUp } from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'

interface TelemetryPoint {
  timestamp: string
  temperature: number
  humidity: number
  voltage: number
  device_id: string
}

interface DeviceStats {
  total: number
  online: number
  offline: number
  maintenance: number
}

interface AlertStats {
  total: number
  critical: number
  high: number
  medium: number
  low: number
}

const Dashboard: React.FC = () => {
  const [selectedDevice, setSelectedDevice] = useState<string>('all')
  const [dateRange, setDateRange] = useState({
    start: subHours(new Date(), 24),
    end: new Date()
  })
  const [autoRefresh, setAutoRefresh] = useState(true)

  // Fetch devices for selector
  const { data: devices, isLoading: devicesLoading } = useQuery({
    queryKey: ['devices'],
    queryFn: () => devicesApi.getDevices({ size: 100 }),
    refetchInterval: autoRefresh ? 30000 : false,
  })

  // Fetch device stats
  const { data: deviceStats, isLoading: statsLoading } = useQuery({
    queryKey: ['device-stats'],
    queryFn: () => devicesApi.getDeviceStats(),
    refetchInterval: autoRefresh ? 30000 : false,
  })

  // Fetch alert stats
  const { data: alertStats } = useQuery({
    queryKey: ['alert-stats'],
    queryFn: () => alertsApi.getAlertStats(),
    refetchInterval: autoRefresh ? 30000 : false,
  })

  // Fetch telemetry data
  const { data: telemetryData, isLoading: telemetryLoading } = useQuery({
    queryKey: ['telemetry', selectedDevice, dateRange],
    queryFn: () => {
      const query: any = {
        start_time: dateRange.start.toISOString(),
        end_time: dateRange.end.toISOString(),
        limit: 100,
      }
      
      if (selectedDevice !== 'all') {
        query.device_ids = [selectedDevice]
      }
      
      return telemetryApi.getTelemetry(query)
    },
    refetchInterval: autoRefresh ? 5000 : false, // Refresh every 5 seconds
  })

  // Prepare chart data
  const chartData = telemetryData?.data.map((point: TelemetryPoint) => ({
    time: format(new Date(point.timestamp), 'HH:mm'),
    temperature: point.temperature,
    humidity: point.humidity,
    voltage: point.voltage,
  })) || []

  const stats = deviceStats?.data as DeviceStats || { total: 0, online: 0, offline: 0, maintenance: 0 }
  const alerts = alertStats?.data as AlertStats || { total: 0, critical: 0, high: 0, medium: 0, low: 0 }

  if (devicesLoading || statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex items-center space-x-4">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-600">Auto Refresh</span>
          </label>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Cpu className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Devices</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-xs text-green-600">{stats.online} online</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Thermometer className="h-8 w-8 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Temperature</p>
              <p className="text-2xl font-bold text-gray-900">
                {chartData.length > 0 
                  ? (chartData.reduce((sum, d) => sum + d.temperature, 0) / chartData.length).toFixed(1)
                  : '--'
                }°C
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Droplets className="h-8 w-8 text-cyan-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Humidity</p>
              <p className="text-2xl font-bold text-gray-900">
                {chartData.length > 0 
                  ? (chartData.reduce((sum, d) => sum + d.humidity, 0) / chartData.length).toFixed(1)
                  : '--'
                }%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Alerts</p>
              <p className="text-2xl font-bold text-gray-900">{alerts.total}</p>
              <p className="text-xs text-red-600">{alerts.critical} critical</p>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-4">
            <div>
              <label htmlFor="device-select" className="block text-sm font-medium text-gray-700 mb-1">
                Device
              </label>
              <select
                id="device-select"
                value={selectedDevice}
                onChange={(e) => setSelectedDevice(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value="all">All Devices</option>
                {devices?.data.items?.map((device: any) => (
                  <option key={device.id} value={device.device_id}>
                    {device.name} ({device.device_id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="start-time" className="block text-sm font-medium text-gray-700 mb-1">
                Start Time
              </label>
              <input
                id="start-time"
                type="datetime-local"
                value={format(dateRange.start, "yyyy-MM-dd'T'HH:mm")}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: new Date(e.target.value) }))}
                className="block px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>

            <div>
              <label htmlFor="end-time" className="block text-sm font-medium text-gray-700 mb-1">
                End Time
              </label>
              <input
                id="end-time"
                type="datetime-local"
                value={format(dateRange.end, "yyyy-MM-dd'T'HH:mm")}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: new Date(e.target.value) }))}
                className="block px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                setDateRange({
                  start: subHours(new Date(), 1),
                  end: new Date()
                })
              }}
              className="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              Last Hour
            </button>
            <button
              onClick={() => {
                setDateRange({
                  start: subHours(new Date(), 24),
                  end: new Date()
                })
              }}
              className="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              Last 24h
            </button>
            <button
              onClick={() => {
                setDateRange({
                  start: subHours(new Date(), 168),
                  end: new Date()
                })
              }}
              className="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              Last Week
            </button>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Temperature Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center mb-4">
            <Thermometer className="h-5 w-5 text-orange-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">Temperature</h3>
          </div>
          {telemetryLoading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="temperature" 
                  stroke="#f97316" 
                  strokeWidth={2}
                  dot={false}
                  name="Temperature (°C)"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Humidity Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center mb-4">
            <Droplets className="h-5 w-5 text-cyan-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">Humidity</h3>
          </div>
          {telemetryLoading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="humidity" 
                  stroke="#06b6d4" 
                  strokeWidth={2}
                  dot={false}
                  name="Humidity (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Voltage Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center mb-4">
            <Battery className="h-5 w-5 text-green-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">Voltage</h3>
          </div>
          {telemetryLoading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="voltage" 
                  stroke="#16a34a" 
                  strokeWidth={2}
                  dot={false}
                  name="Voltage (V)"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Device Status */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center mb-4">
            <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">Device Status</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Online</span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full" 
                    style={{ width: `${stats.total > 0 ? (stats.online / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium">{stats.online}</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Offline</span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full" 
                    style={{ width: `${stats.total > 0 ? (stats.offline / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium">{stats.offline}</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Maintenance</span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-2">
                  <div 
                    className="bg-yellow-500 h-2 rounded-full" 
                    style={{ width: `${stats.total > 0 ? (stats.maintenance / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium">{stats.maintenance}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
