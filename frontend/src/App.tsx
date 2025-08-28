import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './stores/authStore'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import Scan from './pages/Scan'
import AddTransaction from './pages/AddTransaction'
import Recap from './pages/Recap'
import Pockets from './pages/Pockets'
import Transactions from './pages/Transactions'
import Profile from './pages/Profile'
import History from './pages/History'
import TransactionDetail from './pages/TransactionDetail'

function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <Router>
      <div className="App">
        <Toaster
          position="top-center"
          reverseOrder={false}
          gutter={8}
          containerStyle={{}}
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#22c55e',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
        
        <Routes>
          <Route 
            path="/login" 
            element={
              isAuthenticated ? <Navigate to="/" replace /> : <Login />
            } 
          />
          <Route 
            path="/register" 
            element={
              isAuthenticated ? <Navigate to="/" replace /> : <Register />
            } 
          />
          
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout>
                  <Home />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/scan"
            element={
              <ProtectedRoute>
                <Layout>
                  <Scan />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/add"
            element={
              <ProtectedRoute>
                <Layout>
                  <AddTransaction />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/recap"
            element={
              <ProtectedRoute>
                <Layout>
                  <Recap />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/transactions"
            element={
              <ProtectedRoute>
                <Layout>
                  <Transactions />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/transactions/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <TransactionDetail />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/pockets"
            element={
              <ProtectedRoute>
                <Layout>
                  <Pockets />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Layout>
                  <Profile />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <Layout>
                  <History />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
