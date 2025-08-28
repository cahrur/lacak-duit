import { Pocket } from '../types'
import { formatCurrency } from '../utils/formatters'
import { Edit, Trash2 } from 'lucide-react'

interface PocketCardProps {
  pocket: Pocket
  onEdit?: () => void
  onDelete?: () => void
}

const PocketCard = ({ pocket, onEdit, onDelete }: PocketCardProps) => {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900">{pocket.name}</h3>
        <div className="flex items-center space-x-2">
          {onEdit && (
            <button
              onClick={onEdit}
              className="p-1 text-gray-400 hover:text-primary-600 transition-colors"
            >
              <Edit size={16} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              className="p-1 text-gray-400 hover:text-red-600 transition-colors"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Saldo</span>
          <span className="font-semibold text-gray-900">
            {formatCurrency(pocket.balance)}
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Persentase</span>
          <span className="text-sm font-medium text-primary-600">
            {pocket.percentage}%
          </span>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${pocket.percentage}%` }}
          />
        </div>
      </div>
    </div>
  )
}

export default PocketCard
