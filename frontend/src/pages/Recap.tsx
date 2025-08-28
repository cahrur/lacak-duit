import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Wallet, PieChart, Calendar, CreditCard } from 'lucide-react'
import { transactionService } from '../services/transactionService'
import { formatCurrency } from '../utils/formatters'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import Header from '../components/Header'

const Recap = () => {
  const [recapData, setRecapData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadRecapData()
  }, [])

  const loadRecapData = async () => {
    try {
      const data = await transactionService.getRecap()
      setRecapData(data)
    } catch (error: any) {
      console.error('Error loading recap data:', error)
      toast.error('Gagal memuat data rekap')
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

  if (!recapData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header title={<><img src="/logo-lacakduit.png" alt="Lacak DUIT" className="h-6 w-6" /><span>Rekap Keuangan</span></>} showBack />
        <div className="p-4 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 mb-4">Gagal memuat data rekap</p>
            <button 
              onClick={loadRecapData}
              className="btn btn-primary"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={<><img src="/logo-lacakduit.png" alt="Lacak DUIT" className="h-6 w-6" /><span>Rekap Keuangan</span></>} />
      <div className="p-4 max-w-6xl mx-auto">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="text-green-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Pemasukan</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(recapData.total_income || 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-red-100 rounded-lg">
                <TrendingDown className="text-red-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Pengeluaran</p>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(recapData.total_expense || 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Wallet className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Saldo</p>
                <p className={`text-2xl font-bold ${(recapData.balance || 0) >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                  {formatCurrency(recapData.balance || 0)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pocket Balances */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center space-x-2 mb-4">
              <CreditCard className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Kantong Keuangan</h2>
            </div>
            
            {recapData.pocket_balances && recapData.pocket_balances.length > 0 ? (
              <div className="space-y-4">
                {recapData.pocket_balances.map((pocket: any) => (
                  <div key={pocket.pocket_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{pocket.pocket_name}</p>
                      <p className="text-sm text-gray-600">{pocket.percentage}% dari gaji</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(pocket.balance)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">Belum ada kantong keuangan</p>
              </div>
            )}
          </div>

          {/* Category Summary */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center space-x-2 mb-4">
              <PieChart className="text-primary-600" size={20} />
              <h2 className="text-lg font-semibold text-gray-900">Kategori Pengeluaran</h2>
            </div>
            
            {recapData.category_summary && Object.keys(recapData.category_summary).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(recapData.category_summary).map(([category, data]: [string, any]) => (
                  <div key={category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{category}</p>
                      <p className="text-sm text-gray-600">{data.count} transaksi</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(data.total_amount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">Belum ada data kategori</p>
              </div>
            )}
          </div>
        </div>

        {/* Monthly Data */}
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Calendar className="text-primary-600" size={20} />
            <h2 className="text-lg font-semibold text-gray-900">Data Bulanan (6 Bulan Terakhir)</h2>
          </div>
          
          {recapData.monthly_data && recapData.monthly_data.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Bulan</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-900">Pemasukan</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-900">Pengeluaran</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-900">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {recapData.monthly_data.map((month: any, index: number) => (
                    <tr key={index} className="border-b border-gray-100">
                      <td className="py-3 px-4 text-gray-900">{month.month}</td>
                      <td className="py-3 px-4 text-right text-green-600 font-medium">
                        {formatCurrency(month.income)}
                      </td>
                      <td className="py-3 px-4 text-right text-red-600 font-medium">
                        {formatCurrency(month.expense)}
                      </td>
                      <td className={`py-3 px-4 text-right font-medium ${month.balance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                        {formatCurrency(month.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">Belum ada data bulanan</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Recap
