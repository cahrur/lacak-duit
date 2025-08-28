import { ReactNode } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { Home, BarChart3, Wallet, User } from 'lucide-react'

interface LayoutProps {
  children: ReactNode
}

const Layout = ({ children }: LayoutProps) => {
  const location = useLocation()
  
  const navItems = [
    { icon: Home, label: 'Beranda', path: '/' },
    { icon: BarChart3, label: 'Rekap', path: '/recap' },
    { icon: Wallet, label: 'Kantong', path: '/pockets' },
    { icon: User, label: 'Profil', path: '/profile' },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <main className="flex-1 pb-20 safe-top">
        {children}
      </main>
      
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-bottom">
        <div className="grid grid-cols-4 h-16">
          {navItems.map(({ icon: Icon, label, path }) => {
            const isActive = location.pathname === path
            return (
              <Link
                key={path}
                to={path}
                className={`flex flex-col items-center justify-center space-y-1 transition-colors ${
                  isActive
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-gray-600 hover:text-primary-600'
                }`}
              >
                <Icon size={20} />
                <span className="text-xs font-medium">{label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

export default Layout
