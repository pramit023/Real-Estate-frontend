import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Mail, CheckCircle2, Calendar } from 'lucide-react'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const getInitials = (name) => {
  if (!name) return 'S'
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((item) => item[0].toUpperCase())
    .join('')
}

const formatDate = (value) => {
  if (!value) return 'Unknown'
  return new Date(value).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const SellerRequest = () => {
  const { token } = useAuth()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [approvingIds, setApprovingIds] = useState([])

  useEffect(() => {
    const loadRequests = async () => {
      if (!token) return
      setLoading(true)
      setError('')
      try {
        const res = await axios.get(`${API_URL}/api/admin/pending-sellers`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setRequests(res.data.pendingSellers || [])
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load seller requests.')
      } finally {
        setLoading(false)
      }
    }
    loadRequests()
  }, [token])

  const handleApprove = async (sellerId) => {
    if (!window.confirm('Approve this seller request?')) return
    setApprovingIds((prev) => [...prev, sellerId])
    try {
      await axios.patch(
        `${API_URL}/api/admin/verify-seller/${sellerId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      )
      setRequests((prev) => prev.filter((request) => request._id !== sellerId))
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to approve seller request.')
    } finally {
      setApprovingIds((prev) => prev.filter((id) => id !== sellerId))
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
          Approvals
        </p>
        <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
          Seller Verification
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review and approve new seller accounts before they publish listings.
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
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-emerald-600/60" />
          <h2 className="font-serif text-2xl font-normal text-foreground">All caught up</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            There are no pending seller approval requests right now.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {requests.map((request) => (
            <div
              key={request._id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-light font-semibold text-primary">
                      {getInitials(request.name)}
                    </div>
                    <div>
                      <h2 className="font-semibold text-foreground">{request.name}</h2>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {formatDate(request.createdAt)}
                      </p>
                    </div>
                  </div>
                  <Badge variant="warning">Pending</Badge>
                </div>

                <div className="mt-5 flex items-center gap-2 rounded-xl bg-background px-3.5 py-2.5 text-xs text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="truncate">{request.email}</span>
                </div>
              </div>

              <Button
                variant="primary"
                className="mt-5 w-full"
                onClick={() => handleApprove(request._id)}
                disabled={approvingIds.includes(request._id)}
              >
                <CheckCircle2 className="h-4 w-4" />
                {approvingIds.includes(request._id) ? 'Approving...' : 'Approve seller'}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default SellerRequest
