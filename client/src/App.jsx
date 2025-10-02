import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from 'antd'
import { useAuth } from './context/AuthContext'

import ServiceSelectionPage from './pages/customer/ServiceSelectionPage'
import SlotSelectionPage from './pages/customer/SlotSelectionPage'
import CustomerDetailsPage from './pages/customer/CustomerDetailsPage'
import BookingSummaryPage from './pages/customer/BookingSummaryPage'

import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminServiceManagement from './pages/admin/AdminServiceManagement'
import AdminBookingsManagement from './pages/admin/AdminBookingsManagement'

import AdminLayout from './components/admin/AdminLayout'

const { Content } = Layout

function App() {
  const { user, isAdmin } = useAuth()

  return (
    <Layout className="min-h-screen">
      <Content>
        <Routes>
          <Route path="/" element={<ServiceSelectionPage />} />
          <Route path="/slots" element={<SlotSelectionPage />} />
          <Route path="/details" element={<CustomerDetailsPage />} />
          <Route path="/booking-summary" element={<BookingSummaryPage />} />

          <Route 
            path="/admin/login" 
            element={!user ? <AdminLoginPage /> : <Navigate to="/admin/services" />} 
          />
          
          <Route 
            path="/admin/*" 
            element={isAdmin ? <AdminLayout /> : <Navigate to="/admin/login" />}
          >
            <Route path="services" element={<AdminServiceManagement />} />
            <Route path="bookings" element={<AdminBookingsManagement />} />
            <Route index element={<Navigate to="/admin/services" />} />
          </Route>
        </Routes>
      </Content>
    </Layout>
  )
}

export default App