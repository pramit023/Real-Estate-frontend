import React, { useState } from 'react'
import axios from 'axios'
import { CheckCircle2, Mail, MapPin, Phone, Clock, Send } from 'lucide-react'
import API_URL from '../../../config'
import Navbar from '@/components/common/Navbar'
import Footer from '@/components/common/Footer'
import { useAuth } from '@/context/AuthContext'
import { Input, Textarea } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { FadeIn } from '@/components/ui/reveal'

const ContactUs = () => {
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
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
    setNotice('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setNotice('')

    try {
      const res = await axios.post(`${API_URL}/api/contact`, {
        ...formData,
        role: user?.role === 'seller' ? 'seller' : 'buyer',
      })

      setNoticeType('success')
      setNotice(res.data.message || 'Your message has been received by our advisory team.')
      setFormData((prev) => ({ ...prev, message: '' }))
    } catch (err) {
      setNoticeType('error')
      setNotice(err.response?.data?.message || 'Unable to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1 py-14 sm:py-20">
        <div className="container-luxury">
          <FadeIn className="mx-auto mb-14 max-w-2xl text-center">
            <p className="mb-3 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
              Concierge & Support
            </p>
            <h1 className="font-serif text-4xl font-normal tracking-tight text-foreground sm:text-5xl text-balance">
              Get in touch with our team
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Have a question about a listing, seller verification, or platform support? Send us a
              note and an advisor will respond shortly.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Contact Info Sidebar */}
            <FadeIn className="flex flex-col gap-5 lg:col-span-4">
              <div className="rounded-2xl border border-border bg-card p-7">
                <h2 className="font-serif text-2xl font-normal text-foreground">Direct Channels</h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Reach our team through any of the channels below.
                </p>

                <div className="mt-7 space-y-5">
                  {[
                    { icon: Mail, label: 'Email', value: 'support@realestate.com' },
                    { icon: Phone, label: 'Telephone', value: '+91 12345 67890' },
                    { icon: MapPin, label: 'Studio', value: '123 Architectural Hub, Mumbai, India' },
                    { icon: Clock, label: 'Response Window', value: 'Typically under 24 hours' },
                  ].map((item) => {
                    const Icon = item.icon
                    return (
                      <div key={item.label} className="flex items-start gap-3.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                          <Icon className="h-4.5 w-4.5" strokeWidth={1.7} />
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
                            {item.label}
                          </p>
                          <p className="mt-0.5 text-sm font-medium text-foreground">{item.value}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="rounded-2xl bg-foreground p-7 text-background">
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-primary-light">
                  Seller Onboarding
                </p>
                <h3 className="mt-2 font-serif text-xl font-normal text-white">
                  Pending verification?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">
                  Our moderation desk reviews new seller requests daily to protect marketplace trust.
                </p>
              </div>
            </FadeIn>

            {/* Form Card */}
            <FadeIn delay={0.08} className="lg:col-span-8">
              <div className="rounded-2xl border border-border bg-card p-7 sm:p-10 shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)]">
                {notice && noticeType === 'success' ? (
                  <div className="flex flex-col items-center py-12 text-center">
                    <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <h2 className="font-serif text-3xl font-normal text-foreground">Message received</h2>
                    <p className="mt-2 max-w-md text-sm text-muted-foreground">{notice}</p>
                    <Button variant="outline" className="mt-7" onClick={() => setNotice('')}>
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {notice && noticeType === 'error' && (
                      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {notice}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-name" className="mb-2 block text-xs font-medium text-foreground">
                          Full Name
                        </label>
                        <Input
                          id="contact-name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Your name"
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-email" className="mb-2 block text-xs font-medium text-foreground">
                          Email Address
                        </label>
                        <Input
                          id="contact-email"
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="you@example.com"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-phone" className="mb-2 block text-xs font-medium text-foreground">
                        Phone Number <span className="text-muted-foreground">(optional)</span>
                      </label>
                      <Input
                        id="contact-phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="mb-2 block text-xs font-medium text-foreground">
                        Message
                      </label>
                      <Textarea
                        id="contact-message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        rows={6}
                        required
                        placeholder="Tell us how we can assist you..."
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-2">
                      <p className="text-xs text-muted-foreground">
                        We respect your privacy and never share your contact details.
                      </p>
                      <Button type="submit" disabled={loading} size="lg" className="px-7 text-sm">
                        <Send className="h-4 w-4" />
                        {loading ? 'Sending...' : 'Send message'}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </FadeIn>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default ContactUs
