import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Heart,
  ShieldCheck,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Eye,
  ArrowUpRight,
  Building2,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price || 0)

const PropertyCard = ({
  property,
  renderActions,
  isWishlisted = false,
  onToggleWishlist,
  layout = 'grid',
}) => {
  const { user } = useAuth()
  const navigate = useNavigate()

  if (!property) return null

  const handleWishlistClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) {
      navigate('/login')
      return
    }
    if (onToggleWishlist) {
      onToggleWishlist(String(property._id))
    }
  }

  const isCommercial = property.propertyType?.toLowerCase() === 'commercial'
  const isRent = property.status?.toLowerCase() === 'rent'
  const isSold = property.status?.toLowerCase() === 'sold'
  const baths = property.bathrooms || Math.max(1, (parseInt(property.bhk, 10) || 1) - 1)
  const imageUrl = property.images?.[0]

  const isList = layout === 'list'

  return (
    <article
      className={cn(
        'group relative flex overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-foreground/15 hover:shadow-[0_20px_44px_-20px_rgba(20,20,19,0.16)]',
        isList ? 'flex-col sm:flex-row' : 'flex-col',
      )}
    >
      <Link
        to={`/property/${property._id}`}
        className={cn('flex flex-1', isList ? 'flex-col sm:flex-row' : 'flex-col')}
      >
        {/* Image Frame */}
        <div
          className={cn(
            'relative overflow-hidden bg-muted',
            isList ? 'aspect-[16/10] w-full sm:aspect-auto sm:w-[300px] sm:shrink-0' : 'aspect-[16/11] w-full',
          )}
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={property.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-border/60 text-muted-foreground">
              <Building2 className="h-12 w-12 opacity-40" strokeWidth={1.25} />
            </div>
          )}

          {/* Subtle top & bottom gradient scrims */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/30 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 to-transparent" />

          {/* Top Badges */}
          <div className="absolute top-3.5 right-3.5 left-3.5 flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge
                variant="glass"
                className={cn(
                  'px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase',
                  isSold
                    ? 'bg-zinc-900/85 text-white border-white/15'
                    : isRent
                      ? 'bg-sky-50/95 text-sky-800 border-sky-200/70'
                      : 'bg-white/95 text-foreground',
                )}
              >
                {isSold ? 'Sold' : isRent ? 'For Rent' : 'For Sale'}
              </Badge>

              {property.isVerified !== false && (
                <Badge
                  variant="glass"
                  className="bg-primary/90 text-white border-primary/40 px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase"
                >
                  <ShieldCheck className="h-3 w-3" />
                  Verified
                </Badge>
              )}
            </div>

            {(!user || user.role === 'buyer') && onToggleWishlist && (
              <button
                type="button"
                onClick={handleWishlistClick}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={cn(
                  'flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full backdrop-blur-md transition-all duration-200',
                  isWishlisted
                    ? 'bg-white text-red-500 shadow-sm'
                    : 'bg-white/85 text-foreground hover:bg-white hover:scale-105',
                )}
              >
                <Heart className={cn('h-4 w-4', isWishlisted && 'fill-current')} />
              </button>
            )}
          </div>

          {/* Bottom Price */}
          <div className="absolute right-3.5 bottom-3.5 left-3.5 flex items-end justify-between">
            <div>
              <p className="font-serif text-2xl font-normal tracking-tight text-white drop-shadow-sm">
                {formatPrice(property.price)}
                {isRent && <span className="ml-1 font-sans text-xs font-normal text-white/80">/mo</span>}
              </p>
            </div>
            {property.views !== undefined && (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-sm">
                <Eye className="h-3 w-3" />
                {property.views}
              </span>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">
                {property.propertyType}
              </span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors group-hover:bg-muted group-hover:text-foreground">
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>

            <h3 className="line-clamp-1 font-serif text-xl font-normal tracking-tight text-foreground">
              {property.title}
            </h3>

            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground/80" />
              <span className="truncate">
                {[property.area, property.city].filter(Boolean).join(', ')}
              </span>
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/80 pt-4 text-xs text-muted-foreground">
            {isCommercial ? (
              <>
                <div className="flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-foreground/70" />
                  <span className="font-medium capitalize text-foreground">{property.status || 'Commercial'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Maximize2 className="h-3.5 w-3.5 text-foreground/70" />
                  <span className="font-medium text-foreground">{property.areaSize || '—'}</span>
                  <span>sq ft</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  <span className="font-medium text-foreground">Ready</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-1.5">
                  <BedDouble className="h-3.5 w-3.5 text-foreground/70" />
                  <span className="font-medium text-foreground">{property.bhk || '—'}</span>
                  <span>Beds</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Bath className="h-3.5 w-3.5 text-foreground/70" />
                  <span className="font-medium text-foreground">{baths}</span>
                  <span>Baths</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Maximize2 className="h-3.5 w-3.5 text-foreground/70" />
                  <span className="font-medium text-foreground">{property.areaSize || '—'}</span>
                  <span>sq ft</span>
                </div>
              </>
            )}
          </div>
        </div>
      </Link>

      {renderActions && (
        <div
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
          }}
          onMouseDown={(e) => e.stopPropagation()}
          className="border-t border-border/80 bg-muted/40 px-5 py-3"
        >
          {renderActions(property)}
        </div>
      )}
    </article>
  )
}

export default PropertyCard
