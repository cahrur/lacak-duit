import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Eye, Camera, TrendingUp, TrendingDown, Wallet } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import { transactionService } from '../services/transactionService'
import { formatCurrency } from '../utils/formatters'
import TransactionCard from '../components/TransactionCard'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import Header from '../components/Header'

const Home = () => {
  const navigate = useNavigate()
  const [summary, setSummary] = useState<any>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [recapData, transactionData] = await Promise.all([
        transactionService.getRecap(),
        transactionService.getTransactions(5, 0)
      ])
      
      setSummary(recapData)
      const list = (transactionData?.transactions || [])
        .slice()
        .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      setTransactions(list)
    } catch (error: any) {
      console.error('Error loading data:', error)
      toast.error('Gagal memuat data')
      setTransactions([])
      setSummary(null)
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
      <Header title={<><img src="/logo-lacakduit.png" alt="Lacak DUIT" className="h-6 w-6" /><span>Lacak DUIT</span></>} />

      <div className="p-4 max-w-6xl mx-auto">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-green-600 text-white rounded-lg shadow-sm p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-white/20 rounded-lg">
                <TrendingUp className="text-white" size={24} />
              </div>
              <div>
                <p className="text-sm text-white/80">Total Pemasukan</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(summary?.total_income || 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-green-600 text-white rounded-lg shadow-sm p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-white/20 rounded-lg">
                <TrendingDown className="text-white" size={24} />
              </div>
              <div>
                <p className="text-sm text-white/80">Total Pengeluaran</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(summary?.total_expense || 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-green-600 text-white rounded-lg shadow-sm p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-white/20 rounded-lg">
                <Wallet className="text-white" size={24} />
              </div>
              <div>
                <p className="text-sm text-white/80">Saldo</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(summary?.balance || 0)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <Link
            to="/scan"
            className="btn btn-primary flex items-center justify-center space-x-2 py-3"
          >
            <Camera size={20} />
            <span>Scan Dokumen</span>
          </Link>
          
          <Link
            to="/add"
            className="btn btn-secondary flex items-center justify-center space-x-2 py-3"
          >
            <Plus size={20} />
            <span>Input Manual</span>
          </Link>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Transaksi Terbaru</h2>
          <Link
            to="/transactions"
            className="flex items-center space-x-1 text-primary-600 hover:text-primary-700"
          >
            <span className="text-sm font-medium">Lihat Semua</span>
            <Eye size={16} />
          </Link>
        </div>

        <div className="space-y-3">
          {!transactions || transactions.length === 0 ? (
            <div className="card text-center py-8">
              <p className="text-gray-500 mb-4">Belum ada transaksi</p>
              <Link to="/add" className="btn btn-primary">
                Tambah Transaksi
              </Link>
            </div>
          ) : (
            transactions.map((transaction) => (
              <TransactionCard
                key={transaction.id}
                transaction={transaction}
                onClick={() => navigate(`/transactions/${transaction.id}`)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default Home
