import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Save } from 'lucide-react'
import { transactionService } from '../services/transactionService'
import { pocketService } from '../services/pocketService'
import { formatInputDate } from '../utils/formatters'
import LoadingSpinner from '../components/LoadingSpinner'
import { Pocket } from '../types'
import Header from '../components/Header'

const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.number().min(1, 'Jumlah harus lebih dari 0'),
  description: z.string().min(1, 'Deskripsi wajib diisi'),
  category: z.string().min(1, 'Kategori wajib diisi'),
  date: z.string().min(1, 'Tanggal wajib diisi'),
  pocket_id: z
    .number({ required_error: 'Kantong wajib dipilih' })
    .int()
    .positive('Kantong wajib dipilih'),
})

type TransactionForm = z.infer<typeof transactionSchema>

const categories = [
  'Makanan & Minuman',
  'Transportasi',
  'Belanja',
  'Hiburan',
  'Kesehatan',
  'Pendidikan',
  'Tagihan',
  'Investasi',
  'Hadiah',
  'Lainnya',
]

const AddTransaction = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [pockets, setPockets] = useState<Pocket[]>([])
  const navigate = useNavigate()
  const location = useLocation()
  
  const scannedData = location.state?.scannedData

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TransactionForm>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: 'expense',
      amount: scannedData?.amount || 0,
      description: scannedData?.description || '',
      category: scannedData?.category || '',
      date: scannedData?.date || formatInputDate(new Date()),
    },
  })

  const transactionType = watch('type')

  useEffect(() => {
    loadPockets()
  }, [])

  useEffect(() => {
    if (scannedData) {
      setValue('amount', scannedData.amount)
      setValue('description', scannedData.description)
      setValue('category', scannedData.category)
      setValue('date', scannedData.date || formatInputDate(new Date()))
    }
  }, [scannedData, setValue])

  const loadPockets = async () => {
    try {
      const data = await pocketService.getPockets()
      setPockets(data.pockets)
    } catch (error) {
      console.error('Failed to load pockets:', error)
    }
  }

  const onSubmit = async (data: TransactionForm) => {
    setIsLoading(true)
    try {
      await transactionService.createTransaction({
        ...data,
      })
      
      toast.success('Transaksi berhasil ditambahkan!')
      navigate('/')
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Gagal menambahkan transaksi')
    } finally {
      setIsLoading(false)
    }
  }

  const headerText = scannedData ? 'Konfirmasi Transaksi' : 'Tambah Transaksi'

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={headerText} showBack />

      <div className="p-4 max-w-lg mx-auto">
        {scannedData && (
          <div className="card mb-4 border-l-4 border-l-primary-500">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-sm font-medium text-primary-600">
                📱 Data dari Scan Receipt
              </span>
            </div>
            <p className="text-sm text-gray-600">
              Data sudah terisi otomatis. Silakan periksa dan edit jika diperlukan.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Jenis Transaksi</h3>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center">
                <input
                  {...register('type')}
                  type="radio"
                  value="income"
                  className="sr-only"
                />
                <div className={`w-full p-3 border-2 rounded-lg text-center cursor-pointer transition-colors ${
                  transactionType === 'income'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}>
                  <div className="font-medium">Pemasukan</div>
                </div>
              </label>
              
              <label className="flex items-center">
                <input
                  {...register('type')}
                  type="radio"
                  value="expense"
                  className="sr-only"
                />
                <div className={`w-full p-3 border-2 rounded-lg text-center cursor-pointer transition-colors ${
                  transactionType === 'expense'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}>
                  <div className="font-medium">Pengeluaran</div>
                </div>
              </label>
            </div>
          </div>

          <div className="card space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Jumlah (Rp)
              </label>
              <input
                {...register('amount', { valueAsNumber: true })}
                type="number"
                step="1000"
                className="input"
                placeholder="50000"
              />
              {errors.amount && (
                <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Deskripsi
              </label>
              <input
                {...register('description')}
                type="text"
                className="input"
                placeholder="Makan siang di restoran"
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kategori
              </label>
              <select {...register('category')} className="input">
                <option value="">Pilih kategori</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tanggal
              </label>
              <input
                {...register('date')}
                type="date"
                className="input"
              />
              {errors.date && (
                <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kantong
              </label>
              <select {...register('pocket_id', { valueAsNumber: true })} className="input">
                <option value="">Pilih kantong</option>
                {pockets.map((pocket) => (
                  <option key={pocket.id} value={pocket.id}>
                    {pocket.name} - {pocket.percentage}%
                  </option>
                ))}
              </select>
              {errors.pocket_id && (
                <p className="mt-1 text-sm text-red-600">{errors.pocket_id.message as string}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary w-full flex items-center justify-center space-x-2"
          >
            {isLoading && <LoadingSpinner size="sm" />}
            <Save size={18} />
            <span>Simpan Transaksi</span>
          </button>
        </form>
      </div>
    </div>
  )
}

export default AddTransaction
