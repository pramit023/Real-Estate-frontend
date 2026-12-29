/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import API_URL from '../../config'
import { useNavigate } from 'react-router-dom'

const AuthContext = createContext()

const safeParseUser = () => {
  try {
    const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user')
    return storedUser ? JSON.parse(storedUser) : null
  } catch {
    localStorage.removeItem('user')
    sessionStorage.removeItem('user')
    return null
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(safeParseUser)
  const [token, setToken] = useState(
    () => localStorage.getItem('token') || sessionStorage.getItem('token') || null,
  )

  const navigate = useNavigate()

  const clearSession = useCallback(() => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
  }, [])

  const logout = useCallback(async () => {
    const activeToken = token || localStorage.getItem('token') || sessionStorage.getItem('token')

    if (activeToken) {
      try {
        await axios.post(`${API_URL}/api/auth/logout`, null, {
          headers: { Authorization: `Bearer ${activeToken}` },
        })
      } catch (err) {
        console.error('Logout request failed:', err.response?.data || err.message)
      }
    }

    clearSession()
    navigate('/login', { replace: true })
  }, [clearSession, navigate, token])

  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        const status = error.response?.status
        const message = error.response?.data?.message || ''
        const reqUrl = error.config?.url || ''

        if (status === 403 && message.toLowerCase().includes('blocked')) {
          logout()
        } else if (
          status === 401 &&
          !reqUrl.includes('/api/auth/login') &&
          !reqUrl.includes('/api/auth/register') &&
          !reqUrl.includes('/api/auth/verify-email') &&
          !reqUrl.includes('/api/auth/resend-otp') &&
          !reqUrl.includes('/api/auth/forgot-password') &&
          !reqUrl.includes('/api/auth/reset-password')
        ) {
          clearSession()
        }

        return Promise.reject(error)
      },
    )

    return () => {
      axios.interceptors.response.eject(interceptor)
    }
  }, [clearSession, logout])

  // LOGIN
  const login = async (email, password) => {
    try {
      const normalizedEmail = String(email || '').trim().toLowerCase()
      const res = await axios.post(`${API_URL}/api/auth/login`, {
        email: normalizedEmail,
        password,
      })

      const { token: authToken, user: authUser } = res.data

      setToken(authToken)
      setUser(authUser)
      localStorage.setItem('token', authToken)
      localStorage.setItem('user', JSON.stringify(authUser))

      return {
        success: true,
        user: authUser,
        message: res.data.message || 'Login successful.',
      }
    } catch (err) {
      const data = err.response?.data || {}
      return {
        success: false,
        status: err.response?.status,
        needsVerification: Boolean(data.needsVerification),
        email: data.email || String(email || '').trim().toLowerCase(),
        message:
          data.message ||
          (err.code === 'ERR_NETWORK'
            ? 'Unable to connect to the server. Please make sure the backend is running.'
            : 'Incorrect email or password.'),
      }
    }
  }

  // REGISTER
  const register = async (userData) => {
    try {
      const payload = {
        ...userData,
        name: String(userData.name || '').trim(),
        email: String(userData.email || '').trim().toLowerCase(),
      }
      const res = await axios.post(`${API_URL}/api/auth/register`, payload)

      return {
        success: true,
        email: res.data.email || payload.email,
        cooldownSeconds: res.data.cooldownSeconds ?? 60,
        restartedVerification: Boolean(res.data.restartedVerification),
        message: res.data.message || 'Registration successful. Please verify your email.',
      }
    } catch (err) {
      const data = err.response?.data || {}
      return {
        success: false,
        status: err.response?.status,
        needsVerification: Boolean(data.needsVerification),
        email: data.email || String(userData.email || '').trim().toLowerCase(),
        retryAfter: data.retryAfter || 0,
        message:
          data.message ||
          (err.code === 'ERR_NETWORK'
            ? 'Unable to connect to the server. Please make sure the backend is running.'
            : 'Registration failed. Please try again.'),
      }
    }
  }

  // RESEND OTP
  const resendOtp = async (email) => {
    try {
      const normalizedEmail = String(email || '').trim().toLowerCase()
      const res = await axios.post(`${API_URL}/api/auth/resend-otp`, {
        email: normalizedEmail,
      })

      return {
        success: true,
        cooldownSeconds: res.data.cooldownSeconds ?? 60,
        message: res.data.message || 'Verification code sent successfully.',
      }
    } catch (err) {
      const data = err.response?.data || {}
      return {
        success: false,
        retryAfter: data.retryAfter || 0,
        message:
          data.message ||
          (err.code === 'ERR_NETWORK'
            ? 'Unable to connect to the server. Please make sure the backend is running.'
            : 'Unable to resend verification code.'),
      }
    }
  }

  // REFRESH USER
  const refreshUser = async () => {
    if (!token) return
    try {
      const res = await axios.get(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.data.success) {
        const updatedUser = res.data.user
        setUser(updatedUser)
        const storage = localStorage.getItem('token') ? localStorage : sessionStorage
        storage.setItem('user', JSON.stringify(updatedUser))
      }
    } catch (err) {
      console.error('Failed to refresh user:', err)
    }
  }

  const fetchProfile = async () => {
    if (!token) return null
    try {
      const res = await axios.get(`${API_URL}/api/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.data.success) {
        const updatedUser = res.data.user
        setUser(updatedUser)
        const storage = localStorage.getItem('token') ? localStorage : sessionStorage
        storage.setItem('user', JSON.stringify(updatedUser))
        return updatedUser
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err.response?.data || err.message)
    }
    return null
  }

  const updateProfile = async (profileData) => {
    if (!token) {
      return { success: false, message: 'Not authenticated' }
    }

    try {
      const formData = new FormData()
      if (profileData.name !== undefined) formData.append('name', profileData.name)
      if (profileData.phone !== undefined) formData.append('phone', profileData.phone)
      if (profileData.address !== undefined) formData.append('address', profileData.address)
      if (profileData.removeProfilePic !== undefined) {
        formData.append('removeProfilePic', profileData.removeProfilePic ? 'true' : 'false')
      }
      if (profileData.profilePic instanceof File) {
        formData.append('profilePic', profileData.profilePic)
      }

      const res = await axios.put(`${API_URL}/api/users/profile`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.data.success) {
        const updatedUser = res.data.user
        setUser(updatedUser)
        const storage = localStorage.getItem('token') ? localStorage : sessionStorage
        storage.setItem('user', JSON.stringify(updatedUser))
        return {
          success: true,
          message: res.data.message || 'Profile updated successfully',
          user: updatedUser,
        }
      }

      return { success: false, message: res.data.message || 'Profile update failed' }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Profile update failed' }
    }
  }

  const deleteAccount = async () => {
    if (!token) {
      return { success: false, message: 'Not authenticated' }
    }

    try {
      const res = await axios.delete(`${API_URL}/api/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.data.success) {
        logout()
        return { success: true, message: res.data.message || 'Account deleted' }
      }

      return { success: false, message: res.data.message || 'Unable to delete account' }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Unable to delete account' }
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        login,
        register,
        resendOtp,
        logout,
        refreshUser,
        fetchProfile,
        updateProfile,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
