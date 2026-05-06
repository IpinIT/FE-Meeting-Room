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
    refetchInterval: 10000, // polling every 10 Sec
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <p className="text-gray-500">Loading room data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Meeting Room Available</h1>

        <div className="space-y-4">
          {data?.length === 0 && (
            <p className="text-gray-500">There are no rooms available yet.</p>
          )}

          {data?.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex items-center gap-4"
            >
              {/* Image */}
              <img
                src={room.imageUrl}
                alt={room.name}
                className="w-32 h-24 object-cover rounded-md flex-shrink-0"
              />

              {/* Info */}
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-800">{room.name}</h2>
                <p className="text-sm text-gray-500 mt-1">{room.description}</p>
                <div className="flex gap-4 mt-2">
                  <span className="text-sm text-gray-600">
                    🕐 {room.availableStart} - {room.availableEnd}
                  </span>
                  <span className="text-sm text-gray-600">
                    👥 Capacity: {room.capacity} People
                  </span>
                </div>
              </div>

              {/* Button */}
              <button
                onClick={() => navigate(`/rooms/${room.id}`)}
                className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 flex-shrink-0"
              >
                View Room
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}