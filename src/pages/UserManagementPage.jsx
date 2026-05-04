import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import api from '../lib/axios'

const createSchema = z.object({
  name: z.string().min(1, 'Nama wajib diisi'),
  email: z.string().email('Format email tidak valid'),
  phone: z.string().min(1, 'Nomor telepon wajib diisi'),
  division: z.string().min(1, 'Divisi wajib diisi'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  role: z.enum(['admin', 'user']),
})

const editSchema = z.object({
  name: z.string().min(1, 'Nama wajib diisi'),
  email: z.string().email('Format email tidak valid'),
  phone: z.string().min(1, 'Nomor telepon wajib diisi'),
  division: z.string().min(1, 'Divisi wajib diisi'),
  password: z.string().min(6, 'Password minimal 6 karakter').or(z.literal('')),
  role: z.enum(['admin', 'user']),
})

// FormFields dipindah ke LUAR komponen
const FormFields = ({ form, isEdit = false }) => (
  <div className="space-y-3">
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Nama</label>
      <input
        {...form.register('name')}
        type="text"
        placeholder="Nama lengkap"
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
      <label className="block text-sm font-medium text-gray-700 mb-1">No. Telepon</label>
      <input
        {...form.register('phone')}
        type="text"
        placeholder="Nomor telepon"
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {form.formState.errors.phone && (
        <p className="text-red-500 text-xs mt-1">{form.formState.errors.phone.message}</p>
      )}
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Divisi</label>
      <input
        {...form.register('division')}
        type="text"
        placeholder="Divisi"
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
          <span className="text-gray-400 font-normal">(kosongkan jika tidak diubah)</span>
        )}
      </label>
      <input
        {...form.register('password')}
        type="password"
        placeholder={isEdit ? 'Kosongkan jika tidak diubah' : 'Password'}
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
      toast.success('User berhasil ditambahkan!')
      queryClient.invalidateQueries(['users'])
      setShowAddModal(false)
      addForm.reset()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menambahkan user.')
    }
  }

  const handleEdit = async (data) => {
    try {
      await api.put(`/users/${editingUser.id}`, data)
      toast.success('User berhasil diperbarui!')
      queryClient.invalidateQueries(['users'])
      setEditingUser(null)
      editForm.reset()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memperbarui user.')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus user ini?')) return
    try {
      setDeletingId(id)
      await api.delete(`/users/${id}`)
      toast.success('User berhasil dihapus.')
      queryClient.invalidateQueries(['users'])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus user.')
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
            + Tambah User
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-gray-500">Memuat data user...</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Nama</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">No. Telepon</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Divisi</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Role</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Aksi</th>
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
                          {deletingId === user.id ? 'Menghapus...' : 'Hapus'}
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

      {/* Modal Tambah User */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-screen overflow-y-auto">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Tambah User</h2>
            <form onSubmit={addForm.handleSubmit(handleAdd)}>
              <FormFields form={addForm} />
              <div className="flex gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); addForm.reset() }}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-md text-sm font-medium hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={addForm.formState.isSubmitting}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {addForm.formState.isSubmitting ? 'Menyimpan...' : 'Simpan'}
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
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={editForm.formState.isSubmitting}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {editForm.formState.isSubmitting ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}