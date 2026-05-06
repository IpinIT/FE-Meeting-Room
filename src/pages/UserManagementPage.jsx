import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import api from '../lib/axios'

const createSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email format'),
  phone: z.string().min(1, 'Phone number is required'),
  division: z.string().min(1, 'Division is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'user']),
})

const editSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email format'),
  phone: z.string().min(1, 'Phone number is required'),
  division: z.string().min(1, 'Division is required'),
  password: z.string().min(6, 'Password must be at least 6 characters').or(z.literal('')),
  role: z.enum(['admin', 'user']),
})

// FormFields moved OUTSIDE the component
const FormFields = ({ form, isEdit = false }) => (
  <div className="space-y-3">
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
      <input
        {...form.register('name')}
        type="text"
        placeholder="Full Name"
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {form.formState.errors.name && (
        <p className="text-red-500 text-xs mt-1">{form.formState.errors.name.message}</p>
      )}
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
      <input
        {...form.register('email')}
        type="email"
        placeholder="Email"
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {form.formState.errors.email && (
        <p className="text-red-500 text-xs mt-1">{form.formState.errors.email.message}</p>
      )}
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
      <input
        {...form.register('phone')}
        type="text"
        placeholder="Phone Number"
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {form.formState.errors.phone && (
        <p className="text-red-500 text-xs mt-1">{form.formState.errors.phone.message}</p>
      )}
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Division</label>
      <input
        {...form.register('division')}
        type="text"
        placeholder="Division"
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {form.formState.errors.division && (
        <p className="text-red-500 text-xs mt-1">{form.formState.errors.division.message}</p>
      )}
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Password{' '}
        {isEdit && (
          <span className="text-gray-400 font-normal">(Leave blank if not changed)</span>
        )}
      </label>
      <input
        {...form.register('password')}
        type="password"
        placeholder={isEdit ? 'Leave blank if not changed' : 'Password'}
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {form.formState.errors.password && (
        <p className="text-red-500 text-xs mt-1">{form.formState.errors.password.message}</p>
      )}
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
      <select
        {...form.register('role')}
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="user">User</option>
        <option value="admin">Admin</option>
      </select>
    </div>
  </div>
)

export default function UserManagementPage() {
  const queryClient = useQueryClient()
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await api.get('/users')
      return res.data.users
    },
  })

  const addForm = useForm({
    resolver: zodResolver(createSchema),
    defaultValues: { name: '', email: '', phone: '', division: '', password: '', role: 'user' },
  })

  const editForm = useForm({
    resolver: zodResolver(editSchema),
    defaultValues: { name: '', email: '', phone: '', division: '', password: '', role: 'user' },
  })

  const handleAdd = async (data) => {
    try {
      await api.post('/users', data)
      toast.success('User successfully added!')
      queryClient.invalidateQueries(['users'])
      setShowAddModal(false)
      addForm.reset()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add user.')
    }
  }

  const handleEdit = async (data) => {
    try {
      await api.put(`/users/${editingUser.id}`, data)
      toast.success('User successfully updated!')
      queryClient.invalidateQueries(['users'])
      setEditingUser(null)
      editForm.reset()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user.')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this user??')) return
    try {
      setDeletingId(id)
      await api.delete(`/users/${id}`)
      toast.success('User successfully deleted.')
      queryClient.invalidateQueries(['users'])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user.')
    } finally {
      setDeletingId(null)
    }
  }

  const openEditModal = (user) => {
    setEditingUser(user)
    editForm.reset({
      name: user.name,
      email: user.email,
      phone: user.phone,
      division: user.division,
      password: '',
      role: user.role,
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700"
          >
            + Add User
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-gray-500">Loading user data...</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Phone Number</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Division</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Role</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Options</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{user.name}</td>
                    <td className="px-4 py-3 text-gray-600">{user.email}</td>
                    <td className="px-4 py-3 text-gray-600">{user.phone}</td>
                    <td className="px-4 py-3 text-gray-600">{user.division}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        user.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {user.role === 'admin' ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditModal(user)}
                          className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          disabled={deletingId === user.id}
                          className="text-red-500 hover:text-red-700 text-xs font-medium disabled:opacity-50"
                        >
                          {deletingId === user.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal Add User */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-screen overflow-y-auto">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Add User</h2>
            <form onSubmit={addForm.handleSubmit(handleAdd)}>
              <FormFields form={addForm} />
              <div className="flex gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); addForm.reset() }}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-md text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addForm.formState.isSubmitting}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {addForm.formState.isSubmitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit User */}
      {editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-screen overflow-y-auto">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Edit User</h2>
            <form onSubmit={editForm.handleSubmit(handleEdit)}>
              <FormFields form={editForm} isEdit={true} />
              <div className="flex gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => { setEditingUser(null); editForm.reset() }}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-md text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editForm.formState.isSubmitting}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {editForm.formState.isSubmitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}