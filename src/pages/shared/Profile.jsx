import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Mail, Phone, MapPin, Pencil, Trash2, Upload, Check, X } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import Navbar from '@/components/common/Navbar'
import Footer from '@/components/common/Footer'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const Profile = () => {
  const navigate = useNavigate()
  const { user, token, fetchProfile, updateProfile, deleteAccount } = useAuth()

  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [removeProfilePic, setRemoveProfilePic] = useState(false)
  const [formData, setFormData] = useState({ name: '', phone: '', address: '' })

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    const initialize = async () => {
      if (!user) {
        const freshUser = await fetchProfile()
        if (freshUser) {
          setFormData({
            name: freshUser.name || '',
            phone: freshUser.phone || '',
            address: freshUser.address || '',
          })
          setImagePreview(freshUser.profilePic || '')
        }
      } else {
        setFormData({
          name: user.name || '',
          phone: user.phone || '',
          address: user.address || '',
        })
        setImagePreview(user.profilePic || '')
      }
    }

    initialize()
  }, [token, user, navigate, fetchProfile])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError('')
    setSuccess('')
  }

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setRemoveProfilePic(false)
    setImagePreview(URL.createObjectURL(file))
    setError('')
    setSuccess('')
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setRemoveProfilePic(true)
    setImagePreview('')
  }

  const handleCancel = () => {
    setIsEditing(false)
    setSuccess('')
    setError('')
    setImageFile(null)
    setRemoveProfilePic(false)
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
      })
      setImagePreview(user.profilePic || '')
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    const result = await updateProfile({
      ...formData,
      profilePic: imageFile,
      removeProfilePic,
    })

    if (result.success) {
      setSuccess(result.message || 'Profile updated successfully.')
      setIsEditing(false)
      setImageFile(null)
      setRemoveProfilePic(false)
      if (result.user) {
        setImagePreview(result.user.profilePic || '')
      }
    } else {
      setError(result.message || 'Unable to update profile.')
    }
    setLoading(false)
  }

  const handleDelete = async () => {
    const confirmed = window.confirm(
      'This action will permanently delete your account. Are you sure?',
    )
    if (!confirmed) return

    setLoading(true)
    setError('')
    const result = await deleteAccount()
    setLoading(false)
    if (!result.success) {
      setError(result.message || 'Unable to delete account.')
    }
  }

  if (!token) return null

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="loader" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {user.role !== 'seller' && <Navbar />}

      <main className="flex-1 py-12 sm:py-16">
        <div className="container-luxury max-w-3xl">
          <header className="mb-8">
            <p className="mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
              Account Settings
            </p>
            <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
              Personal profile
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Manage your identity, contact details, and profile photo.
            </p>
          </header>

          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)]">
            {/* Profile Hero Strip */}
            <div className="flex flex-col items-start justify-between gap-6 border-b border-border/80 bg-muted/40 p-7 sm:flex-row sm:items-center sm:p-8">
              <div className="flex items-center gap-5">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-primary text-2xl font-serif text-white shadow-sm">
                  {imagePreview ? (
                    <img src={imagePreview} alt={user.name} className="h-full w-full object-cover" />
                  ) : (
                    <span>{user.name?.charAt(0).toUpperCase() || 'U'}</span>
                  )}
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-normal text-foreground">{user.name}</h2>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge variant="primary" className="capitalize">
                      {user.role}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Member since{' '}
                      {new Date(user.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              </div>

              {!isEditing && (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  <Pencil className="h-4 w-4" />
                  Edit profile
                </Button>
              )}
            </div>

            <div className="p-7 sm:p-8">
              {error && (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}
              {success && (
                <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  {success}
                </div>
              )}

              {isEditing ? (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="profile-name" className="mb-2 block text-xs font-medium text-foreground">
                        Full Name
                      </label>
                      <Input
                        id="profile-name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-phone" className="mb-2 block text-xs font-medium text-foreground">
                        Phone Number
                      </label>
                      <Input
                        id="profile-phone"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="profile-address" className="mb-2 block text-xs font-medium text-foreground">
                      Address
                    </label>
                    <Input
                      id="profile-address"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="City, State"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-foreground">
                      Profile Photo
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition hover:bg-muted">
                        <Upload className="h-3.5 w-3.5" />
                        Upload photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="sr-only"
                        />
                      </label>
                      {(imagePreview || user.profilePic) && (
                        <Button type="button" variant="ghost" size="sm" onClick={handleRemoveImage}>
                          Remove photo
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-border/80 pt-6">
                    <Button type="submit" disabled={loading}>
                      <Check className="h-4 w-4" />
                      {loading ? 'Saving...' : 'Save changes'}
                    </Button>
                    <Button type="button" variant="outline" onClick={handleCancel} disabled={loading}>
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                  </div>

                  <div className="mt-8 rounded-2xl border border-red-200/80 bg-red-50/50 p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-sm font-semibold text-red-900">Danger zone</p>
                        <p className="text-xs text-red-700/80">
                          Permanently delete your account and associated profile data.
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={handleDelete}
                        disabled={loading}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete account
                      </Button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    { icon: User, label: 'Full Name', value: user.name },
                    { icon: Mail, label: 'Email Address', value: user.email },
                    { icon: Phone, label: 'Phone', value: user.phone || 'Not provided' },
                    { icon: MapPin, label: 'Address', value: user.address || 'Not provided' },
                  ].map((item) => {
                    const Icon = item.icon
                    return (
                      <div
                        key={item.label}
                        className="flex items-start gap-3.5 rounded-2xl border border-border/70 bg-background p-4"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
                            {item.label}
                          </p>
                          <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                            {item.value}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {user.role !== 'seller' && <Footer />}
    </div>
  )
}

export default Profile
