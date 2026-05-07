import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import api from '../lib/axios'

const schema = z.object({
  date: z.string().min(1, 'Date is required'),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
})

const generateTimeSlots = () => {
  const slots = []
  for (let hour = 8; hour <= 18; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      if (hour === 18 && minute > 0) break
      const h = String(hour).padStart(2, '0')
      const m = String(minute).padStart(2, '0')
      slots.push(`${h}:${m}`)
    }
  }
  return slots
}

const TIME_SLOTS = generateTimeSlots()

export default function RoomDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  // Hitung today string sekali saja, tidak perlu re-compute tiap render
  const todayString = useMemo(() => {
    return new Date().toISOString().split('T')[0]
  }, [])

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['room', id],
    queryFn: async () => {
      const res = await api.get(`/rooms/${id}`)
      return res.data
    },
    refetchInterval: 15000,
    staleTime: 5000,
  })

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { date: '', startTime: '', endTime: '' },
  })

  // Watch startTime dari RHF — single source of truth
  const watchedStart = watch('startTime')

  // End time slots hanya tampilkan waktu setelah start time
  const endTimeSlots = useMemo(() => {
    if (!watchedStart) return []
    return TIME_SLOTS.filter(t => t > watchedStart)
  }, [watchedStart])

  const onSubmit = async (formData) => {
    try {
      setLoading(true)
      await api.post('/bookings', {
        roomId: id,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
      })
      toast.success('Room booked successfully!')
      reset()
      refetch()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed.')
    } finally {
      setLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="bg-white rounded-lg border border-gray-200 p-6 flex gap-6">
              <div className="w-64 h-48 bg-gray-200 rounded-md" />
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const { room, bookings } = data || {}

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-8">

        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors mb-6"
        >
          ← Back to Rooms
        </button>

        {/* Room Info */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">{room?.name}</h1>
          <div className="flex gap-6 flex-wrap">
            <img
              src={room?.imageUrl}
              alt={room?.name}
              loading="lazy"
              className="w-64 h-48 object-cover rounded-md flex-shrink-0"
            />
            <div className="flex-1 min-w-48 space-y-2">
              <p className="text-gray-600 text-sm">{room?.description}</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2">
                <p className="text-sm">
                  <span className="font-medium">Capacity:</span> {room?.capacity} people
                </p>
                <p className="text-sm">
                  <span className="font-medium">Size:</span> {room?.sizeSqft} sqft
                </p>
                <p className="text-sm col-span-2">
                  <span className="font-medium">Available:</span> {room?.availableStart} - {room?.availableEnd}
                </p>
              </div>
              <div className="mt-2">
                <p className="text-sm font-medium mb-1">Facilities:</p>
                <div className="flex flex-wrap gap-1">
                  {room?.facilities?.map((f, i) => (
                    <span key={i} className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Schedule */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Booking Schedule</h2>
          {bookings?.length === 0 ? (
            <p className="text-gray-500 text-sm">No bookings yet for this room.</p>
          ) : (
            <div className="space-y-2">
              {bookings?.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between border border-gray-100 rounded-md p-3 bg-gray-50"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-800">{booking.user.name}</p>
                    <p className="text-xs text-gray-500">{booking.user.division}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-blue-600">
                      {new Date(booking.checkIn).toLocaleDateString('en-GB', { dateStyle: 'medium' })}
                    </p>
                    <p className="text-xs text-gray-600">
                      {new Date(booking.checkIn).toLocaleTimeString('en-GB', { timeStyle: 'short' })}
                      {' — '}
                      {new Date(booking.checkOut).toLocaleTimeString('en-GB', { timeStyle: 'short' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Booking Form */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-1">Book This Room</h2>
          <p className="text-xs text-gray-400 mb-4">Available: 08:00 - 18:00</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

            {/* Date — pakai Controller agar RHF jadi single source of truth */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Meeting Date
              </label>
              <Controller
                name="date"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    type="date"
                    min={todayString}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                )}
              />
              {errors.date && (
                <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>
              )}
            </div>

            {/* Time Pickers */}
            <div className="grid grid-cols-2 gap-4">

              {/* Start Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Time
                </label>
                <Controller
                  name="startTime"
                  control={control}
                  render={({ field }) => (
                    <select
                      {...field}
                      onChange={(e) => {
                        field.onChange(e.target.value)
                        // Reset end time jika start berubah
                        reset((prev) => ({
                          ...prev,
                          startTime: e.target.value,
                          endTime: '',
                        }))
                      }}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="">Select start time</option>
                      {TIME_SLOTS.slice(0, -1).map(slot => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  )}
                />
                {errors.startTime && (
                  <p className="text-red-500 text-xs mt-1">{errors.startTime.message}</p>
                )}
              </div>

              {/* End Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Time
                </label>
                <Controller
                  name="endTime"
                  control={control}
                  render={({ field }) => (
                    <select
                      {...field}
                      disabled={!watchedStart}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-50 disabled:text-gray-400"
                    >
                      <option value="">
                        {!watchedStart ? 'Select start time first' : 'Select end time'}
                      </option>
                      {endTimeSlots.map(slot => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  )}
                />
                {errors.endTime && (
                  <p className="text-red-500 text-xs mt-1">{errors.endTime.message}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-900 text-white py-2.5 rounded-md text-sm font-medium hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Processing...' : 'Book Room'}
            </button>

          </form>
        </div>

      </div>
    </div>
  )
}