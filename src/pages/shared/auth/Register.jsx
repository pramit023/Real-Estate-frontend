import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight, Home, Building2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import AuthShell from '@/components/common/AuthShell'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'buyer',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [pendingEmail, setPendingEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    setError('')
    setSuccess('')
    setPendingEmail('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      setError('Please enter your full name.')
      return
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    setIsLoading(true)
    setError('')
    setSuccess('')
    setPendingEmail('')

    try {
      const result = await register(formData)
      if (result.success) {
        const verifiedTarget = result.email || formData.email.trim().toLowerCase()
        setSuccess(result.message || 'Registration successful. Please verify your email.')
        setTimeout(() => {
          navigate('/verify-email', {
            state: {
              email: verifiedTarget,
              cooldownSeconds: result.cooldownSeconds ?? 60,
              notice: result.message || 'Verification code sent successfully.',
            },
          })
        }, 1200)
      } else {
        setError(result.message)
        if (result.needsVerification) {
          setPendingEmail(result.email || formData.email.trim().toLowerCase())
        }
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthShell
      title="Create account"
      subtitle="Join our curated marketplace to discover or showcase exceptional properties."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in here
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
          {pendingEmail && (
            <button
              type="button"
              onClick={() => navigate('/verify-email', { state: { email: pendingEmail } })}
              className="mt-2 inline-block text-xs font-semibold text-primary underline underline-offset-2"
            >
              Continue to OTP verification &rarr;
            </button>
          )}
        </div>
      )}
      {success && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4.5">
        <div>
          <label htmlFor="register-name" className="mb-2 block text-xs font-medium text-foreground">
            Full Name
          </label>
          <Input
            id="register-name"
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="register-email" className="mb-2 block text-xs font-medium text-foreground">
            Email Address
          </label>
          <Input
            id="register-email"
            type="email"
            name="email"
            placeholder="name@company.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="register-password" className="mb-2 block text-xs font-medium text-foreground">
            Password
          </label>
          <div className="relative">
            <Input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="At least 6 characters"
              value={formData.password}
              onChange={handleChange}
              minLength={6}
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

        <div>
          <p className="mb-2.5 text-xs font-medium text-foreground">I am joining as a</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'buyer', label: 'Buyer', desc: 'Explore & save homes', icon: Home },
              { value: 'seller', label: 'Seller', desc: 'List & manage assets', icon: Building2 },
            ].map((role) => {
              const Icon = role.icon
              const active = formData.role === role.value
              return (
                <label
                  key={role.value}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition',
                    active
                      ? 'border-primary bg-primary-light/70 text-foreground ring-1 ring-primary/30'
                      : 'border-border bg-background text-muted-foreground hover:border-foreground/25',
                  )}
                >
                  <input
                    type="radio"
                    name="role"
                    value={role.value}
                    checked={active}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                      active ? 'bg-primary text-white' : 'bg-card text-muted-foreground',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{role.label}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{role.desc}</p>
                  </div>
                </label>
              )
            })}
          </div>
        </div>

        <Button type="submit" size="lg" className="mt-2 w-full text-sm" disabled={isLoading}>
          {isLoading ? 'Creating account...' : 'Create account'}
          {!isLoading && <ArrowRight className="h-4 w-4" />}
        </Button>
      </form>
    </AuthShell>
  )
}

export default Register
