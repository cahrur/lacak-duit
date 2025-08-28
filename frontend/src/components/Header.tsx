import { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

interface HeaderProps {
  title: ReactNode
  showBack?: boolean
  right?: ReactNode
}

const Header = ({ title, showBack = false, right }: HeaderProps) => {
  const navigate = useNavigate()
  return (
    <div className="sticky top-0 z-30 bg-green-600 text-white">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {showBack && (
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-md hover:bg-green-700/60 text-white"
              aria-label="Kembali"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <h1 className="text-base font-semibold flex items-center gap-2">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {right}
        </div>
      </div>
    </div>
  )
}

export default Header
