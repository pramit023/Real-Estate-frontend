import React from 'react'
import { Routes, Route } from 'react-router-dom'
import LandingPage from './pages/shared/LandingPage'
import Properties from './pages/shared/Properties'
import PropertyDetails from './pages/shared/PropertyDetails'
import AboutUs from './pages/shared/AboutUs'
import ContactUs from './pages/shared/ContactUs'
import Register from './pages/shared/auth/Register'
import VerifyEmail from './pages/shared/auth/verifyEmail'
import Login from './pages/shared/auth/Login'
import ForgotPassword from './pages/shared/auth/ForgotPassword'
import ResetPassword from './pages/shared/auth/ResetPassword'
import Profile from './pages/shared/Profile'
import ChatMessages from './pages/shared/ChatMessages'
import Wishlist from './pages/shared/Wishlist'
import BuyerDashboard from './pages/buyer/BuyerDashboard'
import AdminLayout from './components/AdminLayout'
import SellerLayout from './components/SellerLayout'
import ProtectedRoute, {
  AdminRoute,
  BuyerRoute,
  GuestRoute,
  PublicRoute,
  SellerRoute,
} from './components/common/ProtectedRoute'

const App = () => {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
      </Route>

      <Route element={<PublicRoute />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/property/:id" element={<PropertyDetails />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
      </Route>

      <Route element={<BuyerRoute />}>
        <Route path="/buyer-dashboard" element={<BuyerDashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/wishlist" element={<Wishlist />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['buyer', 'seller']} />}>
        <Route path="/chat-messages" element={<ChatMessages />} />
        <Route path="/chat-message" element={<ChatMessages />} />
      </Route>

      <Route element={<SellerRoute />}>
        <Route path="/dashboard" element={<SellerLayout key="dashboard" />} />
        <Route path="/my-properties" element={<SellerLayout key="my-properties" initialSection="listings" />} />
        <Route path="/seller" element={<SellerLayout key="seller" />} />
        <Route path="/seller/listings" element={<SellerLayout key="seller-listings" initialSection="listings" />} />
        <Route path="/seller/inquiries" element={<SellerLayout key="seller-inquiries" initialSection="inquiries" />} />
        <Route path="/seller/messages" element={<SellerLayout key="seller-messages" initialSection="messages" />} />
        <Route path="/seller/profile" element={<SellerLayout key="seller-profile" initialSection="profile" />} />
        <Route path="/seller/support" element={<SellerLayout key="seller-support" initialSection="support" />} />
        <Route path="/seller/*" element={<SellerLayout key="seller-fallback" />} />
      </Route>

      <Route element={<AdminRoute />}>
        <Route path="/admin-dashboard" element={<AdminLayout key="admin-overview" />} />
        <Route path="/admin/users" element={<AdminLayout key="admin-users" initialSection="users" />} />
        <Route
          path="/admin/seller-requests"
          element={<AdminLayout key="admin-seller-requests" initialSection="seller-requests" />}
        />
        <Route path="/admin/properties" element={<AdminLayout key="admin-properties" initialSection="properties" />} />
        <Route path="/admin/inquiries" element={<AdminLayout key="admin-inquiries" initialSection="inquiries" />} />
        <Route path="/admin/contacts" element={<AdminLayout key="admin-contacts" initialSection="contact" />} />
        <Route path="/admin/contact" element={<AdminLayout key="admin-contact" initialSection="contact" />} />
      </Route>
    </Routes>
  )
}

export default App
