import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import {
  ChevronRight,
  ChevronLeft,
  MapPin,
  Heart,
  BedDouble,
  Bath,
  Maximize2,
  Sofa,
  Building2,
  BadgeCheck,
  MessageSquare,
  X,
  Send,
  Calendar,
  Hash,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'
import Navbar from '@/components/common/Navbar'
import Footer from '@/components/common/Footer'
import PropertyCard from '@/components/common/PropertyCard'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0)

const PropertyDetails = () => {
  const { id } = useParams()
  const { user, token } = useAuth()
  const navigate = useNavigate()

  const [property, setProperty] = useState(null)
  const [similarProperties, setSimilarProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [chatLoading, setChatLoading] = useState(false)

  const [inquiryMessage, setInquiryMessage] = useState('')
  const [inquiryStatus, setInquiryStatus] = useState({
    loading: false,
    success: false,
    error: null,
  })

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true)
        const res = await axios.get(`${API_URL}/api/property/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
        setProperty(res.data.property)
        setSimilarProperties(res.data.similarProperties || [])

        if (user && user.role === 'buyer' && token) {
          const wishlistRes = await axios.get(`${API_URL}/api/wishlist`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          const found = (wishlistRes.data || []).some((item) => item.property?._id === id)
          setIsInWishlist(found)
        }
        setError(null)
      } catch {
        setError('Unable to load property details.')
      } finally {
        setLoading(false)
      }
    }

    fetchDetails()
  }, [id, token, user])

  const handleWishlistToggle = async () => {
    if (!user) return navigate('/login')
    try {
      if (isInWishlist) {
        await axios.delete(`${API_URL}/api/wishlist/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setIsInWishlist(false)
      } else {
        await axios.post(
          `${API_URL}/api/wishlist/${id}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } },
        )
        setIsInWishlist(true)
      }
    } catch {
      console.error('Wishlist update failed')
    }
  }

  const handleInquirySubmit = async (e) => {
    e.preventDefault()
    if (!user) return navigate('/login')
    if (user.role !== 'buyer') return
    if (!inquiryMessage.trim()) {
      setInquiryStatus({ loading: false, success: false, error: 'Please enter a message.' })
      return
    }

    setInquiryStatus({ loading: true, success: false, error: null })
    try {
      await axios.post(
        `${API_URL}/api/inquiries`,
        { propertyId: id, message: inquiryMessage.trim() },
        { headers: { Authorization: `Bearer ${token}` } },
      )
      setInquiryStatus({ loading: false, success: true, error: null })
      setInquiryMessage('')
      setTimeout(() => {
        setInquiryStatus({ loading: false, success: false, error: null })
      }, 4000)
    } catch (err) {
      setInquiryStatus({
        loading: false,
        success: false,
        error: err.response?.data?.message || 'Failed to send inquiry. Please try again.',
      })
    }
  }

  const handleChatStart = async () => {
    if (!user) return navigate('/login')
    if (user.role !== 'buyer') {
      alert('Only buyers can start chats with sellers.')
      return
    }
    try {
      setChatLoading(true)
      const res = await axios.post(
        `${API_URL}/api/chat/start`,
        {
          propertyId: id,
          sellerId: property.seller._id,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      )
      const chat = res.data.chat
      await axios.post(
        `${API_URL}/api/chat/send`,
        {
          chatId: chat._id,
          text: `(Context: Interested in property "${property.title}")`,
          image: property.images?.[0],
        },
        { headers: { Authorization: `Bearer ${token}` } },
      )
      navigate('/chat-messages', { state: { chat } })
    } catch (err) {
      console.error('Error starting chat', err)
      alert('Failed to start chat. Please try again later.')
    } finally {
      setChatLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <div className="loader" />
        </div>
      </div>
    )
  }

  if (error || !property) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Navbar />
        <div className="container-luxury flex flex-1 flex-col items-center justify-center py-20 text-center">
          <h1 className="font-serif text-3xl text-foreground">Property not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {error || 'This listing may have been removed.'}
          </p>
          <Link to="/properties" className="mt-6">
            <Button variant="outline">Back to properties</Button>
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  const images = property.images || []
  const isRent = property.status?.toLowerCase() === 'rent'
  const baths = property.bathrooms || Math.max(1, (parseInt(property.bhk, 10) || 1) - 1)
  const amenitiesList = property.amenities?.length
    ? property.amenities
    : ['Parking', '24/7 Security', 'Water Supply', 'Power Backup']

  const openLightbox = (index) => setLightboxIndex(index)
  const closeLightbox = () => setLightboxIndex(null)
  const nextImage = () => setLightboxIndex((prev) => (prev + 1) % images.length)
  const prevImage = () => setLightboxIndex((prev) => (prev - 1 + images.length) % images.length)

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1 py-8 sm:py-12">
        <div className="container-luxury">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link to="/" className="transition hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to="/properties" className="transition hover:text-foreground">
              Properties
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="truncate font-medium text-foreground">{property.title}</span>
          </nav>

          {/* Editorial Gallery */}
          {images.length > 0 ? (
            <div className="mb-10 overflow-hidden rounded-3xl border border-border bg-card">
              <div
                className={cn(
                  'grid gap-1.5 p-1.5',
                  images.length > 1
                    ? 'grid-cols-1 md:grid-cols-4 md:grid-rows-2 md:h-[460px]'
                    : 'grid-cols-1 h-[380px] sm:h-[460px]',
                )}
              >
                <button
                  type="button"
                  onClick={() => openLightbox(0)}
                  className={cn(
                    'group relative overflow-hidden rounded-2xl bg-muted text-left',
                    images.length > 1 ? 'aspect-[16/10] md:col-span-2 md:row-span-2 md:aspect-auto' : 'h-full w-full',
                  )}
                >
                  <img
                    src={images[0]}
                    alt={property.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>

                {images.slice(1, 5).map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => openLightbox(idx + 1)}
                    className="group relative hidden overflow-hidden rounded-2xl bg-muted md:block"
                  >
                    <img
                      src={img}
                      alt={`${property.title} view ${idx + 2}`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                    {idx === 3 && images.length > 5 && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-lg font-medium text-white backdrop-blur-[2px]">
                        +{images.length - 5} more
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto px-3 pb-3 md:hidden">
                  {images.slice(1).map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => openLightbox(idx + 1)}
                      className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-muted"
                    >
                      <img src={img} alt={`Preview ${idx + 2}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="mb-10 flex h-[320px] items-center justify-center rounded-3xl border border-border bg-muted text-muted-foreground">
              <Building2 className="h-16 w-16 opacity-30" strokeWidth={1.25} />
            </div>
          )}

          {/* Main 2-Column Layout */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Info Column */}
            <div className="space-y-8 lg:col-span-8">
              <div className="flex flex-col justify-between gap-4 border-b border-border/80 pb-8 sm:flex-row sm:items-start">
                <div>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <Badge variant="primary" className="uppercase tracking-wider">
                      {property.propertyType}
                    </Badge>
                    <Badge variant="default" className="uppercase tracking-wider">
                      For {property.status}
                    </Badge>
                    {property.isVerified !== false && (
                      <Badge variant="success" className="uppercase tracking-wider">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Verified
                      </Badge>
                    )}
                  </div>

                  <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
                    {property.title}
                  </h1>
                  <p className="mt-2.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 text-primary" />
                    {[property.area, property.city, property.pincode, 'India']
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>

                {(!user || user.role === 'buyer') && (
                  <Button
                    variant="outline"
                    onClick={handleWishlistToggle}
                    className={cn(isInWishlist && 'border-red-200 bg-red-50 text-red-600')}
                  >
                    <Heart className={cn('h-4 w-4', isInWishlist && 'fill-current')} />
                    {isInWishlist ? 'Saved' : 'Save'}
                  </Button>
                )}
              </div>

              {/* Specs Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                {[
                  { label: 'Bedrooms', value: property.bhk || '—', icon: BedDouble },
                  { label: 'Bathrooms', value: baths, icon: Bath },
                  { label: 'Area Size', value: `${property.areaSize || '—'} sqft`, icon: Maximize2 },
                  { label: 'Furnishing', value: property.furnishing || 'N/A', icon: Sofa },
                  { label: 'Category', value: property.propertyType, icon: Building2 },
                ].map((stat) => {
                  const Icon = stat.icon
                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-border bg-card p-4 text-center"
                    >
                      <Icon className="mx-auto mb-2 h-4.5 w-4.5 text-primary" strokeWidth={1.7} />
                      <p className="truncate text-sm font-semibold capitalize text-foreground">
                        {stat.value}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{stat.label}</p>
                    </div>
                  )
                })}
              </div>

              {/* Description */}
              <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                <h2 className="font-serif text-2xl font-normal text-foreground">About this residence</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {property.description || 'No description available for this property.'}
                </p>
              </section>

              {/* Amenities */}
              <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                <h2 className="font-serif text-2xl font-normal text-foreground">
                  Features & Amenities
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {amenitiesList.map((amenity, idx) => (
                    <div
                      key={`${amenity}-${idx}`}
                      className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-background px-4 py-3 text-sm text-foreground"
                    >
                      <BadgeCheck className="h-4 w-4 shrink-0 text-primary" />
                      <span className="truncate">{amenity}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Metadata */}
              <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                <h2 className="font-serif text-2xl font-normal text-foreground">Property Record</h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    {
                      label: 'Reference ID',
                      value: property._id.slice(-8).toUpperCase(),
                      icon: Hash,
                    },
                    {
                      label: 'Published On',
                      value: new Date(property.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      }),
                      icon: Calendar,
                    },
                    {
                      label: 'Property Type',
                      value: property.propertyType,
                      icon: Building2,
                    },
                    {
                      label: 'Availability',
                      value: `For ${property.status}`,
                      icon: BadgeCheck,
                    },
                  ].map((item) => {
                    const Icon = item.icon
                    return (
                      <div
                        key={item.label}
                        className="flex items-center justify-between rounded-xl bg-background px-4 py-3.5 text-sm"
                      >
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <Icon className="h-4 w-4" />
                          {item.label}
                        </span>
                        <span className="font-medium capitalize text-foreground">{item.value}</span>
                      </div>
                    )
                  })}
                </div>
              </section>
            </div>

            {/* Sticky Sidebar */}
            <aside className="space-y-5 lg:col-span-4">
              <div className="sticky top-24 space-y-5">
                {/* Price Card */}
                <div className="rounded-2xl bg-foreground p-6 text-background shadow-[0_18px_40px_-20px_rgba(20,20,19,0.4)]">
                  <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-white/55">
                    {isRent ? 'Monthly Rental' : 'Guide Price'}
                  </p>
                  <p className="mt-2 font-serif text-4xl font-normal tracking-tight text-white">
                    {formatCurrency(property.price)}
                    {isRent && <span className="ml-1 font-sans text-sm text-white/65">/month</span>}
                  </p>

                  {isRent && (
                    <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs">
                      <div className="flex justify-between text-white/75">
                        <span>Security Deposit</span>
                        <span className="font-medium text-white">
                          {formatCurrency(property.securityDeposit || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between text-white/75">
                        <span>Maintenance</span>
                        <span className="font-medium text-white">
                          {formatCurrency(property.maintenance || 0)}/mo
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs text-primary-light">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Available for {isRent ? 'Rent' : 'Sale'}
                  </div>
                </div>

                {/* Seller & Inquiry Card */}
                <div className="rounded-2xl border border-border bg-card p-6">
                  <div className="flex items-center gap-3.5 border-b border-border/80 pb-5">
                    <img
                      src={
                        property.seller?.profilePic ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(property.seller?.name || 'Seller')}&background=0f766e&color=fff`
                      }
                      alt={property.seller?.name || 'Seller'}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <h3 className="truncate font-serif text-xl font-normal text-foreground">
                        {property.seller?.name || 'Verified Seller'}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-primary">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Approved Property Owner
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <Button
                      variant="primary"
                      className="w-full"
                      onClick={handleChatStart}
                      disabled={chatLoading}
                    >
                      <MessageSquare className="h-4 w-4" />
                      {chatLoading ? 'Opening chat...' : 'Chat with Seller'}
                    </Button>
                  </div>

                  <div className="mt-6 border-t border-border/80 pt-5">
                    <h4 className="mb-3 text-xs font-semibold tracking-[0.14em] uppercase text-muted-foreground">
                      Send an Inquiry
                    </h4>

                    {user?.role === 'buyer' ? (
                      <form onSubmit={handleInquirySubmit} className="space-y-3">
                        {inquiryStatus.error && (
                          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                            {inquiryStatus.error}
                          </div>
                        )}
                        {inquiryStatus.success && (
                          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700">
                            Inquiry sent to the seller successfully.
                          </div>
                        )}
                        <Textarea
                          placeholder="Ask about availability, viewing times, or floor plans..."
                          value={inquiryMessage}
                          onChange={(e) => setInquiryMessage(e.target.value)}
                          rows={4}
                          required
                          disabled={inquiryStatus.loading}
                        />
                        <Button
                          type="submit"
                          className="w-full"
                          disabled={inquiryStatus.loading || !inquiryMessage.trim()}
                        >
                          <Send className="h-4 w-4" />
                          {inquiryStatus.loading ? 'Sending...' : 'Submit Inquiry'}
                        </Button>
                      </form>
                    ) : (
                      <div className="rounded-xl border border-border/70 bg-background p-4 text-center">
                        <p className="text-xs text-muted-foreground">
                          {user
                            ? 'Switch to a buyer account to send inquiries.'
                            : 'Sign in as a buyer to contact the seller directly.'}
                        </p>
                        {!user && (
                          <Link to="/login" className="mt-3 inline-block">
                            <Button variant="outline" size="sm">
                              Sign in
                            </Button>
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Similar Properties */}
          {similarProperties.length > 0 && (
            <section className="mt-20 border-t border-border/80 pt-14">
              <div className="mb-8 flex items-end justify-between gap-4">
                <div>
                  <p className="mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
                    Continue Exploring
                  </p>
                  <h2 className="font-serif text-3xl font-normal text-foreground">
                    Similar residences in {property.city}
                  </h2>
                </div>
                <Link to="/properties" className="hidden sm:inline-block">
                  <Button variant="outline" size="sm">
                    View all
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {similarProperties.slice(0, 3).map((item) => (
                  <PropertyCard key={item._id} property={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close gallery"
              className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              className="relative flex max-h-[85vh] max-w-5xl items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={images[lightboxIndex]}
                alt={`${property.title} enlarged`}
                className="max-h-[82vh] rounded-xl object-contain"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevImage}
                    aria-label="Previous image"
                    className="absolute left-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/75"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextImage}
                    aria-label="Next image"
                    className="absolute right-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/75"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
              <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium text-white">
                {lightboxIndex + 1} / {images.length}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  )
}

export default PropertyDetails
