import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { Eye, Users, Building2, BadgeCheck, Download, Plus, Search } from 'lucide-react'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

const statCards = [
  { key: 'totalViews', label: 'Total Views', icon: Eye },
  { key: 'activeLeads', label: 'Active Leads', icon: Users },
  { key: 'liveListings', label: 'Live Listings', icon: Building2 },
  { key: 'propertiesSold', label: 'Properties Sold', icon: BadgeCheck },
]

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price || 0)

const formatDate = (value) => {
  if (!value) return 'Unknown'
  return new Date(value).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const SellerDashboard = ({ onAddNew }) => {
  const { token } = useAuth()
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const loadDashboard = async () => {
      if (!token) return
      setLoading(true)
      setError('')
      try {
        const res = await axios.get(`${API_URL}/api/property/seller/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setDashboard(res.data.dashboard)
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard.')
      } finally {
        setLoading(false)
      }
    }
    queueMicrotask(loadDashboard)
  }, [token])

  const inquiries = dashboard?.recentInquiries || []

  const filteredListings = useMemo(() => {
    const listings = dashboard?.listings || []
    const query = searchTerm.trim().toLowerCase()
    if (!query) return listings
    return listings.filter((property) =>
      [property.title, property.city, property.area, property.propertyType, property.status]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query),
    )
  }, [dashboard?.listings, searchTerm])

  const handleExport = () => {
    const rows = [
      ['Title', 'City', 'Area', 'Type', 'Status', 'Price', 'Views', 'Verified'],
      ...filteredListings.map((p) => [
        p.title || '',
        p.city || '',
        p.area || '',
        p.propertyType || '',
        p.status || '',
        p.price || 0,
        p.views || 0,
        p.isVerified ? 'Yes' : 'No',
      ]),
    ]
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'seller-listings.csv'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="loader" />
      </div>
    )
  }

  return (
    <div className="space-y-9">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
            Portfolio Analytics
          </p>
          <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
            Seller Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Monitor your listed properties, views, and buyer inquiries at a glance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={onAddNew}>
            <Plus className="h-4 w-4" />
            Add property
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.key}
              className="rounded-2xl border border-border bg-card p-6 shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)]"
            >
              <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Icon className="h-5 w-5" strokeWidth={1.7} />
              </div>
              <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
              <p className="mt-1.5 font-serif text-3xl font-normal text-foreground">
                {dashboard?.stats?.[item.key] || 0}
              </p>
            </div>
          )
        })}
      </div>

      {/* Listings Table */}
      <section className="rounded-2xl border border-border bg-card shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)]">
        <div className="flex flex-col justify-between gap-4 border-b border-border/80 px-6 py-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-serif text-2xl font-normal text-foreground">Property Listings</h2>
            <p className="text-xs text-muted-foreground">
              {filteredListings.length} matching {filteredListings.length === 1 ? 'listing' : 'listings'}
            </p>
          </div>
          <div className="relative w-full md:w-[280px]">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search listings..."
              className="h-10 pl-10"
            />
          </div>
        </div>

        {filteredListings.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-muted-foreground">
            {searchTerm ? `No properties found matching "${searchTerm}".` : 'No properties listed yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border/70 bg-background/70 text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
                  <th className="px-6 py-3.5">Property</th>
                  <th className="px-6 py-3.5">Location</th>
                  <th className="px-6 py-3.5">Price</th>
                  <th className="px-6 py-3.5">Views</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Listed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredListings.map((property) => (
                  <tr key={property._id} className="transition hover:bg-background/50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-foreground">{property.title}</p>
                      <p className="text-xs capitalize text-muted-foreground">
                        {property.propertyType}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {[property.area, property.city].filter(Boolean).join(', ')}
                    </td>
                    <td className="px-6 py-4 font-medium text-foreground">
                      {formatPrice(property.price)}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{property.views || 0}</td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          property.status === 'sold'
                            ? 'default'
                            : property.isVerified
                              ? 'success'
                              : 'warning'
                        }
                        className="capitalize"
                      >
                        {property.status === 'sold'
                          ? 'Sold'
                          : property.isVerified
                            ? 'Live'
                            : 'Pending'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      {formatDate(property.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Bottom Split */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-serif text-xl font-normal text-foreground">Recent Lead Inquiries</h2>
          <p className="mt-1 mb-6 text-xs text-muted-foreground">
            Latest messages from prospective buyers.
          </p>

          {inquiries.length === 0 ? (
            <div className="rounded-xl bg-background py-10 text-center text-sm text-muted-foreground">
              No recent inquiries.
            </div>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inquiry) => (
                <div
                  key={inquiry._id}
                  className="rounded-xl border border-border/80 bg-background p-4"
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      {inquiry.buyer?.name || 'Buyer'}
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      {formatDate(inquiry.createdAt)}
                    </span>
                  </div>
                  <p className="mb-1.5 text-xs font-medium text-primary">
                    {inquiry.property?.title}
                  </p>
                  <p className="line-clamp-2 text-xs text-muted-foreground">{inquiry.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-serif text-xl font-normal text-foreground">Seller Insights</h2>
          <p className="mt-1 mb-6 text-xs text-muted-foreground">
            Recommendations to improve listing visibility.
          </p>
          <div className="space-y-4">
            <div className="rounded-xl border border-primary/20 bg-primary-light/60 p-4">
              <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-primary">
                <Eye className="h-4 w-4" />
                Strong Photography Converts
              </p>
              <p className="text-xs leading-relaxed text-foreground/75">
                Properties with 5 or more well-lit Cloudinary gallery images consistently earn
                higher buyer inquiry rates.
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-background p-4">
              <p className="mb-1 text-sm font-semibold text-foreground">Complete Specifications</p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Keep BHK, bathrooms, furnishing state, and amenities accurate so your listings show
                up across filtered searches.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default SellerDashboard
