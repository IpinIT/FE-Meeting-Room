import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import api from "../lib/axios";

const schema = z.object({
  name: z.string().min(1, "Room name is required"),
  description: z.string().min(1, "Description is required"),
  capacity: z.string().min(1, "Capacity must be filled"),
  sizeSqft: z.string().min(1, "Room area must be filled in"),
  facilities: z.string().min(1, "Required facilities"),
  imageUrl: z.string().url("Invalid image URL").min(1, "Image URL is required"),
});

const RoomFormFields = ({ form }) => (
  <div className="space-y-3">
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Room Name
      </label>
      <input
        {...form.register("name")}
        type="text"
        placeholder="Example: Meeting Room A"
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {form.formState.errors.name && (
        <p className="text-red-500 text-xs mt-1">
          {form.formState.errors.name.message}
        </p>
      )}
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Description
      </label>
      <textarea
        {...form.register("description")}
        rows={3}
        placeholder="Describe this room"
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {form.formState.errors.description && (
        <p className="text-red-500 text-xs mt-1">
          {form.formState.errors.description.message}
        </p>
      )}
    </div>

    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Capacity (people)
        </label>
        <input
          {...form.register("capacity")}
          type="number"
          min="1"
          placeholder="Example: 20"
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {form.formState.errors.capacity && (
          <p className="text-red-500 text-xs mt-1">
            {form.formState.errors.capacity.message}
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Room Area (sqft)
        </label>
        <input
          {...form.register("sizeSqft")}
          type="number"
          min="1"
          placeholder="Example: 400"
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {form.formState.errors.sizeSqft && (
          <p className="text-red-500 text-xs mt-1">
            {form.formState.errors.sizeSqft.message}
          </p>
        )}
      </div>
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Facility
      </label>
      <input
        {...form.register("facilities")}
        type="text"
        placeholder="Example: Projector, AC, Whiteboard"
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <p className="text-xs text-gray-400 mt-1">Separate with commas</p>
      {form.formState.errors.facilities && (
        <p className="text-red-500 text-xs mt-1">
          {form.formState.errors.facilities.message}
        </p>
      )}
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Image URL
      </label>
      <input
        {...form.register("imageUrl")}
        type="text"
        placeholder="https://example.com/image.jpg"
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {form.formState.errors.imageUrl && (
        <p className="text-red-500 text-xs mt-1">
          {form.formState.errors.imageUrl.message}
        </p>
      )}
    </div>
  </div>
);

export default function RoomManagementPage() {
  const queryClient = useQueryClient();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["rooms"],
    queryFn: async () => {
      const res = await api.get("/rooms");
      return res.data.rooms;
    },
  });

  const addForm = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      capacity: "",
      sizeSqft: "",
      facilities: "",
      imageUrl: "",
    },
  });

  const editForm = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      capacity: "",
      sizeSqft: "",
      facilities: "",
      imageUrl: "",
    },
  });

  const handleAdd = async (data) => {
    try {
      await api.post("/rooms", {
        ...data,
        capacity: parseInt(data.capacity),
        sizeSqft: parseInt(data.sizeSqft),
        facilities: data.facilities
          .split(",")
          .map((f) => f.trim())
          .filter(Boolean),
      });
      toast.success("Room successfully added!");
      queryClient.invalidateQueries(["rooms"]);
      setShowAddModal(false);
      addForm.reset();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add room.");
    }
  };

  const handleEdit = async (data) => {
    try {
      await api.put(`/rooms/${editingRoom.id}`, {
        ...data,
        capacity: parseInt(data.capacity),
        sizeSqft: parseInt(data.sizeSqft),
        facilities: data.facilities
          .split(",")
          .map((f) => f.trim())
          .filter(Boolean),
      });
      toast.success("Room successfully updated!");
      queryClient.invalidateQueries(["rooms"]);
      setEditingRoom(null);
      editForm.reset();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update room.");
    }
  };

  const handleDelete = async (id) => {
    if (
      !confirm(
        "Are you sure you want to delete this room? All related data will be deleted..",
      )
    )
      return;
    try {
      setDeletingId(id);
      await api.delete(`/rooms/${id}`);
      toast.success("Room successfully deleted.");
      queryClient.invalidateQueries(["rooms"]);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete room.");
    } finally {
      setDeletingId(null);
    }
  };

  const openEditModal = (room) => {
    setEditingRoom(room);
    editForm.reset({
      name: room.name,
      description: room.description,
      capacity: String(room.capacity),
      sizeSqft: String(room.sizeSqft),
      facilities: room.facilities.join(", "),
      imageUrl: room.imageUrl,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Room Management</h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            + Add Room
          </button>
        </div>

        {/* Room List */}
        {isLoading ? (
          <div className="text-center py-12 text-gray-500">
            Loading room data...
          </div>
        ) : data?.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center text-gray-500">
            There are no rooms yet. Click the add room button to get started..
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
                  className="w-28 h-20 object-cover rounded-md flex-shrink-0"
                />
                <div className="flex-1">
                  <h2 className="text-base font-semibold text-gray-800">
                    {room.name}
                  </h2>
                  <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">
                    {room.description}
                  </p>
                  <div className="flex gap-3 mt-1">
                    <span className="text-xs text-gray-500">
                      👥 {room.capacity} people
                    </span>
                    <span className="text-xs text-gray-500">
                      📐 {room.sizeSqft} sqft
                    </span>
                    <span className="text-xs text-gray-500">
                      🕐 {room.availableStart} - {room.availableEnd}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {room.facilities.map((f, i) => (
                      <span
                        key={i}
                        className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => openEditModal(room)}
                    className="px-3 py-1.5 rounded-md text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(room.id)}
                    disabled={deletingId === room.id}
                    className="px-3 py-1.5 rounded-md text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors disabled:opacity-50"
                  >
                    {deletingId === room.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Add Room */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Add Room
            </h2>
            <form onSubmit={addForm.handleSubmit(handleAdd)}>
              <RoomFormFields form={addForm} />
              <div className="flex gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    addForm.reset();
                  }}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-md text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addForm.formState.isSubmitting}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {addForm.formState.isSubmitting ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Room */}
      {editingRoom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Edit Room
            </h2>
            <form onSubmit={editForm.handleSubmit(handleEdit)}>
              <RoomFormFields form={editForm} />
              <div className="flex gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setEditingRoom(null);
                    editForm.reset();
                  }}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-md text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editForm.formState.isSubmitting}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {editForm.formState.isSubmitting ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
