import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import api from "../lib/axios";
import { useAuth } from "../hooks/useAuth";

export default function BookingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [cancellingId, setCancellingId] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["bookings"],
    queryFn: async () => {
      const endpoint = user?.role === "admin" ? "/bookings/all" : "/bookings";
      const res = await api.get(endpoint);
      return res.data.bookings;
    },
    refetchInterval: 10000,
  });

  const handleCancel = async (id) => {
    if (!confirm("Yakin ingin membatalkan booking ini?")) return;
    try {
      setCancellingId(id);
      await api.put(`/bookings/${id}/cancel`);
      toast.success("Booking berhasil dibatalkan.");
      queryClient.invalidateQueries(["bookings"]);
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal membatalkan booking.");
    } finally {
      setCancellingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <p className="text-gray-500">Memuat data booking...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          {user?.role === "admin" ? "Semua Booking" : "Booking Saya"}
        </h1>

        {data?.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <p className="text-gray-500">Belum ada booking.</p>
          </div>
        )}

        <div className="space-y-4">
          {data?.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                {/* Room Image */}
                {booking.room?.imageUrl && (
                  <img
                    src={booking.room.imageUrl}
                    alt={booking.room.name}
                    className="w-20 h-16 object-cover rounded-md flex-shrink-0"
                  />
                )}

                <div>
                  <h2 className="text-base font-semibold text-gray-800">
                    {booking.room?.name}
                  </h2>

                  {/* Tampilkan nama user jika admin */}
                  {user?.role === "admin" && (
                    <p className="text-xs text-gray-500 mt-0.5">
                      Dipesan oleh: {booking.user?.name} (
                      {booking.user?.division})
                    </p>
                  )}

                  <p className="text-xs text-blue-600 font-medium mt-1">
                    Check-in:{" "}
                    {new Date(booking.checkIn).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                  <p className="text-xs text-gray-500">
                    Check-out:{" "}
                    {new Date(booking.checkOut).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>

                  {/* Status Badge */}
                  <span
                    className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${
                      booking.status === "active"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {booking.status === "active" ? "Aktif" : "Dibatalkan"}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => navigate(`/rooms/${booking.room?.id}`)}
                  className="bg-blue-600 text-white px-3 py-1.5 rounded-md text-xs font-medium hover:bg-blue-700"
                >
                  View Room
                </button>

                {booking.status === "active" && (
                  <button
                    onClick={() => handleCancel(booking.id)}
                    disabled={cancellingId === booking.id}
                    className="bg-red-500 text-white px-3 py-1.5 rounded-md text-xs font-medium hover:bg-red-600 disabled:opacity-50"
                  >
                    {cancellingId === booking.id
                      ? "Membatalkan..."
                      : "Batalkan"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
