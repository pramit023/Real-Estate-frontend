import React, { useEffect, useState } from 'react'
import { User, Mail, Phone, MapPin, Pencil, Check } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const SellerProfile = () => {
  const { user, updateProfile } = useAuth()
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  })
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')

  useEffect(() => {
    if (user) {
      queueMicrotask(() =>
        setFormData({
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
          address: user.address || '',
        }),
      )
    }
  }, [user])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = async () => {
    setLoading(true)
    setMessage('')
    try {
      const result = await updateProfile(formData)
      if (result.success) {
        setEditing(false)
        setMessageType('success')
        setMessage('Profile updated successfully.')
        setTimeout(() => setMessage(''), 3000)
      } else {
        setMessageType('error')
        setMessage(result.message || 'Failed to update profile.')
      }
    } catch {
      setMessageType('error')
      setMessage('An error occurred while updating profile.')
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="loader" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
          Account
        </p>
        <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
          Seller Profile
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Update the details displayed to prospective buyers across your listings.
        </p>
      </div>

      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            messageType === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {message}
        </div>
      )}

      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)]">
        <div className="mb-7 flex items-center justify-between border-b border-border/80 pb-5">
          <h2 className="font-serif text-2xl font-normal text-foreground">Account information</h2>
          <Button
            onClick={() => (editing ? handleSave() : setEditing(true))}
            disabled={loading}
            variant={editing ? 'primary' : 'outline'}
          >
            {editing ? (
              <>
                <Check className="h-4 w-4" />
                {loading ? 'Saving...' : 'Save changes'}
              </>
            ) : (
              <>
                <Pencil className="h-4 w-4" />
                Edit profile
              </>
            )}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-medium text-foreground">
              <User className="h-3.5 w-3.5 text-muted-foreground" /> Full Name
            </label>
            <Input
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              disabled={!editing}
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-medium text-foreground">
              <Mail className="h-3.5 w-3.5 text-muted-foreground" /> Email Address
            </label>
            <Input type="email" value={user.email || ''} disabled />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-medium text-foreground">
              <Phone className="h-3.5 w-3.5 text-muted-foreground" /> Phone Number
            </label>
            <Input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              disabled={!editing}
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-medium text-foreground">
              <MapPin className="h-3.5 w-3.5 text-muted-foreground" /> Address
            </label>
            <Input
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              disabled={!editing}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default SellerProfile
