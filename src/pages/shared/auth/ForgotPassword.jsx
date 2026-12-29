import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { Mail } from 'lucide-react'
import API_URL from '../../../../config'
import AuthShell from '@/components/common/AuthShell'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const res = await axios.post(`${API_URL}/api/auth/forgot-password`, { email })
      if (res.data.success) {
        setSuccess('A password reset link has been sent to your email address.')
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not send reset link. Please try again.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthShell
      title="Forgot password"
      subtitle="Enter your registered email address and we'll send you a secure reset link."
      footer={
        <>
          Remembered your password?{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Back to login
          </Link>
        </>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}
      {success && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="forgot-email" className="mb-2 block text-xs font-medium text-foreground">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
              className="pl-10"
            />
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full text-sm" disabled={isLoading}>
          {isLoading ? 'Sending link...' : 'Send reset link'}
        </Button>
      </form>
    </AuthShell>
  )
}

export default ForgotPassword
