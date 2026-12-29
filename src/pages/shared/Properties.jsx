import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  Search,
  SlidersHorizontal,
  X,
  LayoutGrid,
  List,
  RotateCcw,
  ChevronDown,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'
import Navbar from '@/components/common/Navbar'
import Footer from '@/components/common/Footer'
import PropertyCard from '@/components/common/PropertyCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const propertyTypes = [
  { label: 'Apartments / Flats', value: 'flat' },
  { label: 'Villas / Houses', value: 'villa' },
  { label: 'Penthouses', value: 'penthouse' },
  { label: 'Commercial', value: 'commercial' },
]

const statusOptions = [
  { label: 'For Sale', value: 'sale' },
  { label: 'For Rent', value: 'rent' },
]

const bhkOptions = ['1', '2', '3', '4', '5+']

const furnishingOptions = [
  { label: 'Furnished', value: 'furnished' },
  { label: 'Semi-Furnished', value: 'semi-furnished' },
  { label: 'Unfurnished', value: 'unfurnished' },
]

const DEFAULT_MAX_PRICE = 100000000

const formatPriceShort = (val) =>
  val >= 10000000 ? `₹${(val / 10000000).toFixed(2)} Cr` : `₹${(val / 100000).toFixed(1)} L`

const Properties = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, token } = useAuth()
  const reduce = useReducedMotion()

  const [properties, setProperties] = useState([])
  const [wishlistedIds, setWishlistedIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [viewMode, setViewMode] = useState('grid')
  const [showMobileFilters, setShowMobileFilters] = useState(false)

  const [filters, setFilters] = useState({
    city: '',
    propertyType: [],
    status: [],
    bhk: '',
    maxPrice: DEFAULT_MAX_PRICE,
    amenities: [],
    furnishing: [],
    sort: 'latest',
  })

  const fetchTimer = useRef(null)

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

  const fetchProperties = useCallback(async (currentFilters) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (currentFilters.city) params.append('city', currentFilters.city)
      if (currentFilters.propertyType?.length) {
        params.append('propertyType', currentFilters.propertyType.join(','))
      }
      if (currentFilters.status?.length) {
        params.append('status', currentFilters.status.join(','))
      }
      if (currentFilters.bhk) params.append('bhk', currentFilters.bhk)
      if (currentFilters.maxPrice) params.append('maxPrice', currentFilters.maxPrice)
      if (currentFilters.furnishing?.length) {
        params.append('furnishing', currentFilters.furnishing.join(','))
      }
      if (currentFilters.amenities?.length) {
        params.append('amenities', currentFilters.amenities.join(','))
      }
      if (currentFilters.sort) params.append('sort', currentFilters.sort)

      const res = await axios.get(`${API_URL}/api/property?${params.toString()}`)
      setProperties(res.data.properties || [])
      setError(null)
    } catch {
      setError('Failed to load properties. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    queueMicrotask(() => {
      const queryParams = new URLSearchParams(location.search)
      const city = queryParams.get('city') || ''
      const rawTypeParam =
        queryParams.get('propertyType') ||
        queryParams.get('category') ||
        queryParams.get('type') ||
        ''
      const categoryAliases = {
        flat: 'flat',
        apartment: 'flat',
        villa: 'villa',
        house: 'villa',
        penthouse: 'penthouse',
        commercial: 'commercial',
        office: 'commercial',
      }
      const normalizedTypes = rawTypeParam
        ? [
            ...new Set(
              rawTypeParam
                .split(',')
                .map((item) => item.trim().toLowerCase())
                .filter(Boolean)
                .map((item) => categoryAliases[item] || item),
            ),
          ]
        : []
      const status = queryParams.get('status') || ''
      const bhk = queryParams.get('bhk') || ''
      const maxPrice = Number(queryParams.get('maxPrice')) || DEFAULT_MAX_PRICE
      const furnishing = queryParams.get('furnishing') || ''
      const amenities = queryParams.get('amenities') || ''
      const sort = queryParams.get('sort') || 'latest'

      const initialFilters = {
        city,
        propertyType: normalizedTypes,
        status: status ? status.split(',').filter(Boolean) : [],
        bhk,
        maxPrice,
        amenities: amenities ? amenities.split(',').filter(Boolean) : [],
        furnishing: furnishing ? furnishing.split(',').filter(Boolean) : [],
        sort,
      }

      setFilters(initialFilters)
      fetchProperties(initialFilters)
      if (user) {
        fetchWishlist()
      }
    })
  }, [fetchProperties, fetchWishlist, location.search, user])

  const updateFilterUrl = (updatedFilters) => {
    const params = new URLSearchParams()
    if (updatedFilters.city) params.set('city', updatedFilters.city)
    if (updatedFilters.propertyType?.length) {
      params.set('propertyType', updatedFilters.propertyType.join(','))
    }
    if (updatedFilters.status?.length) params.set('status', updatedFilters.status.join(','))
    if (updatedFilters.bhk) params.set('bhk', updatedFilters.bhk)
    if (updatedFilters.maxPrice && updatedFilters.maxPrice !== DEFAULT_MAX_PRICE) {
      params.set('maxPrice', updatedFilters.maxPrice)
    }
    if (updatedFilters.furnishing?.length) {
      params.set('furnishing', updatedFilters.furnishing.join(','))
    }
    if (updatedFilters.amenities?.length) {
      params.set('amenities', updatedFilters.amenities.join(','))
    }
    if (updatedFilters.sort && updatedFilters.sort !== 'latest') {
      params.set('sort', updatedFilters.sort)
    }
    navigate({ pathname: '/properties', search: params.toString() }, { replace: true })
  }

  const debouncedFetch = (updatedFilters) => {
    if (fetchTimer.current) clearTimeout(fetchTimer.current)
    fetchTimer.current = setTimeout(() => {
      fetchProperties(updatedFilters)
    }, 450)
  }

  const handleCheckboxChange = (category, value) => {
    const current = [...(filters[category] || [])]
    const index = current.indexOf(value)
    if (index === -1) current.push(value)
    else current.splice(index, 1)

    const updatedFilters = { ...filters, [category]: current }
    setFilters(updatedFilters)
    updateFilterUrl(updatedFilters)
    fetchProperties(updatedFilters)
  }

  const handlePriceChange = (e) => {
    const value = parseInt(e.target.value, 10)
    const updatedFilters = { ...filters, maxPrice: value }
    setFilters(updatedFilters)
    updateFilterUrl(updatedFilters)
    debouncedFetch(updatedFilters)
  }

  const handleBhkSelect = (value) => {
    const updatedFilters = { ...filters, bhk: filters.bhk === value ? '' : value }
    setFilters(updatedFilters)
    updateFilterUrl(updatedFilters)
    fetchProperties(updatedFilters)
  }

  const handleSortChange = (e) => {
    const updatedFilters = { ...filters, sort: e.target.value }
    setFilters(updatedFilters)
    updateFilterUrl(updatedFilters)
    fetchProperties(updatedFilters)
  }

  const resetFilters = () => {
    if (fetchTimer.current) clearTimeout(fetchTimer.current)
    const reset = {
      city: '',
      propertyType: [],
      status: [],
      bhk: '',
      maxPrice: DEFAULT_MAX_PRICE,
      amenities: [],
      furnishing: [],
      sort: 'latest',
    }
    setFilters(reset)
    navigate('/properties')
    fetchProperties(reset)
  }

  const activeFilterCount =
    (filters.city ? 1 : 0) +
    filters.propertyType.length +
    filters.status.length +
    (filters.bhk ? 1 : 0) +
    (filters.maxPrice !== DEFAULT_MAX_PRICE ? 1 : 0) +
    filters.furnishing.length

  const filterPanelContent = (
    <div className="space-y-7">
      {/* Location Search */}
      <div>
        <label className="mb-2.5 block text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
          Location
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="City, area, or pincode..."
            value={filters.city}
            onChange={(e) => {
              const updated = { ...filters, city: e.target.value }
              setFilters(updated)
              updateFilterUrl(updated)
              debouncedFetch(updated)
            }}
            className="h-10 pl-10"
          />
        </div>
      </div>

      {/* Price Ceiling */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <label className="text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
            Max Price
          </label>
          <span className="text-xs font-semibold text-primary">
            {formatPriceShort(filters.maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min="100000"
          max={DEFAULT_MAX_PRICE}
          step="500000"
          value={filters.maxPrice}
          onChange={handlePriceChange}
          className="luxury-range"
        />
        <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
          <span>₹1L</span>
          <span>₹10Cr</span>
        </div>
      </div>

      {/* Listing Status */}
      <div>
        <p className="mb-3 text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
          Listing Purpose
        </p>
        <div className="flex flex-wrap gap-2">
          {statusOptions.map((opt) => {
            const active = filters.status.includes(opt.value)
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleCheckboxChange('status', opt.value)}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-xs font-medium transition',
                  active
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-background text-foreground hover:border-foreground/30',
                )}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Property Type */}
      <div>
        <p className="mb-3 text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
          Property Type
        </p>
        <div className="space-y-2.5">
          {propertyTypes.map((type) => {
            const checked = filters.propertyType.includes(type.value)
            return (
              <label
                key={type.value}
                className="flex cursor-pointer items-center gap-3 text-sm text-foreground select-none"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => handleCheckboxChange('propertyType', type.value)}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                <span className={cn(checked ? 'font-medium text-foreground' : 'text-muted-foreground')}>
                  {type.label}
                </span>
              </label>
            )
          })}
        </div>
      </div>

      {/* BHK */}
      <div>
        <p className="mb-3 text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
          Bedrooms (BHK)
        </p>
        <div className="grid grid-cols-5 gap-1.5">
          {bhkOptions.map((option) => {
            const active = filters.bhk === option
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleBhkSelect(option)}
                className={cn(
                  'h-9 rounded-lg border text-xs font-medium transition',
                  active
                    ? 'border-primary bg-primary text-white shadow-sm'
                    : 'border-border bg-background text-foreground hover:border-foreground/30',
                )}
              >
                {option}
              </button>
            )
          })}
        </div>
      </div>

      {/* Furnishing */}
      <div>
        <p className="mb-3 text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
          Furnishing
        </p>
        <div className="space-y-2.5">
          {furnishingOptions.map((option) => {
            const checked = filters.furnishing?.includes(option.value)
            return (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-3 text-sm text-foreground select-none"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => handleCheckboxChange('furnishing', option.value)}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                <span className={cn(checked ? 'font-medium text-foreground' : 'text-muted-foreground')}>
                  {option.label}
                </span>
              </label>
            )
          })}
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1 py-10 sm:py-14">
        <div className="container-luxury">
          {/* Page Header */}
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-border/80 pb-8 md:flex-row md:items-end">
            <div>
              <p className="mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
                Property Directory
              </p>
              <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
                Curated residences & spaces
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Refine across verified listings by location, category, budget, and furnishing.
              </p>
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <Button variant="outline" onClick={() => setShowMobileFilters(true)}>
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <Badge variant="primary" className="ml-1 px-2 py-0.5 text-[10px]">
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[280px_1fr]">
            {/* Desktop Sidebar Filters */}
            <aside className="hidden lg:block">
              <div className="sticky top-24 rounded-2xl border border-border bg-card p-6 shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)]">
                <div className="mb-6 flex items-center justify-between border-b border-border/70 pb-4">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-primary" />
                    <h2 className="font-serif text-lg font-normal text-foreground">Filters</h2>
                  </div>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition hover:text-foreground"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset
                    </button>
                  )}
                </div>

                {filterPanelContent}
              </div>
            </aside>

            {/* Results Column */}
            <section className="min-w-0">
              {/* Toolbar */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-3.5">
                <p className="text-sm text-muted-foreground">
                  Showing{' '}
                  <span className="font-semibold text-foreground">
                    {loading ? '—' : properties.length}
                  </span>{' '}
                  {properties.length === 1 ? 'residence' : 'residences'}
                </p>

                <div className="flex items-center gap-3">
                  {/* View Toggle */}
                  <div className="hidden items-center rounded-full border border-border bg-background p-1 sm:flex">
                    <button
                      type="button"
                      aria-label="Grid view"
                      onClick={() => setViewMode('grid')}
                      className={cn(
                        'flex h-7 w-7 items-center justify-center rounded-full transition',
                        viewMode === 'grid'
                          ? 'bg-foreground text-background'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="List view"
                      onClick={() => setViewMode('list')}
                      className={cn(
                        'flex h-7 w-7 items-center justify-center rounded-full transition',
                        viewMode === 'list'
                          ? 'bg-foreground text-background'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      <List className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Sort */}
                  <div className="relative">
                    <select
                      aria-label="Sort properties"
                      value={filters.sort}
                      onChange={handleSortChange}
                      className="h-9 appearance-none rounded-full border border-border bg-background pr-8 pl-3.5 text-xs font-medium text-foreground outline-none transition focus:border-ring"
                    >
                      <option value="latest">Newest first</option>
                      <option value="priceLow">Price: Low to High</option>
                      <option value="priceHigh">Price: High to Low</option>
                      <option value="popular">Most viewed</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  </div>
                </div>
              </div>

              {/* Active Filter Pills */}
              {activeFilterCount > 0 && (
                <div className="mb-6 flex flex-wrap items-center gap-2">
                  {filters.city && (
                    <Badge variant="primary" className="gap-1.5">
                      City: {filters.city}
                      <button
                        type="button"
                        aria-label="Clear city filter"
                        onClick={() => {
                          const updated = { ...filters, city: '' }
                          setFilters(updated)
                          updateFilterUrl(updated)
                          fetchProperties(updated)
                        }}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {filters.propertyType.map((type) => (
                    <Badge key={type} variant="primary" className="gap-1.5 capitalize">
                      {type}
                      <button
                        type="button"
                        aria-label={`Remove ${type} filter`}
                        onClick={() => handleCheckboxChange('propertyType', type)}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  {filters.status.map((st) => (
                    <Badge key={st} variant="primary" className="gap-1.5 capitalize">
                      {st === 'rent' ? 'For Rent' : 'For Sale'}
                      <button
                        type="button"
                        aria-label={`Remove ${st} filter`}
                        onClick={() => handleCheckboxChange('status', st)}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  {filters.bhk && (
                    <Badge variant="primary" className="gap-1.5">
                      {filters.bhk} BHK
                      <button
                        type="button"
                        aria-label="Remove BHK filter"
                        onClick={() => handleBhkSelect(filters.bhk)}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {filters.furnishing.map((f) => (
                    <Badge key={f} variant="primary" className="gap-1.5 capitalize">
                      {f}
                      <button
                        type="button"
                        aria-label={`Remove ${f} filter`}
                        onClick={() => handleCheckboxChange('furnishing', f)}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="ml-1 text-xs font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                  >
                    Clear all
                  </button>
                </div>
              )}

              {/* Content Grid */}
              {loading ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card">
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
                <div className="rounded-2xl border border-border bg-card px-6 py-16 text-center">
                  <p className="font-serif text-xl text-foreground">{error}</p>
                  <Button variant="outline" className="mt-5" onClick={() => fetchProperties(filters)}>
                    Retry search
                  </Button>
                </div>
              ) : properties.length === 0 ? (
                <div className="rounded-2xl border border-border bg-card px-6 py-20 text-center">
                  <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <SlidersHorizontal className="h-5 w-5" />
                  </div>
                  <h2 className="font-serif text-2xl font-normal text-foreground">
                    No matching properties
                  </h2>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                    Try broadening your price ceiling, city query, or clearing selected categories.
                  </p>
                  <Button variant="outline" className="mt-6" onClick={resetFilters}>
                    Reset all filters
                  </Button>
                </div>
              ) : (
                <div
                  className={cn(
                    'grid gap-6',
                    viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1',
                  )}
                >
                  {properties.filter(Boolean).map((p) => (
                    <PropertyCard
                      key={p._id}
                      property={p}
                      layout={viewMode}
                      isWishlisted={wishlistedIds.includes(String(p._id))}
                      onToggleWishlist={handleToggleWishlist}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* Mobile Filters Drawer */}
      <AnimatePresence>
        {showMobileFilters && (
          <>
            <motion.div
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileFilters(false)}
              className="fixed inset-0 z-[100] bg-foreground/30 backdrop-blur-[2px] lg:hidden"
            />
            <motion.aside
              initial={reduce ? false : { x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 bottom-0 left-0 z-[110] flex w-[320px] max-w-[90vw] flex-col border-r border-border bg-card shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-border px-6 py-4">
                <h2 className="font-serif text-xl font-normal text-foreground">Filters</h2>
                <button
                  type="button"
                  onClick={() => setShowMobileFilters(false)}
                  aria-label="Close filters"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">{filterPanelContent}</div>
              <div className="flex gap-2 border-t border-border p-4">
                <Button variant="outline" className="flex-1" onClick={resetFilters}>
                  Reset
                </Button>
                <Button className="flex-1" onClick={() => setShowMobileFilters(false)}>
                  Apply
                </Button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  )
}

export default Properties
