import React, { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  Plus,
  Pencil,
  Trash2,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Eye,
  ShieldCheck,
  X,
  Upload,
  Building2,
} from 'lucide-react'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input, Select, Textarea } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

const MAX_PROPERTY_IMAGES = 10

const emptyForm = {
  title: '',
  description: '',
  price: '',
  city: '',
  area: '',
  pincode: '',
  propertyType: 'flat',
  bhk: '',
  bathrooms: '',
  areaSize: '',
  furnishing: 'unfurnished',
  status: 'sale',
  amenities: '',
}

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price || 0)

const SellerListings = () => {
  const { token } = useAuth()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProperty, setEditingProperty] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [images, setImages] = useState([])
  const [imageError, setImageError] = useState('')

  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token])

  const imagePreviews = useMemo(
    () => images.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [images],
  )

  useEffect(() => {
    return () => {
      imagePreviews.forEach((item) => URL.revokeObjectURL(item.url))
    }
  }, [imagePreviews])

  const loadProperties = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      const res = await axios.get(`${API_URL}/api/property/my`, { headers })
      setProperties(res.data.properties || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load properties.')
    } finally {
      setLoading(false)
    }
  }, [headers, token])

  useEffect(() => {
    queueMicrotask(loadProperties)
  }, [loadProperties])

  const openCreateModal = () => {
    setEditingProperty(null)
    setFormData(emptyForm)
    setImages([])
    setImageError('')
    setModalOpen(true)
  }

  const openEditModal = (property) => {
    setEditingProperty(property)
    setFormData({
      title: property.title || '',
      description: property.description || '',
      price: property.price || '',
      city: property.city || '',
      area: property.area || '',
      pincode: property.pincode || '',
      propertyType: property.propertyType || 'flat',
      bhk: property.bhk || '',
      bathrooms: property.bathrooms || '',
      areaSize: property.areaSize || '',
      furnishing: property.furnishing || 'unfurnished',
      status: property.status || 'sale',
      amenities: property.amenities?.join(', ') || '',
    })
    setImages([])
    setImageError('')
    setModalOpen(true)
  }

  const handleChange = (event) => {
    setFormData((prev) => ({ ...prev, [event.target.name]: event.target.value }))
  }

  const existingImageCount = editingProperty?.images?.length || 0
  const availableImageSlots = Math.max(MAX_PROPERTY_IMAGES - existingImageCount, 0)

  const handleImagesChange = (event) => {
    const selectedFiles = Array.from(event.target.files || [])
    if (selectedFiles.length > availableImageSlots) {
      setImageError(
        `You can add ${availableImageSlots} more image${availableImageSlots === 1 ? '' : 's'} to this property.`,
      )
      setImages(selectedFiles.slice(0, availableImageSlots))
      event.target.value = ''
      return
    }
    setImageError('')
    setImages(selectedFiles)
  }

  const buildPayload = () => {
    const payload = new FormData()
    Object.entries(formData).forEach(([key, value]) => {
      payload.append(key, value)
    })
    payload.set(
      'amenities',
      JSON.stringify(
        formData.amenities
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    )
    images.forEach((file) => payload.append('images', file))
    return payload
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (images.length > availableImageSlots) {
      setError(`You can upload a maximum of ${MAX_PROPERTY_IMAGES} images per property.`)
      return
    }

    setSaving(true)
    setError('')

    try {
      const payload = buildPayload()
      const config = {
        headers: { ...headers, 'Content-Type': 'multipart/form-data' },
      }

      if (editingProperty) {
        const res = await axios.put(`${API_URL}/api/property/${editingProperty._id}`, payload, config)
        setProperties((prev) =>
          prev.map((item) => (item._id === editingProperty._id ? res.data.property : item)),
        )
      } else {
        const res = await axios.post(`${API_URL}/api/property/my`, payload, config)
        setProperties((prev) => [res.data.property, ...prev])
      }

      setModalOpen(false)
      setEditingProperty(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save property.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (propertyId) => {
    if (!window.confirm('Are you sure you want to delete this property?')) return
    try {
      await axios.delete(`${API_URL}/api/property/${propertyId}`, { headers })
      setProperties((prev) => prev.filter((property) => property._id !== propertyId))
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete property.')
    }
  }

  const handleStatusChange = async (propertyId, status) => {
    try {
      const res = await axios.patch(
        `${API_URL}/api/property/${propertyId}/status`,
        { status },
        { headers },
      )
      setProperties((prev) =>
        prev.map((property) => (property._id === propertyId ? res.data.property : property)),
      )
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update property status.')
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
            Portfolio Management
          </p>
          <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
            My Properties
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Publish, edit, upload Cloudinary galleries, and manage availability status.
          </p>
        </div>

        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Add new listing
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[380px] items-center justify-center">
          <div className="loader" />
        </div>
      ) : properties.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <Building2 className="mx-auto mb-4 h-10 w-10 text-muted-foreground/40" strokeWidth={1.4} />
          <h2 className="font-serif text-2xl font-normal text-foreground">No listings yet</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">
            Create your first property listing to showcase it to verified buyers.
          </p>
          <Button className="mt-6" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Add property
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {properties.map((property) => {
            const isSold = property.status === 'sold'
            const baths = property.bathrooms || Math.max(1, (parseInt(property.bhk, 10) || 1) - 1)
            return (
              <article
                key={property._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)] transition hover:shadow-[0_18px_36px_-18px_rgba(20,20,19,0.14)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  {property.images?.[0] ? (
                    <img
                      src={property.images[0]}
                      alt={property.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <Building2 className="h-12 w-12 opacity-30" />
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/65 to-transparent" />

                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <Badge
                      variant={isSold ? 'solid' : 'glass'}
                      className="text-[10px] uppercase tracking-wider"
                    >
                      {isSold ? 'Sold' : property.status === 'rent' ? 'For Rent' : 'Available'}
                    </Badge>
                    {property.isVerified && (
                      <Badge
                        variant="glass"
                        className="bg-primary/90 text-white border-primary/40 text-[10px] uppercase tracking-wider"
                      >
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                      </Badge>
                    )}
                  </div>

                  <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between text-white">
                    <p className="font-serif text-2xl font-normal">{formatPrice(property.price)}</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-0.5 text-[11px] backdrop-blur-sm">
                      <Eye className="h-3 w-3" />
                      {property.views || 0}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">
                      {property.propertyType}
                    </p>
                    <h2 className="mt-1 truncate font-serif text-xl font-normal text-foreground">
                      {property.title}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {property.area}, {property.city}
                      </span>
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <BedDouble className="h-3.5 w-3.5" /> {property.bhk || '—'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Bath className="h-3.5 w-3.5" /> {baths}
                      </span>
                      <span className="flex items-center gap-1">
                        <Maximize2 className="h-3.5 w-3.5" /> {property.areaSize || 0} sqft
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-border/70 pt-4">
                    <Select
                      aria-label="Update listing status"
                      value={property.status || 'sale'}
                      onChange={(e) => handleStatusChange(property._id, e.target.value)}
                      className="h-9 flex-1 rounded-full px-3 text-xs font-medium"
                    >
                      <option value="sale">Available</option>
                      <option value="rent">For Rent</option>
                      <option value="sold">Sold</option>
                    </Select>

                    <Button variant="outline" size="sm" onClick={() => openEditModal(property)}>
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(property._id)}
                      title="Delete listing"
                      className="h-9 w-9 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-6 flex items-center justify-between border-b border-border/80 pb-4">
              <div>
                <h2 className="font-serif text-2xl font-normal text-foreground">
                  {editingProperty ? 'Edit property' : 'Add new property'}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Fill in accurate architectural details and upload up to 10 images.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-foreground">Title</label>
                <Input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Sunlit 3BHK Corner Residence"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Description
                </label>
                <Textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="Describe the layout, views, architecture, and neighborhood..."
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Price (INR)
                </label>
                <Input type="number" name="price" value={formData.price} onChange={handleChange} required />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">City</label>
                <Input name="city" value={formData.city} onChange={handleChange} required />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Area / Locality
                </label>
                <Input name="area" value={formData.area} onChange={handleChange} required />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">Pincode</label>
                <Input name="pincode" value={formData.pincode} onChange={handleChange} required />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Property Type
                </label>
                <Select name="propertyType" value={formData.propertyType} onChange={handleChange}>
                  {[
                    'flat',
                    'apartment',
                    'villa',
                    'house',
                    'studio',
                    'penthouse',
                    'office',
                    'townhouse',
                    'plot',
                    'commercial',
                  ].map((item) => (
                    <option key={item} value={item} className="capitalize">
                      {item}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">Status</label>
                <Select name="status" value={formData.status} onChange={handleChange}>
                  <option value="sale">Available (Sale)</option>
                  <option value="rent">For Rent</option>
                  <option value="sold">Sold</option>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">BHK</label>
                <Input name="bhk" value={formData.bhk} onChange={handleChange} placeholder="e.g. 3" />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">Bathrooms</label>
                <Input
                  type="number"
                  name="bathrooms"
                  value={formData.bathrooms}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Area Size (sq ft)
                </label>
                <Input
                  type="number"
                  name="areaSize"
                  value={formData.areaSize}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Furnishing
                </label>
                <Select name="furnishing" value={formData.furnishing} onChange={handleChange}>
                  <option value="furnished">Furnished</option>
                  <option value="semi-furnished">Semi-furnished</option>
                  <option value="unfurnished">Unfurnished</option>
                </Select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Amenities <span className="text-muted-foreground">(comma-separated)</span>
                </label>
                <Input
                  name="amenities"
                  value={formData.amenities}
                  onChange={handleChange}
                  placeholder="Parking, Lift, Gym, Pool, 24/7 Security"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Property Gallery (Cloudinary Upload)
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background px-6 py-7 text-center transition hover:border-primary/40">
                  <Upload className="mb-2 h-6 w-6 text-primary" />
                  <p className="text-sm font-medium text-foreground">Click to select images</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {editingProperty
                      ? `${existingImageCount} existing image${existingImageCount === 1 ? '' : 's'}. Add up to ${availableImageSlots} more.`
                      : `Up to ${MAX_PROPERTY_IMAGES} images (PNG, JPG, WebP, max 5MB each).`}
                  </p>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImagesChange}
                    disabled={availableImageSlots === 0}
                    className="sr-only"
                  />
                </label>
                {imageError && <p className="mt-2 text-xs font-medium text-red-600">{imageError}</p>}

                {imagePreviews.length > 0 && (
                  <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                    {imagePreviews.map((item) => (
                      <div
                        key={`${item.file.name}-${item.file.lastModified}`}
                        className="overflow-hidden rounded-xl border border-border bg-background p-1"
                      >
                        <img
                          src={item.url}
                          alt={item.file.name}
                          className="aspect-square w-full rounded-lg object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex justify-end gap-2.5 border-t border-border/80 pt-5 sm:col-span-2">
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving property...' : editingProperty ? 'Update property' : 'Publish property'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default SellerListings
