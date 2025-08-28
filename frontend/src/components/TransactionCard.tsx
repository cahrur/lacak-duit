import { Transaction } from '../types'
import { formatCurrency, formatDateTime } from '../utils/formatters'
import { ArrowUpRight, ArrowDownLeft, Camera } from 'lucide-react'

interface TransactionCardProps {
  transaction: Transaction
  onClick?: () => void
}

const TransactionCard = ({ transaction, onClick }: TransactionCardProps) => {
  const isIncome = transaction.type === 'income'
  const Icon = isIncome ? ArrowUpRight : ArrowDownLeft

  return (
    <div 
      className="card hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-full ${isIncome ? 'bg-green-100' : 'bg-red-100'}`}>
            <Icon className={`w-4 h-4 ${isIncome ? 'text-green-600' : 'text-red-600'}`} />
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h3 className="font-medium text-gray-900">{transaction.description}</h3>
              {transaction.is_scanned && (
                <Camera className="w-3 h-3 text-gray-400" />
              )}
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span>{transaction.category}</span>
              {transaction.pocket && (
                <>
                  <span>•</span>
                  <span>{transaction.pocket.name}</span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className={`font-semibold ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
            {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
          </div>
          <div className="text-sm text-gray-500">
            {formatDateTime(transaction.created_at)}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TransactionCard
