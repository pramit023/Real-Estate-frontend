import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Mail, Phone, Clock, Inbox } from 'lucide-react'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'
import { Badge } from '@/components/ui/badge'

const AdminContact = () => {
  const { token } = useAuth()
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadContacts = async () => {
      if (!token) return
      setLoading(true)
      setError('')
      try {
        const res = await axios.get(`${API_URL}/api/contact`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setContacts(res.data.contacts || [])
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load contact requests.')
      } finally {
        setLoading(false)
      }
    }
    loadContacts()
  }, [token])

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown'
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
          Inbox
        </p>
        <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
          Contact Requests
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Messages submitted via Contact Us and Seller Support ({contacts.length}).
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
      ) : contacts.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <Inbox className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="font-serif text-xl text-foreground">No messages yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {contacts.map((contact) => (
            <div
              key={contact._id}
              className="rounded-2xl border border-border bg-card p-6 shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)]"
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light font-semibold text-primary">
                    {contact.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground">
                        {contact.name || 'Anonymous'}
                      </h3>
                      <Badge variant="default" className="uppercase text-[10px]">
                        {contact.role || 'user'}
                      </Badge>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5" /> {contact.email}
                      </span>
                      {contact.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" /> {contact.phone}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDate(contact.createdAt)}
                </span>
              </div>

              <div className="rounded-xl bg-background px-4 py-3.5 text-sm leading-relaxed text-foreground">
                {contact.message || 'No message provided.'}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminContact
