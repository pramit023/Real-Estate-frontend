import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { CheckCircle2, Trash2, MapPin, Building2 } from 'lucide-react'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

const AdminProperties = () => {
  const { token } = useAuth()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [actionIds, setActionIds] = useState([])

  useEffect(() => {
    const loadProperties = async () => {
      if (!token) return
      setLoading(true)
      setError('')
      try {
        const res = await axios.get(`${API_URL}/api/admin/properties`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setProperties(res.data.properties || [])
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load properties.')
      } finally {
        setLoading(false)
      }
    }
    loadProperties()
  }, [token])

  const handleApprove = async (propertyId) => {
    if (!window.confirm('Approve this property listing?')) return
    setActionIds((prev) => [...prev, propertyId])
    try {
      await axios.patch(
        `${API_URL}/api/admin/properties/${propertyId}/verify`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      )
      setProperties((prev) => prev.filter((p) => p._id !== propertyId))
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to approve property.')
    } finally {
      setActionIds((prev) => prev.filter((id) => id !== propertyId))
    }
  }

  const handleDelete = async (propertyId) => {
    if (!window.confirm('Delete this property permanently?')) return
    setActionIds((prev) => [...prev, propertyId])
    try {
      await axios.delete(`${API_URL}/api/admin/properties/${propertyId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setProperties((prev) => prev.filter((p) => p._id !== propertyId))
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete property.')
    } finally {
      setActionIds((prev) => prev.filter((id) => id !== propertyId))
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
          Quality Control
        </p>
        <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
          Property Moderation
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Verify new submissions before they appear on the public marketplace.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-border bg-card">
          <div className="loader" />
        </div>
      ) : properties.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-emerald-600/60" />
          <h2 className="font-serif text-2xl font-normal text-foreground">Queue is empty</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            All submitted property listings have been reviewed.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {properties.map((property) => (
            <article
              key={property._id}
              className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)]"
            >
              {property.images?.[0] ? (
                <img
                  src={property.images[0]}
                  alt={property.title}
                  className="aspect-[16/9] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/9] w-full items-center justify-center bg-muted text-muted-foreground">
                  <Building2 className="h-10 w-10 opacity-35" />
                </div>
              )}

              <div className="p-6">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-serif text-2xl font-normal text-foreground">
                      {property.title}
                    </h2>
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" />
                      {property.city}, {property.pincode}
                    </p>
                  </div>
                  <Badge variant="warning">Pending</Badge>
                </div>

                <div className="my-5 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-background p-3.5">
                    <p className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">
                      Price
                    </p>
                    <p className="mt-1 font-semibold text-foreground">
                      {formatCurrency(property.price)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-background p-3.5">
                    <p className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">
                      Type
                    </p>
                    <p className="mt-1 font-semibold capitalize text-foreground">
                      {property.propertyType}
                    </p>
                  </div>
                  <div className="rounded-xl bg-background p-3.5">
                    <p className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">
                      Area
                    </p>
                    <p className="mt-1 font-semibold text-foreground">
                      {property.areaSize || '—'} sq ft
                    </p>
                  </div>
                  <div className="rounded-xl bg-background p-3.5">
                    <p className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">
                      Seller
                    </p>
                    <p className="mt-1 truncate font-semibold text-foreground">
                      {property.seller?.name || 'Unknown'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <Button
                    variant="primary"
                    className="flex-1"
                    onClick={() => handleApprove(property._id)}
                    disabled={actionIds.includes(property._id)}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {actionIds.includes(property._id) ? 'Approving...' : 'Approve'}
                  </Button>
                  <Button
                    variant="outline"
                    className="border-red-200 text-red-600 hover:bg-red-50"
                    onClick={() => handleDelete(property._id)}
                    disabled={actionIds.includes(property._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminProperties
