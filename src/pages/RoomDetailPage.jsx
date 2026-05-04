import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import api from '../lib/axios'

const schema = z.object({
  date: z.string().min(1, 'Tanggal wajib diisi'),
  startTime: z.string().min(1, 'Jam mulai wajib diisi'),
  endTime: z.string().min(1, 'Jam selesai wajib diisi'),
})

export default function RoomDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['room', id],
    queryFn: async () => {
      const res = await api.get(`/rooms/${id}`)
      return res.data
    },
    refetchInterval: 10000,
  })

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (formData) => {
    try {
      setLoading(true)
      await api.post('/bookings', {
        roomId: id,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
      })
      toast.success('Ruangan berhasil dibooking!')
      refetch()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking gagal.')
    } finally {
      setLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <p className="text-gray-500">Memuat data ruangan...</p>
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
  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors mb-4"
>
  ← Kembali ke Rooms
</button>

        {/* Room Info */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">{room?.name}</h1>

          <div className="flex gap-6">
            <img
              src={room?.imageUrl}
              alt={room?.name}
              className="w-64 h-48 object-cover rounded-md flex-shrink-0"
            />
            <div className="space-y-2">
              <p className="text-gray-600 text-sm">{room?.description}</p>
              <p className="text-sm">
                <span className="font-medium">Kapasitas:</span> {room?.capacity} orang
              </p>
              <p className="text-sm">
                <span className="font-medium">Luas:</span> {room?.sizeSqft} sqft
              </p>
              <p className="text-sm">
                <span className="font-medium">Jam Tersedia:</span> {room?.availableStart} - {room?.availableEnd}
              </p>
              <div>
                <span className="font-medium text-sm">Fasilitas:</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {room?.facilities?.map((f, i) => (
                    <span
                      key={i}
                      className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Booking List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Jadwal Booking</h2>
          {bookings?.length === 0 ? (
            <p className="text-gray-500 text-sm">Belum ada booking untuk ruangan ini.</p>
          ) : (
            <div className="space-y-3">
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
                    <p className="text-xs text-blue-600 font-medium">
                      {new Date(booking.checkIn).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
                    </p>
                    <p className="text-xs text-gray-600">
                      {new Date(booking.checkIn).toLocaleTimeString('id-ID', { timeStyle: 'short' })} - {new Date(booking.checkOut).toLocaleTimeString('id-ID', { timeStyle: 'short' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Booking Form */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Book Ruangan Ini</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

            {/* Tanggal */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tanggal Meeting
              </label>
              <input
                {...register('date')}
                type="date"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.date && (
                <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Jam Mulai */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Jam Mulai
                </label>
                <input
                  {...register('startTime')}
                  type="time"
                  min="08:00"
                  max="18:00"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.startTime && (
                  <p className="text-red-500 text-xs mt-1">{errors.startTime.message}</p>
                )}
              </div>

              {/* Jam Selesai */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Jam Selesai
                </label>
                <input
                  {...register('endTime')}
                  type="time"
                  min="08:00"
                  max="18:00"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.endTime && (
                  <p className="text-red-500 text-xs mt-1">{errors.endTime.message}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-900 text-white py-2 rounded-md text-sm font-medium hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Memproses...' : 'Book Ruangan'}
            </button>

          </form>
        </div>

      </div>
    </div>
  )
}