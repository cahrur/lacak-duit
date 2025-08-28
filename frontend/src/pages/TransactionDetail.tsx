import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { transactionService } from '../services/transactionService'
import LoadingSpinner from '../components/LoadingSpinner'
import { formatCurrency, formatDateTime, formatDate } from '../utils/formatters'
import toast from 'react-hot-toast'
import Header from '../components/Header'

const TransactionDetail = () => {
  const { id } = useParams()
  const [data, setData] = useState<any | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    load()
  }, [id])

  const load = async () => {
    if (!id) return
    setIsLoading(true)
    try {
      const res = await transactionService.getTransaction(Number(id))
      setData(res.transaction)
    } catch (e) {
      console.error(e)
      toast.error('Gagal memuat detail transaksi')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="min-h-screen">
        <Header title="Detail Transaksi" showBack />
        <div className="p-4">
          <div className="card p-6 text-center text-gray-600">Data tidak ditemukan</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Detail Transaksi" showBack />
      <div className="p-4 max-w-2xl mx-auto">
        <div className="card p-6">
          <div className="mb-4">
            <h1 className="text-xl font-semibold text-gray-900">Detail Transaksi</h1>
            <p className="text-gray-600">ID #{data.id}</p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <div className="text-sm text-gray-500">Jumlah</div>
              <div className={`text-2xl font-bold ${data.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                {data.type === 'income' ? '+' : '-'}{formatCurrency(data.amount)}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Kategori</div>
                <div className="font-medium">{data.category || '-'}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Kantong</div>
                <div className="font-medium">{data.pocket?.name || '-'}</div>
              </div>
            </div>

            <div>
              <div className="text-sm text-gray-500">Deskripsi</div>
              <div className="font-medium">{data.description || '-'}</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Tanggal Transaksi</div>
                <div className="font-medium">{formatDate(data.date)}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Transaksi Dibuat</div>
                <div className="font-medium">{formatDateTime(data.created_at)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TransactionDetail
