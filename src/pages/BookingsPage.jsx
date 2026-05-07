import { useState, useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import Pagination from '../components/Pagination'
import api from '../lib/axios'
import { useAuth } from '../hooks/useAuth'
import { useDebounce } from '../hooks/useDebounce'

export default function BookingsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isAdmin = user?.role === 'admin'

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [cancellingId, setCancellingId] = useState(null)
  const [isExporting, setIsExporting] = useState(false)

  // Debounce search — hanya hit API setelah user berhenti mengetik 500ms
  const debouncedSearch = useDebounce(search, 500)

  const { data, isLoading } = useQuery({
    queryKey: ['bookings', { page, search: debouncedSearch, status, startDate, endDate }],
    queryFn: async () => {
      const endpoint = isAdmin ? '/bookings/all' : '/bookings'
      const params = new URLSearchParams({ page: String(page) })
      if (debouncedSearch) params.set('search', debouncedSearch)
      if (status) params.set('status', status)
      if (startDate) params.set('startDate', startDate)
      if (endDate) params.set('endDate', endDate)
      const res = await api.get(`${endpoint}?${params}`)
      return res.data
    },
    keepPreviousData: true, // Tidak flicker saat ganti halaman
    refetchInterval: 30000, // Kurangi polling jadi 30 detik
  })

  const handleCancel = useCallback(async (id) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return
    try {
      setCancellingId(id)
      await api.put(`/bookings/${id}/cancel`)
      toast.success('Booking cancelled successfully.')
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel booking.')
    } finally {
      setCancellingId(null)
    }
  }, [queryClient])

  const handleExport = async () => {
    try {
      setIsExporting(true)
      const endpoint = '/bookings/export'
      const params = new URLSearchParams()
      if (debouncedSearch) params.set('search', debouncedSearch)
      if (status) params.set('status', status)
      if (startDate) params.set('startDate', startDate)
      if (endDate) params.set('endDate', endDate)

      const res = await api.get(`${endpoint}?${params}`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `booking-report-${new Date().toISOString().split('T')[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url) // Fix memory leak
      toast.success('Report exported successfully!')
    } catch {
      toast.error('Failed to export report.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleResetFilters = () => {
    setSearch('')
    setStatus('')
    setStartDate('')
    setEndDate('')
    setPage(1)
  }

  const hasActiveFilters = search || status || startDate || endDate
  const bookings = data?.bookings || []
  const pagination = data?.pagination

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            {isAdmin ? 'Booking History' : 'My Bookings'}
          </h1>
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="px-4 py-2 rounded-md text-sm font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
          >
            {isExporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
          <div className="flex gap-3 flex-wrap mb-3">
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder={isAdmin ? 'Search by room or user name...' : 'Search by room name...'}
              className="flex-1 min-w-48 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1) }}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="flex gap-3 flex-wrap items-end">
            <div className="flex items-center gap-2">
              <div>
                <label className="block text-xs text-gray-500 mb-1">From</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => { setStartDate(e.target.value); setPage(1) }}
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">To</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => { setEndDate(e.target.value); setPage(1) }}
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="px-3 py-2 rounded-md text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Booking List */}
        {isLoading ? (
          <div className="text-center py-12 text-gray-500">Loading bookings...</div>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center text-gray-500">
            No bookings found.
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  {booking.room?.imageUrl && (
                    <img
                      src={booking.room.imageUrl}
                      alt={booking.room.name}
                      className="w-20 h-16 object-cover rounded-md flex-shrink-0"
                      loading="lazy"
                    />
                  )}
                  <div>
                    <h2 className="text-base font-semibold text-gray-800">{booking.room?.name}</h2>
                    {isAdmin && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        Booked by: {booking.user?.name} · {booking.user?.division}
                      </p>
                    )}
                    <p className="text-xs text-blue-600 font-medium mt-1">
                      {new Date(booking.checkIn).toLocaleDateString('en-GB', { dateStyle: 'medium' })}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(booking.checkIn).toLocaleTimeString('en-GB', { timeStyle: 'short' })} — {new Date(booking.checkOut).toLocaleTimeString('en-GB', { timeStyle: 'short' })}
                    </p>
                    <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${
                      booking.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-600'
                    }`}>
                      {booking.status === 'active' ? 'Active' : 'Cancelled'}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => navigate(`/rooms/${booking.room?.id}`)}
                    className="px-3 py-1.5 rounded-md text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                  >
                    View Room
                  </button>
                  {booking.status === 'active' && (
                    <button
                      onClick={() => handleCancel(booking.id)}
                      disabled={cancellingId === booking.id}
                      className="px-3 py-1.5 rounded-md text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors disabled:opacity-50"
                    >
                      {cancellingId === booking.id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        <Pagination
          page={page}
          totalPages={pagination?.totalPages || 1}
          total={pagination?.total || 0}
          itemCount={bookings.length}
          onPageChange={setPage}
        />

      </div>
    </div>
  )
}