import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { ShieldCheck, RefreshCw } from 'lucide-react'
import API_URL from '../../../../config'
import { useAuth } from '@/context/AuthContext'
import AuthShell from '@/components/common/AuthShell'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const VerifyEmail = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { resendOtp } = useAuth()

  const emailFromState = location.state?.email || ''
  const [email, setEmail] = useState(emailFromState)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(location.state?.notice || '')
  const [isLoading, setIsLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [cooldown, setCooldown] = useState(() => Number(location.state?.cooldownSeconds || 0))

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const cleanEmail = email.trim().toLowerCase()
    const cleanCode = code.trim()

    if (!cleanEmail) {
      setError('Please enter your email address.')
      return
    }
    if (!/^\d{6}$/.test(cleanCode)) {
      setError('Invalid or expired OTP.')
      return
    }

    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const res = await axios.post(`${API_URL}/api/auth/verify-email`, {
        email: cleanEmail,
        code: cleanCode,
      })
      if (res.data.success) {
        setSuccess(res.data.message || 'Your email has been verified successfully.')
        setTimeout(() => navigate('/login'), 1600)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResend = async () => {
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail) {
      setError('Please enter your email address to resend the verification code.')
      return
    }

    setResending(true)
    setError('')
    setSuccess('')

    try {
      const result = await resendOtp(cleanEmail)
      if (result.success) {
        setSuccess(result.message || 'Verification code sent successfully.')
        setCooldown(result.cooldownSeconds ?? 60)
        setCode('')
      } else {
        setError(result.message)
        if (result.retryAfter > 0) {
          setCooldown(result.retryAfter)
        }
      }
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthShell
      title="Verify your email"
      subtitle="Enter the 6-digit verification code sent to your inbox. Codes expire in 10 minutes."
      footer={
        <>
          Already verified?{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Back to sign in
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
        {emailFromState ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm">
            <div className="flex min-w-0 items-center gap-2.5">
              <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-primary" />
              <span className="truncate text-muted-foreground">
                Verifying <strong className="text-foreground">{email}</strong>
              </span>
            </div>
          </div>
        ) : (
          <div>
            <label htmlFor="verify-email" className="mb-2 block text-xs font-medium text-foreground">
              Email Address
            </label>
            <Input
              id="verify-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError('')
              }}
              placeholder="Enter your email address"
              required
            />
          </div>
        )}

        <div>
          <label htmlFor="verify-code" className="mb-2 block text-xs font-medium text-foreground">
            6-Digit Verification Code
          </label>
          <Input
            id="verify-code"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
              setError('')
            }}
            placeholder="000000"
            required
            className="h-14 text-center font-mono text-2xl tracking-[0.4em]"
          />
        </div>

        <Button type="submit" size="lg" className="w-full text-sm" disabled={isLoading}>
          {isLoading ? 'Verifying...' : 'Verify email'}
        </Button>

        <div className="flex items-center justify-between rounded-xl border border-border/80 bg-background px-4 py-3 text-xs">
          <span className="text-muted-foreground">Didn&apos;t receive the code?</span>
          <button
            type="button"
            onClick={handleResend}
            disabled={resending || cooldown > 0}
            className="inline-flex items-center gap-1.5 font-semibold text-primary transition hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
            {resending
              ? 'Sending...'
              : cooldown > 0
                ? `Resend in ${cooldown}s`
                : 'Resend OTP'}
          </button>
        </div>
      </form>
    </AuthShell>
  )
}

export default VerifyEmail
