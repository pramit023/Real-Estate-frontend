import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { Heart, Trash2, ArrowRight } from 'lucide-react'
import API_URL from '../../../config'
import Navbar from '@/components/common/Navbar'
import Footer from '@/components/common/Footer'
import PropertyCard from '@/components/common/PropertyCard'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'

const Wishlist = () => {
  const { token } = useAuth()
  const [wishlist, setWishlist] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchWishlist = useCallback(async () => {
    if (!token) return
    try {
      setLoading(true)
      const res = await axios.get(`${API_URL}/api/wishlist`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setWishlist((res.data || []).filter((item) => item.property))
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your saved properties.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    queueMicrotask(fetchWishlist)
  }, [fetchWishlist])

  const handleRemove = async (propertyId) => {
    try {
      await axios.delete(`${API_URL}/api/wishlist/${propertyId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setWishlist((prev) =>
        prev.filter((item) => String(item.property._id) !== String(propertyId)),
      )
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to remove property from wishlist.')
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1 py-12 sm:py-16">
        <div className="container-luxury">
          <header className="mb-10 flex flex-col justify-between gap-4 border-b border-border/80 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
                Personal Collection
              </p>
              <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
                Saved properties
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Residences you&apos;ve shortlisted for closer comparison and viewing.
              </p>
            </div>
            <Link to="/properties">
              <Button variant="outline">
                Explore more
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </header>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton-shimmer h-80 rounded-2xl border border-border" />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center text-sm text-red-700">
              {error}
            </div>
          ) : wishlist.length === 0 ? (
            <section className="rounded-3xl border border-border bg-card px-6 py-20 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary">
                <Heart className="h-6 w-6" strokeWidth={1.6} />
              </div>
              <h2 className="font-serif text-2xl font-normal text-foreground">
                Your shortlist is empty
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                Start browsing curated listings and tap the heart icon to save favorites here.
              </p>
              <Link to="/properties" className="mt-7 inline-block">
                <Button>Browse properties</Button>
              </Link>
            </section>
          ) : (
            <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {wishlist.map((item) => (
                <PropertyCard
                  key={item._id}
                  property={item.property}
                  isWishlisted
                  onToggleWishlist={handleRemove}
                  renderActions={(property) => (
                    <button
                      type="button"
                      onClick={() => handleRemove(property._id)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200/70 bg-white py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove from saved
                    </button>
                  )}
                />
              ))}
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default Wishlist
