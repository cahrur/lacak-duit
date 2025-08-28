import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { transactionService } from '../services/transactionService'
import TransactionCard from '../components/TransactionCard'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import Header from '../components/Header'

interface Transaction {
  id: number
  type: 'income' | 'expense'
  amount: number
  description: string
  category: string
  date: string
  pocket_id?: number | null
  is_scanned?: boolean
  created_at: string
}

const PAGE_LIMIT = 10

const Transactions = () => {
  const navigate = useNavigate()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [typeFilter, setTypeFilter] = useState('') // '' | 'income' | 'expense'
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  useEffect(() => {
    loadInitial()
  }, [])

  const sortDesc = (list: Transaction[]) => list.slice().sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  const loadInitial = async () => {
    setIsLoading(true)
    try {
      // default to today's transactions
      const today = new Date()
      const yyyy = today.getFullYear()
      const mm = String(today.getMonth() + 1).padStart(2, '0')
      const dd = String(today.getDate()).padStart(2, '0')
      const start = `${yyyy}-${mm}-${dd}`
      const end = `${yyyy}-${mm}-${dd}`
      setStartDate(start)
      setEndDate(end)

      const data = await transactionService.getTransactions(PAGE_LIMIT, 0, {
        start_date: start,
        end_date: end,
        category: undefined,
        type: undefined,
      } as any)
      const list = data?.transactions || []
      setTransactions(sortDesc(list as any))
      setOffset(list.length)
      setHasMore(list.length === PAGE_LIMIT)
    } catch (err) {
      console.error(err)
      toast.error('Gagal memuat transaksi')
    } finally {
      setIsLoading(false)
    }
  }

  const loadMore = async () => {
    if (!hasMore || isLoadingMore) return
    setIsLoadingMore(true)
    try {
      const data = await transactionService.getTransactions(PAGE_LIMIT, offset, {
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        category: undefined,
        type: typeFilter || undefined,
      } as any)
      const list = data?.transactions || []
      setTransactions((prev) => sortDesc([...(prev as any), ...(list as any)]))
      setOffset((prev) => prev + list.length)
      if (list.length < PAGE_LIMIT) setHasMore(false)
    } catch (err) {
      console.error(err)
      toast.error('Gagal memuat transaksi berikutnya')
    } finally {
      setIsLoadingMore(false)
    }
  }

  const applyFilters = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const data = await transactionService.getTransactions(PAGE_LIMIT, 0, {
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        category: undefined,
        type: typeFilter || undefined,
      } as any)
      const list = data?.transactions || []
      setTransactions(sortDesc(list as any))
      setOffset(list.length)
      setHasMore(list.length === PAGE_LIMIT)
    } catch (err) {
      console.error(err)
      toast.error('Gagal menerapkan filter')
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Riwayat Transaksi" showBack />
      <div className="p-4 max-w-6xl mx-auto">
        {/* Filters */}
        <form onSubmit={applyFilters} className="bg-white rounded-lg shadow-sm p-4 mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Kategori</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Semua</option>
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Dari Tanggal</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Sampai Tanggal</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn btn-primary w-full">Terapkan</button>
          </div>
        </form>

        <div className="space-y-3">
          {(!transactions || transactions.length === 0) && (
            <div className="card text-center py-10">
              <p className="text-gray-500">Belum ada transaksi</p>
            </div>
          )}

          {transactions.map((t) => (
            <TransactionCard key={t.id} transaction={t as any} onClick={() => navigate(`/transactions/${t.id}`)} />
          ))}
        </div>

        {hasMore && (
          <div className="mt-6 flex justify-center">
            <button
              onClick={loadMore}
              disabled={isLoadingMore}
              className="btn btn-secondary min-w-[180px]"
            >
              {isLoadingMore ? 'Memuat...' : 'Muat Lagi'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Transactions
