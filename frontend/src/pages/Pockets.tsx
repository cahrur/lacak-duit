import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, Wallet, TrendingUp, DollarSign, AlertTriangle, History } from 'lucide-react'
import { pocketService } from '../services/pocketService'
import { authService } from '../services/authService'
import { formatCurrency } from '../utils/formatters'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import Header from '../components/Header'

interface Pocket {
  id: number
  name: string
  percentage: number
  balance: number
  is_active: boolean
}

interface UserProfile {
  id: number
  name: string
  email: string
  salary: number
}

const Pockets = () => {
  const [pockets, setPockets] = useState<Pocket[]>([])
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingPocket, setEditingPocket] = useState<Pocket | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    percentage: 0
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [pocketsResponse, profileResponse] = await Promise.all([
        pocketService.getPockets(),
        authService.getProfile()
      ])
      setPockets(pocketsResponse.pockets || [])
      setUserProfile(profileResponse)
    } catch (error: any) {
      console.error('Error loading data:', error)
      toast.error('Gagal memuat data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.name.trim() === '') {
      toast.error('Nama kantong harus diisi')
      return
    }

    if (formData.percentage <= 0 || formData.percentage > 100) {
      toast.error('Persentase harus antara 1-100%')
      return
    }

    try {
      if (editingPocket) {
        await pocketService.updatePocket(editingPocket.id, formData)
        toast.success('Kantong berhasil diperbarui')
      } else {
        await pocketService.createPocket(formData)
        toast.success('Kantong berhasil dibuat')
      }
      
      setFormData({ name: '', percentage: 0 })
      setShowAddForm(false)
      setEditingPocket(null)
      loadData()
    } catch (error: any) {
      toast.error('Gagal menyimpan kantong')
    }
  }

  const handleEdit = (pocket: Pocket) => {
    setEditingPocket(pocket)
    setFormData({
      name: pocket.name,
      percentage: pocket.percentage
    })
    setShowAddForm(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus kantong ini?')) {
      return
    }

    try {
      await pocketService.deletePocket(id)
      toast.success('Kantong berhasil dihapus')
      loadData()
    } catch (error: any) {
      toast.error('Gagal menghapus kantong')
    }
  }

  const handleAllocateSalary = async () => {
    try {
      await pocketService.allocateSalary()
      toast.success('Gaji berhasil dialokasikan ke kantong')
      loadData()
    } catch (error: any) {
      toast.error('Gagal mengalokasikan gaji')
    }
  }

  const totalPercentage = pockets.reduce((sum, pocket) => sum + pocket.percentage, 0)
  const totalBalance = pockets.reduce((sum, pocket) => sum + pocket.balance, 0)

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={<><img src="/logo-lacakduit.png" alt="Lacak DUIT" className="h-6 w-6" /><span>Kantong Keuangan</span></>} />
      <div className="p-4 max-w-6xl mx-auto">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Wallet className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Kantong</p>
                <p className="text-2xl font-bold text-blue-600">
                  {pockets.length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="text-green-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Saldo</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(totalBalance)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <DollarSign className="text-purple-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Gaji Bulanan</p>
                <p className="text-2xl font-bold text-purple-600">
                  {formatCurrency(userProfile?.salary || 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-orange-100 rounded-lg">
                <div className="text-orange-600 text-2xl font-bold">
                  {totalPercentage}%
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Alokasi</p>
                <p className="text-sm text-gray-900">
                  {totalPercentage > 100 ? 'Melebihi 100%' : 'Dari gaji'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Salary Warning */}
        {(!userProfile?.salary || userProfile.salary <= 0) && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2">
              <AlertTriangle size={20} className="text-yellow-600" />
              <span className="text-yellow-800 font-medium">Gaji Belum Diset</span>
            </div>
            <p className="text-yellow-700 mt-1">
              Silakan set gaji bulanan Anda di halaman Profil untuk menggunakan fitur alokasi otomatis.
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <button
            onClick={() => {
              setShowAddForm(true)
              setEditingPocket(null)
              setFormData({ name: '', percentage: 0 })
            }}
            className="btn btn-primary flex items-center justify-center space-x-2"
          >
            <Plus size={20} />
            <span>Tambah Kantong</span>
          </button>
          
          <div className="flex gap-3 w-full sm:w-auto">
            <button
              onClick={handleAllocateSalary}
              disabled={!userProfile?.salary || userProfile.salary <= 0}
              className="btn btn-secondary flex-1 sm:flex-none flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TrendingUp size={20} />
              <span>Alokasi Gaji</span>
            </button>
            <Link
              to="/history"
              className="btn btn-outline flex-1 sm:flex-none flex items-center justify-center space-x-2"
            >
              <History size={20} />
              <span>Riwayat</span>
            </Link>
          </div>
        </div>

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingPocket ? 'Edit Kantong' : 'Tambah Kantong Baru'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Kantong
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Persentase Alokasi (%)
                </label>
                <input
                  type="number"
                  value={formData.percentage}
                  onChange={(e) => setFormData({ ...formData, percentage: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="0"
                  max="100"
                  required
                />
              </div>

              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary flex-1">Simpan</button>
                <button type="button" onClick={() => { setShowAddForm(false); setEditingPocket(null) }} className="btn btn-outline flex-1">Batal</button>
              </div>
            </form>
          </div>
        )}

        {/* Pockets List */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Daftar Kantong</h2>
          </div>
          
          {pockets.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-500 mb-4">Belum ada kantong keuangan</p>
              <button
                onClick={() => {
                  setShowAddForm(true)
                  setEditingPocket(null)
                  setFormData({ name: '', percentage: 0 })
                }}
                className="btn btn-primary"
              >
                Tambah Kantong Pertama
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {pockets.map((pocket) => (
                <div key={pocket.id} className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-medium text-gray-900">
                          {pocket.name}
                        </h3>
                        {!pocket.is_active && (
                          <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">
                            Nonaktif
                          </span>
                        )}
                      </div>
                      <div className="mt-2 flex items-center space-x-6 text-sm text-gray-600">
                        <span>{pocket.percentage}% dari gaji</span>
                        <span>Saldo: {formatCurrency(pocket.balance)}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(pocket)}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(pocket.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Warning */}
        {totalPercentage > 100 && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            Total persentase melebihi 100%. Sesuaikan persentase kantong.
          </div>
        )}
      </div>
    </div>
  )
}

export default Pockets
