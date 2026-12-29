import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { MessageSquare, Calendar } from 'lucide-react'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'

const AdminInquiries = () => {
  const { token } = useAuth()
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadInquiries = async () => {
      if (!token) return
      setLoading(true)
      setError('')
      try {
        const res = await axios.get(`${API_URL}/api/admin/inquiries`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setInquiries(res.data.inquiries || [])
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load inquiries.')
      } finally {
        setLoading(false)
      }
    }
    loadInquiries()
  }, [token])

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
          Communications
        </p>
        <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
          Platform Inquiries
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor buyer-to-seller inquiries across all published listings.
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-border bg-card">
          <div className="loader" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : inquiries.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <MessageSquare className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="font-serif text-xl text-foreground">No inquiries found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inquiry) => (
            <div
              key={inquiry._id}
              className="rounded-2xl border border-border bg-card p-6 shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)]"
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif text-xl font-normal text-foreground">
                    {inquiry.property?.title || 'Property'}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    ID: {inquiry.property?._id?.slice(-8).toUpperCase() || 'N/A'}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(inquiry.createdAt)}
                </span>
              </div>

              <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-background p-4">
                  <p className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
                    Buyer
                  </p>
                  <p className="mt-1 font-medium text-foreground">
                    {inquiry.buyer?.name || 'Unknown'}
                  </p>
                  <p className="text-xs text-muted-foreground">{inquiry.buyer?.email || '—'}</p>
                </div>
                <div className="rounded-xl bg-background p-4">
                  <p className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
                    Seller
                  </p>
                  <p className="mt-1 font-medium text-foreground">
                    {inquiry.seller?.name || 'Unknown'}
                  </p>
                  <p className="text-xs text-muted-foreground">{inquiry.seller?.email || '—'}</p>
                </div>
              </div>

              <div className="rounded-xl border border-border/70 bg-background px-4 py-3 text-sm italic text-foreground">
                &ldquo;{inquiry.message || 'No message provided'}&rdquo;
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminInquiries
