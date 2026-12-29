import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import AuthShell from '@/components/common/AuthShell'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [unverifiedEmail, setUnverifiedEmail] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    setError('')
    setUnverifiedEmail('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.email.trim() || !formData.password) {
      setError('Email and password are required.')
      return
    }

    setIsLoading(true)
    setError('')
    setUnverifiedEmail('')

    try {
      const result = await login(formData.email, formData.password)
      if (result.success) {
        const storedUser =
          result.user ||
          JSON.parse(localStorage.getItem('user') || sessionStorage.getItem('user') || '{}')
        if (storedUser?.role === 'admin') {
          navigate('/admin-dashboard')
        } else if (storedUser?.role === 'seller') {
          navigate('/seller')
        } else {
          navigate('/')
        }
      } else if (result.needsVerification) {
        const pendingEmail = result.email || formData.email.trim().toLowerCase()
        setUnverifiedEmail(pendingEmail)
        setError(result.message || 'Please verify your email before logging in.')
        setTimeout(() => {
          navigate('/verify-email', { state: { email: pendingEmail, fromLogin: true } })
        }, 1200)
      } else {
        setError(result.message || 'Incorrect email or password.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access saved residences, inquiries, and your workspace."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <p>{error}</p>
          {unverifiedEmail && (
            <button
              type="button"
              onClick={() => navigate('/verify-email', { state: { email: unverifiedEmail, fromLogin: true } })}
              className="mt-2 inline-block text-xs font-semibold text-primary underline underline-offset-2"
            >
              Go to email verification &rarr;
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="login-email" className="mb-2 block text-xs font-medium text-foreground">
            Email Address
          </label>
          <Input
            id="login-email"
            type="email"
            name="email"
            placeholder="name@company.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="login-password" className="text-xs font-medium text-foreground">
              Password
            </label>
            <Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
              className="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full text-sm" disabled={isLoading}>
          {isLoading ? 'Signing in...' : 'Sign in'}
          {!isLoading && <ArrowRight className="h-4 w-4" />}
        </Button>
      </form>
    </AuthShell>
  )
}

export default Login
