import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import {
  Heart,
  MessageSquare,
  Search,
  User,
  ArrowRight,
  Compass,
  Building2,
} from 'lucide-react'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'
import Navbar from '@/components/common/Navbar'
import Footer from '@/components/common/Footer'
import PropertyCard from '@/components/common/PropertyCard'
import { Button } from '@/components/ui/button'
import { FadeIn } from '@/components/ui/reveal'

const BuyerDashboard = () => {
  const { user, token } = useAuth()
  const [wishlist, setWishlist] = useState([])
  const [chats, setChats] = useState([])
  const [recentProperties, setRecentProperties] = useState([])
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try {
      const [wishRes, chatRes, propRes] = await Promise.allSettled([
        axios.get(`${API_URL}/api/wishlist`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_URL}/api/chat/user`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_URL}/api/property?sort=latest`),
      ])

      if (wishRes.status === 'fulfilled') {
        setWishlist((wishRes.value.data || []).filter((item) => item.property))
      }
      if (chatRes.status === 'fulfilled') {
        setChats(chatRes.value.data?.chats || [])
      }
      if (propRes.status === 'fulfilled') {
        setRecentProperties((propRes.value.data?.properties || []).slice(0, 3))
      }
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    queueMicrotask(loadData)
  }, [loadData])

  const wishlistedIds = wishlist.map((item) => String(item.property._id))

  const handleToggleWishlist = async (propertyId) => {
    const id = String(propertyId)
    const exists = wishlistedIds.includes(id)
    try {
      if (exists) {
        await axios.delete(`${API_URL}/api/wishlist/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setWishlist((prev) => prev.filter((item) => String(item.property._id) !== id))
      } else {
        await axios.post(
          `${API_URL}/api/wishlist/${id}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } },
        )
        loadData()
      }
    } catch {
      console.error('Failed to update wishlist')
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1 py-10 sm:py-14">
        <div className="container-luxury space-y-10">
          {/* Welcome Header */}
          <FadeIn className="flex flex-col justify-between gap-4 border-b border-border/80 pb-8 md:flex-row md:items-end">
            <div>
              <p className="mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
                Buyer Workspace
              </p>
              <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
                Welcome back, {user?.name?.split(' ')[0] || 'Buyer'}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Track your saved residences, seller conversations, and newly listed properties.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link to="/properties">
                <Button>
                  <Search className="h-4 w-4" />
                  Browse properties
                </Button>
              </Link>
              <Link to="/profile">
                <Button variant="outline">
                  <User className="h-4 w-4" />
                  Profile
                </Button>
              </Link>
            </div>
          </FadeIn>

          {/* Summary Metrics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                label: 'Saved Properties',
                value: loading ? '—' : wishlist.length,
                icon: Heart,
                to: '/wishlist',
                action: 'View wishlist',
              },
              {
                label: 'Active Conversations',
                value: loading ? '—' : chats.length,
                icon: MessageSquare,
                to: '/chat-messages',
                action: 'Open messages',
              },
              {
                label: 'Fresh Arrivals',
                value: loading ? '—' : recentProperties.length,
                icon: Compass,
                to: '/properties',
                action: 'Explore catalog',
              },
            ].map((card, idx) => {
              const Icon = card.icon
              return (
                <FadeIn key={card.label} delay={idx * 0.05}>
                  <Link
                    to={card.to}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_14px_32px_-16px_rgba(20,20,19,0.12)]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                        <Icon className="h-5 w-5" strokeWidth={1.7} />
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                    </div>
                    <div className="mt-6">
                      <p className="font-serif text-3xl font-normal text-foreground">{card.value}</p>
                      <p className="mt-1 text-xs font-medium text-muted-foreground">{card.label}</p>
                    </div>
                  </Link>
                </FadeIn>
              )
            })}
          </div>

          {/* Saved Residences Preview */}
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-normal text-foreground">Saved residences</h2>
              <Link to="/wishlist" className="text-sm font-medium text-primary hover:underline">
                View all ({wishlist.length})
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="skeleton-shimmer h-72 rounded-2xl border border-border" />
                ))}
              </div>
            ) : wishlist.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
                <Building2 className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" strokeWidth={1.5} />
                <p className="font-serif text-xl text-foreground">No saved properties yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Tap the heart icon on any listing to curate your shortlist here.
                </p>
                <Link to="/properties" className="mt-5 inline-block">
                  <Button variant="outline" size="sm">
                    Start exploring
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {wishlist.slice(0, 3).map((item) => (
                  <PropertyCard
                    key={item._id}
                    property={item.property}
                    isWishlisted
                    onToggleWishlist={handleToggleWishlist}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Recently Listed */}
          {recentProperties.length > 0 && (
            <section className="space-y-5 border-t border-border/80 pt-10">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-normal text-foreground">
                  Recommended for you
                </h2>
                <Link to="/properties" className="text-sm font-medium text-primary hover:underline">
                  See all listings
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {recentProperties.map((property) => (
                  <PropertyCard
                    key={property._id}
                    property={property}
                    isWishlisted={wishlistedIds.includes(String(property._id))}
                    onToggleWishlist={handleToggleWishlist}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default BuyerDashboard
