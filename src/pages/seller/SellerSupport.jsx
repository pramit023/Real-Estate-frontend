import React, { useState } from 'react'
import axios from 'axios'
import { Send, LifeBuoy, Clock } from 'lucide-react'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input, Textarea } from '@/components/ui/input'

const SellerSupport = () => {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    message: '',
  })
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setNotice('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setNotice('')
    try {
      const res = await axios.post(`${API_URL}/api/contact`, {
        ...formData,
        role: 'seller',
      })
      setNoticeType('success')
      setNotice(res.data.message || 'Your support request has been sent.')
      setFormData((prev) => ({ ...prev, message: '' }))
    } catch (err) {
      setNoticeType('error')
      setNotice(err.response?.data?.message || 'Unable to send support request.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
          Seller Desk
        </p>
        <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
          Support
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Message our administration team for approval updates or listing assistance.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-span-8"
        >
          {notice && (
            <div
              className={`rounded-xl border px-4 py-3 text-sm ${
                noticeType === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {notice}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-foreground">Name</label>
              <Input name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-foreground">Email</label>
              <Input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground">Phone</label>
            <Input name="phone" value={formData.phone} onChange={handleChange} />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground">Message</label>
            <Textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
              rows={6}
              placeholder="Tell us what you need help with..."
            />
          </div>

          <Button type="submit" disabled={loading}>
            <Send className="h-4 w-4" />
            {loading ? 'Sending...' : 'Send support request'}
          </Button>
        </form>

        <aside className="h-fit space-y-4 rounded-2xl border border-border bg-card p-6 lg:col-span-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
            <LifeBuoy className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-xl font-normal text-foreground">Seller Help</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Use this desk for verification questions, listing moderation reviews, and buyer
            communication support.
          </p>
          <div className="flex items-center gap-2 rounded-xl bg-background px-3.5 py-3 text-xs font-medium text-foreground">
            <Clock className="h-4 w-4 text-primary" />
            Typical response: under 24 hours
          </div>
        </aside>
      </div>
    </div>
  )
}

export default SellerSupport
