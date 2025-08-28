import { useEffect, useState } from 'react'
import LoadingSpinner from '../components/LoadingSpinner'
import { api } from '../utils/api'
import { formatCurrency } from '../utils/formatters'
import Header from '../components/Header'

const History = () => {
  const [tab, setTab] = useState<'salary' | 'allocation'>('salary')
  const [items, setItems] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    load()
  }, [tab])

  const load = async () => {
    setIsLoading(true)
    try {
      const endpoint = tab === 'salary' ? '/history/salary' : '/history/allocation'
      const res = await api.get<{ items: any[] }>(endpoint)
      setItems(res.data.items || [])
    } catch (e) {
      // noop
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Riwayat" showBack />
      <div className="p-4 max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-2 mb-4 flex gap-2">
          <button onClick={() => setTab('salary')} className={`btn btn-sm ${tab==='salary' ? 'btn-primary' : 'btn-outline'}`}>Perubahan Gaji</button>
          <button onClick={() => setTab('allocation')} className={`btn btn-sm ${tab==='allocation' ? 'btn-primary' : 'btn-outline'}`}>Riwayat Alokasi</button>
        </div>

        {isLoading ? (
          <div className="py-12 flex justify-center"><LoadingSpinner /></div>
        ) : (
          <div className="space-y-3">
            {items.length === 0 && (
              <div className="card text-center py-10 text-gray-500">Belum ada data</div>
            )}

            {tab === 'salary' && items.map((it) => (
              <div key={it.id} className="card p-4 flex justify-between">
                <div>
                  <div className="text-sm text-gray-600">Perubahan Gaji</div>
                  <div className="font-semibold">{formatCurrency(it.old_salary)} ➜ {formatCurrency(it.new_salary)}</div>
                </div>
                <div className="text-sm text-gray-500">{new Date(it.created_at).toLocaleString()}</div>
              </div>
            ))}

            {tab === 'allocation' && items.map((it) => (
              <div key={it.id} className="card p-4">
                <div className="flex justify-between">
                  <div className="font-semibold">Alokasi dari gaji {formatCurrency(it.salary_amount)}</div>
                  <div className="text-sm text-gray-500">{new Date(it.created_at).toLocaleString()}</div>
                </div>
                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {(() => {
                    let details: Record<string, number> = {}
                    try { details = JSON.parse(it.details || '{}') } catch {}
                    return Object.entries(details).map(([name, amount]) => (
                      <div key={name} className="flex justify-between text-sm">
                        <span className="text-gray-600">{name}</span>
                        <span className="font-medium">{formatCurrency(amount)}</span>
                      </div>
                    ))
                  })()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default History
