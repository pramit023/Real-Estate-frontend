import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { MessageSquare, Calendar, Phone, Mail, CheckCircle2 } from 'lucide-react'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const SellerInquiries = ({ onOpenMessages }) => {
  const { token } = useAuth()
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedInquiry, setSelectedInquiry] = useState(null)

  useEffect(() => {
    const loadInquiries = async () => {
      if (!token) return
      setLoading(true)
      setError('')
      try {
        const res = await axios.get(`${API_URL}/api/seller/inquiries`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const list = res.data.inquiries || []
        setInquiries(list)
        if (list.length > 0) setSelectedInquiry(list[0])
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load inquiries.')
      } finally {
        setLoading(false)
      }
    }
    loadInquiries()
  }, [token])

  const handleMarkAsRead = async (inquiryId) => {
    try {
      await axios.patch(
        `${API_URL}/api/seller/inquiries/${inquiryId}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      )
      setInquiries((prev) =>
        prev.map((inq) => (inq._id === inquiryId ? { ...inq, isRead: true } : inq)),
      )
      if (selectedInquiry?._id === inquiryId) {
        setSelectedInquiry((prev) => ({ ...prev, isRead: true }))
      }
    } catch (err) {
      console.error('Error marking inquiry as read:', err)
    }
  }

  const handleContactBuyer = async () => {
    if (!selectedInquiry) return
    try {
      await axios.post(
        `${API_URL}/api/chat/start`,
        {
          propertyId: selectedInquiry.property?._id,
          buyerId: selectedInquiry.buyer?._id,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      )
      onOpenMessages?.()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to start buyer chat.')
    }
  }

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price || 0)

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="loader" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
          Buyer Leads
        </p>
        <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
          Inquiries
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Review inquiries sent by prospective buyers and open a direct conversation.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {inquiries.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <MessageSquare className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
          <h2 className="font-serif text-2xl font-normal text-foreground">No inquiries yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Buyer questions about your published properties will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {inquiries.map((inquiry) => {
              const active = selectedInquiry?._id === inquiry._id
              return (
                <button
                  key={inquiry._id}
                  type="button"
                  onClick={() => {
                    setSelectedInquiry(inquiry)
                    if (!inquiry.isRead) handleMarkAsRead(inquiry._id)
                  }}
                  className={cn(
                    'w-full rounded-2xl border p-5 text-left transition',
                    active
                      ? 'border-primary bg-primary-light/45 shadow-sm'
                      : 'border-border bg-card hover:border-foreground/20',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-foreground">
                        {inquiry.buyer?.name || 'Buyer'}
                      </h3>
                      <p className="truncate text-xs font-medium text-primary">
                        {inquiry.property?.title}
                      </p>
                    </div>
                    <Badge variant={inquiry.isRead ? 'default' : 'primary'}>
                      {inquiry.isRead ? 'Read' : 'New'}
                    </Badge>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                    &ldquo;{inquiry.message}&rdquo;
                  </p>
                  <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(inquiry.createdAt)}
                  </p>
                </button>
              )
            })}
          </div>

          <div className="lg:col-span-5">
            {selectedInquiry ? (
              <div className="sticky top-24 rounded-2xl border border-border bg-card p-6 shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)]">
                <h2 className="mb-5 font-serif text-2xl font-normal text-foreground">
                  Inquiry details
                </h2>

                <div className="space-y-5">
                  <div className="rounded-xl bg-background p-4">
                    <p className="mb-1 text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
                      Buyer
                    </p>
                    <p className="font-semibold text-foreground">{selectedInquiry.buyer?.name}</p>
                    <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                      <p className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5" /> {selectedInquiry.buyer?.email}
                      </p>
                      {selectedInquiry.buyer?.phone && (
                        <p className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5" /> {selectedInquiry.buyer?.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl bg-background p-4">
                    <p className="mb-1 text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
                      Property
                    </p>
                    <p className="font-semibold text-foreground">{selectedInquiry.property?.title}</p>
                    <p className="mt-1 text-sm font-medium text-primary">
                      {formatPrice(selectedInquiry.property?.price)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {selectedInquiry.property?.city}
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
                      Message
                    </p>
                    <div className="rounded-xl border border-border bg-background p-4 text-sm italic text-foreground">
                      &ldquo;{selectedInquiry.message}&rdquo;
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-2">
                    {!selectedInquiry.isRead && (
                      <Button
                        variant="outline"
                        onClick={() => handleMarkAsRead(selectedInquiry._id)}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Mark as read
                      </Button>
                    )}
                    <Button variant="primary" onClick={handleContactBuyer}>
                      <MessageSquare className="h-4 w-4" />
                      Open direct chat
                    </Button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}

export default SellerInquiries
