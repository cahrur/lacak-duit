import { useState, useEffect } from 'react'
import { User, DollarSign, Save, LogOut } from 'lucide-react'
import { authService } from '../services/authService'
import { useAuthStore } from '../stores/authStore'
import { formatCurrency } from '../utils/formatters'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import Header from '../components/Header'

interface UserProfile {
  id: number
  name: string
  email: string
  salary: number
}

const Profile = () => {
  const { user, logout } = useAuthStore()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    salary: 0
  })

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const data = await authService.getProfile()
      setProfile(data)
      setFormData({
        name: data.name,
        salary: data.salary
      })
    } catch (error: any) {
      console.error('Error loading profile:', error)
      toast.error('Gagal memuat profil')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const updatedProfile = await authService.updateSalary(formData)
      setProfile(updatedProfile)
      toast.success('Profil berhasil diperbarui')
    } catch (error: any) {
      console.error('Error updating profile:', error)
      toast.error('Gagal memperbarui profil')
    } finally {
      setIsSaving(false)
    }
  }

  const handleLogout = () => {
    logout()
    toast.success('Berhasil logout')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={<><img src="/logo-lacakduit.png" alt="Lacak DUIT" className="h-6 w-6" /><span>Profil Pengguna</span></>} />
      <div className="p-4 max-w-6xl mx-auto">
        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User size={24} className="text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{profile?.name}</h2>
              <p className="text-gray-600">{profile?.email}</p>
            </div>
          </div>

          {/* Current Salary Display */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2 mb-2">
              <DollarSign size={20} className="text-green-600" />
              <span className="text-sm font-medium text-gray-700">Gaji Saat Ini</span>
            </div>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(profile?.salary || 0)}
            </p>
          </div>

          {/* Update Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Nama Lengkap
              </label>
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label htmlFor="salary" className="block text-sm font-medium text-gray-700 mb-2">
                Gaji Bulanan
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-gray-500">Rp</span>
                <input
                  type="number"
                  id="salary"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: Number(e.target.value) })}
                  className="w-full pl-12 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0"
                  min="0"
                  required
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Masukkan gaji bulanan Anda untuk perhitungan alokasi kantong otomatis
              </p>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full btn btn-primary flex items-center justify-center space-x-2"
            >
              {isSaving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <Save size={20} />
              )}
              <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
            </button>
          </form>
        </div>

        {/* Logout Button */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <button
            onClick={handleLogout}
            className="w-full btn btn-outline btn-danger flex items-center justify-center space-x-2"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Profile
