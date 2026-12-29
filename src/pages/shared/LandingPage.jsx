import React, { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Home,
  Sparkles,
  Briefcase,
  ShieldCheck,
  Search,
  MessageSquare,
  FileCheck2,
  Eye,
  Compass,
} from 'lucide-react'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'
import Navbar from '@/components/common/Navbar'
import Footer from '@/components/common/Footer'
import PropertyCard from '@/components/common/PropertyCard'
import { Hero09 } from '@/components/ui/hero-09'
import { FadeIn, SectionHeader } from '@/components/ui/reveal'
import { Button } from '@/components/ui/button'
import bannerFallback from '@/assets/bannerimage.png'

const HERO_IMAGE_URL =
  'https://cdn.21st.dev/assets/mirror/8d/8d6b8927fc5fd13f2c538f74a7e6ee2ad417f81122087ce36345c92a73400b33.jpg'

const LandingPage = () => {
  const navigate = useNavigate()
  const { user, token } = useAuth()

  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [propertyType, setPropertyType] = useState('Select Type')
  const [propertyCounts, setPropertyCounts] = useState({
    flat: 0,
    villa: 0,
    penthouse: 0,
    commercial: 0,
  })
  const [wishlistedIds, setWishlistedIds] = useState([])

  const fetchWishlist = useCallback(async () => {
    if (!token) return
    try {
      const res = await axios.get(`${API_URL}/api/wishlist`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setWishlistedIds(
        (res.data || [])
          .filter((item) => item.property)
          .map((item) => String(item.property._id)),
      )
    } catch {
      console.error('Failed to fetch wishlist')
    }
  }, [token])

  const handleToggleWishlist = async (propertyId) => {
    if (!user) {
      navigate('/login')
      return
    }
    try {
      const id = String(propertyId)
      const isWishlisted = wishlistedIds.includes(id)
      if (isWishlisted) {
        await axios.delete(`${API_URL}/api/wishlist/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setWishlistedIds((prev) => prev.filter((item) => item !== id))
      } else {
        await axios.post(
          `${API_URL}/api/wishlist/${id}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } },
        )
        setWishlistedIds((prev) => [...prev, id])
      }
    } catch {
      console.error('Failed to toggle wishlist')
    }
  }

  const fetchCounts = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/api/property/counts`)
      if (res.data?.success && res.data?.counts) {
        setPropertyCounts(res.data.counts)
      }
    } catch {
      console.error('Failed to fetch property counts')
    }
  }, [])

  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true)
      const res = await axios.get(`${API_URL}/api/property`)
      const fetched = Array.isArray(res.data?.properties)
        ? res.data.properties
        : Array.isArray(res.data)
          ? res.data
          : []
      setProperties(fetched)
      setError(null)
    } catch {
      setError('Unable to load featured properties right now. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    queueMicrotask(() => {
      fetchProperties()
      fetchCounts()
      if (user) {
        fetchWishlist()
      }
    })
  }, [fetchCounts, fetchProperties, fetchWishlist, user])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchTerm.trim()) params.append('city', searchTerm.trim())
    if (propertyType !== 'Select Type') params.append('propertyType', propertyType)
    navigate(`/properties?${params.toString()}`)
  }

  const totalCount =
    (propertyCounts.flat || 0) +
    (propertyCounts.villa || 0) +
    (propertyCounts.penthouse || 0) +
    (propertyCounts.commercial || 0)

  const categories = [
    {
      name: 'Apartments',
      subtitle: 'Skyline flats & contemporary residences',
      count: propertyCounts.flat || 0,
      icon: Building2,
      type: 'flat',
    },
    {
      name: 'Luxury Villas',
      subtitle: 'Private estates & gated architecture',
      count: propertyCounts.villa || 0,
      icon: Home,
      type: 'villa',
    },
    {
      name: 'Penthouses',
      subtitle: 'Panoramic top-floor sanctuaries',
      count: propertyCounts.penthouse || 0,
      icon: Sparkles,
      type: 'penthouse',
    },
    {
      name: 'Commercial',
      subtitle: 'Flagship offices & retail spaces',
      count: propertyCounts.commercial || 0,
      icon: Briefcase,
      type: 'commercial',
    },
  ]

  const pillars = [
    {
      icon: ShieldCheck,
      title: 'Independently Verified',
      desc: 'Every listing undergoes ownership, documentation, and moderation checks before going live.',
    },
    {
      icon: Compass,
      title: 'Precision Search',
      desc: 'Filter effortlessly by neighborhood, BHK configuration, furnishing state, and budget ceiling.',
    },
    {
      icon: MessageSquare,
      title: 'Direct Owner Access',
      desc: 'Start private real-time inquiries and direct conversations with approved sellers.',
    },
    {
      icon: FileCheck2,
      title: 'Transparent Valuations',
      desc: 'Clear pricing, rental deposits, and maintenance breakdowns without hidden surprises.',
    },
  ]

  const processSteps = [
    {
      step: '01',
      icon: Search,
      title: 'Discover & Filter',
      desc: 'Explore curated collections by city, residence category, price ceiling, and furnishing preferences.',
    },
    {
      step: '02',
      icon: Eye,
      title: 'Inspect Every Detail',
      desc: 'Review high-resolution galleries, full specifications, amenities, and verified seller profiles.',
    },
    {
      step: '03',
      icon: MessageSquare,
      title: 'Connect Directly',
      desc: 'Save favorites to your wishlist, send inquiries, and chat directly with property owners to close.',
    },
  ]

  const featuredProperties = [...properties]
    .filter(Boolean)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6)

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {/* 21st.dev Hero09 */}
        <Hero09
          eyebrow="Curated Property Marketplace"
          title="Find a residence"
          titleLine2="worthy of your next chapter."
          description="Discover independently verified apartments, villas, penthouses, and commercial addresses — connected directly to approved sellers."
          searchPlaceholder="Search by city, area, or residence..."
          searchButtonText="Explore"
          searchValue={searchTerm}
          onSearchChange={(e) => setSearchTerm(e.target.value)}
          propertyType={propertyType}
          onPropertyTypeChange={(e) => setPropertyType(e.target.value)}
          onSearchSubmit={handleSearch}
          heroImage={HERO_IMAGE_URL}
          fallbackImage={bannerFallback}
          heroAlt="Modern minimalist house with clean architectural lines"
          bottomTitle="Spaces"
          bottomTitleLine2="curated with intent."
          bottomText="A quieter, clearer real estate marketplace where verified architecture, transparent pricing, and direct conversations come together."
          stats={[
            { value: totalCount > 0 ? `${totalCount}+` : 'Live', label: 'Verified listings' },
            { value: '4', label: 'Property categories' },
            { value: '100%', label: 'Seller moderated' },
          ]}
          animation="subtle"
        />

        {/* Categories Section */}
        <section className="border-t border-border/70 bg-card py-20 sm:py-24">
          <div className="container-luxury">
            <FadeIn>
              <SectionHeader
                eyebrow="Collections"
                title="Browse by architectural style"
                subtitle="Move seamlessly across residential and commercial portfolios tailored to how you live and work."
                action={
                  <Link to="/properties">
                    <Button variant="outline">
                      View all listings
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                }
              />
            </FadeIn>

            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat, idx) => {
                const Icon = cat.icon
                return (
                  <FadeIn key={cat.type} delay={idx * 0.06}>
                    <button
                      type="button"
                      onClick={() => navigate(`/properties?propertyType=${cat.type}`)}
                      className="group flex h-full w-full flex-col justify-between rounded-2xl border border-border bg-background p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:bg-card hover:shadow-[0_18px_38px_-18px_rgba(20,20,19,0.14)]"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors group-hover:border-primary/20 group-hover:bg-primary-light group-hover:text-primary">
                          <Icon className="h-5 w-5" strokeWidth={1.6} />
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                      </div>

                      <div className="mt-10">
                        <h3 className="font-serif text-2xl font-normal tracking-tight text-foreground">
                          {cat.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                          {cat.subtitle}
                        </p>
                        <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-3.5 text-xs">
                          <span className="text-muted-foreground">Available</span>
                          <span className="font-semibold text-foreground">
                            {cat.count.toLocaleString()} {cat.count === 1 ? 'listing' : 'listings'}
                          </span>
                        </div>
                      </div>
                    </button>
                  </FadeIn>
                )
              })}
            </div>
          </div>
        </section>

        {/* Featured Properties Section */}
        <section className="border-t border-border/70 bg-background py-20 sm:py-24">
          <div className="container-luxury">
            <FadeIn>
              <SectionHeader
                eyebrow="Handpicked Residences"
                title="Featured collections"
                subtitle="Explore our newest verified properties selected for architecture, location, and long-term value."
                action={
                  <Link to="/properties">
                    <Button variant="default">
                      Explore full catalog
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                }
              />
            </FadeIn>

            {loading ? (
              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="overflow-hidden rounded-2xl border border-border bg-card">
                    <div className="skeleton-shimmer aspect-[16/11] w-full" />
                    <div className="space-y-3 p-5">
                      <div className="skeleton-shimmer h-3 w-20 rounded-full" />
                      <div className="skeleton-shimmer h-6 w-3/4 rounded-lg" />
                      <div className="skeleton-shimmer h-4 w-1/2 rounded-lg" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="mt-12 rounded-2xl border border-border bg-card p-12 text-center">
                <p className="text-sm text-muted-foreground">{error}</p>
                <Button variant="outline" className="mt-4" onClick={fetchProperties}>
                  Try again
                </Button>
              </div>
            ) : featuredProperties.length === 0 ? (
              <div className="mt-12 rounded-2xl border border-border bg-card p-12 text-center">
                <p className="font-serif text-xl text-foreground">No residences listed yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Check back shortly or register as a seller to publish the first listing.
                </p>
              </div>
            ) : (
              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredProperties.map((property, idx) => (
                  <FadeIn key={property._id} delay={idx * 0.05}>
                    <PropertyCard
                      property={property}
                      isWishlisted={wishlistedIds.includes(String(property._id))}
                      onToggleWishlist={handleToggleWishlist}
                    />
                  </FadeIn>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Why RealEstate Editorial Bento */}
        <section className="border-t border-border/70 bg-card py-20 sm:py-24">
          <div className="container-luxury">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
              <FadeIn className="lg:col-span-5">
                <p className="mb-3 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
                  The Standard
                </p>
                <h2 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl text-balance">
                  Why discerning buyers & sellers choose us
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  We rebuilt the property experience around calm clarity — stripping away cluttered
                  broker spam in favor of moderated listings, honest specifications, and direct
                  conversations.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link to="/about">
                    <Button variant="outline">Our story</Button>
                  </Link>
                  <Link to="/register">
                    <Button>List a property</Button>
                  </Link>
                </div>
              </FadeIn>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                {pillars.map((pillar, idx) => {
                  const Icon = pillar.icon
                  return (
                    <FadeIn key={pillar.title} delay={idx * 0.06}>
                      <div className="h-full rounded-2xl border border-border bg-background p-6 transition-colors hover:border-foreground/15">
                        <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                          <Icon className="h-5 w-5" strokeWidth={1.7} />
                        </div>
                        <h3 className="font-serif text-xl font-normal text-foreground">
                          {pillar.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                          {pillar.desc}
                        </p>
                      </div>
                    </FadeIn>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="border-t border-border/70 bg-background py-20 sm:py-24">
          <div className="container-luxury">
            <FadeIn>
              <SectionHeader
                align="center"
                eyebrow="How It Works"
                title="Three deliberate steps home"
                subtitle="From initial discovery to a direct conversation with the property owner."
              />
            </FadeIn>

            <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
              {processSteps.map((step, idx) => {
                const Icon = step.icon
                return (
                  <FadeIn key={step.step} delay={idx * 0.07}>
                    <div className="relative h-full rounded-2xl border border-border bg-card p-7">
                      <div className="mb-8 flex items-center justify-between">
                        <span className="font-serif text-3xl text-border">{step.step}</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-foreground">
                          <Icon className="h-4.5 w-4.5" strokeWidth={1.7} />
                        </div>
                      </div>
                      <h3 className="font-serif text-2xl font-normal text-foreground">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                        {step.desc}
                      </p>
                    </div>
                  </FadeIn>
                )
              })}
            </div>
          </div>
        </section>

        {/* Editorial CTA Section */}
        <section className="border-t border-border/70 bg-background pb-20 sm:pb-24">
          <div className="container-luxury">
            <FadeIn>
              <div className="relative overflow-hidden rounded-3xl bg-foreground px-7 py-14 text-center text-background sm:px-14 sm:py-20">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-30"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 20% 20%, rgba(20, 184, 166, 0.35), transparent 55%), radial-gradient(circle at 80% 80%, rgba(180, 138, 78, 0.25), transparent 50%)',
                  }}
                />
                <div className="relative mx-auto max-w-2xl">
                  <p className="mb-4 text-[11px] font-semibold tracking-[0.2em] uppercase text-primary-light">
                    Ready to Begin
                  </p>
                  <h2 className="font-serif text-3xl font-normal tracking-tight text-white sm:text-5xl text-balance">
                    Whether acquiring your next home or listing a flagship estate
                  </h2>
                  <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/70 sm:text-base">
                    Join verified buyers and approved sellers managing every inquiry, listing, and
                    conversation inside one serene workspace.
                  </p>
                  <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                    <Link to="/properties">
                      <Button className="bg-white px-7 text-foreground hover:bg-primary-light">
                        Browse properties
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link to="/register">
                      <Button
                        variant="outline"
                        className="border-white/25 bg-transparent px-7 text-white hover:bg-white/10"
                      >
                        Create an account
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default LandingPage
