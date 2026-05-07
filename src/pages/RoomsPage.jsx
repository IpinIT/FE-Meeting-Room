import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../lib/axios'

export default function RoomsPage() {
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['rooms'],
    queryFn: async () => {
      const res = await api.get('/rooms')
      return res.data.rooms
    },
    refetchInterval: 30000,
    staleTime: 10000,
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">

        <h1 className="text-2xl font-bold text-gray-800 mb-6">Available Rooms</h1>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg border border-gray-200 p-4 flex gap-4 animate-pulse">
                <div className="w-32 h-24 bg-gray-200 rounded-md flex-shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-3 bg-gray-200 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : data?.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center text-gray-500">
            No rooms available.
          </div>
        ) : (
          <div className="space-y-4">
            {data?.map((room) => (
              <div
                key={room.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex items-center gap-4"
              >
                <img
                  src={room.imageUrl}
                  alt={room.name}
                  loading="lazy"
                  className="w-32 h-24 object-cover rounded-md flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h2 className="text-base font-semibold text-gray-800">{room.name}</h2>
                  <p className="text-sm text-gray-500 mt-0.5 truncate">{room.description}</p>
                  <div className="flex flex-wrap gap-3 mt-2">
                    <span className="text-xs text-gray-500">🕐 {room.availableStart} - {room.availableEnd}</span>
                    <span className="text-xs text-gray-500">👥 {room.capacity} people</span>
                    <span className="text-xs text-gray-500">📐 {room.sizeSqft} sqft</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {room.facilities?.map((f, i) => (
                      <span key={i} className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => navigate(`/rooms/${room.id}`)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors flex-shrink-0"
                >
                  View Room
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}