import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Building2,
  MessageSquare,
  Mail,
  LogOut,
  Menu,
  X,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  BadgeCheck,
} from 'lucide-react'
import API_URL from '../../config'
import AdminUser from '../pages/admin/AdminUser'
import SellerRequest from '../pages/admin/SellerRequest'
import AdminProperties from '../pages/admin/AdminProperties'
import AdminInquiries from '../pages/admin/AdminInquiries'
import AdminContact from '../pages/admin/AdminContact'
import { useAuth } from '@/context/AuthContext'
import Logo from '@/components/common/Logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'seller-requests', label: 'Seller Requests', icon: UserCheck },
  { id: 'properties', label: 'Moderation', icon: Building2 },
  { id: 'inquiries', label: 'Inquiries', icon: MessageSquare },
  { id: 'contact', label: 'Contact Inbox', icon: Mail },
]

const systemServices = [
  { name: 'MongoDB Database', status: 'Online' },
  { name: 'Cloudinary Media', status: 'Online' },
  { name: 'Authentication API', status: 'Online' },
  { name: 'Brevo Mail Service', status: 'Configured' },
]

const AdminLayout = ({ initialSection = 'overview' }) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState(initialSection)
  const [stats, setStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(false)
  const { logout, token } = useAuth()

  const loadStats = useCallback(async () => {
    if (!token) return
    setStatsLoading(true)
    try {
      const res = await axios.get(`${API_URL}/api/admin/dashboard-stats`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.data?.success) {
        setStats(res.data.stats)
      }
    } catch (err) {
      console.error('Failed to load admin stats:', err.response?.data || err.message)
    } finally {
      setStatsLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (activeSection === 'overview') {
      queueMicrotask(loadStats)
    }
  }, [activeSection, loadStats])

  const handleSectionChange = (section) => {
    setActiveSection(section)
    setMenuOpen(false)
  }

  const statCards = [
    { key: 'totalUsers', label: 'Total Users', icon: Users },
    { key: 'totalProperties', label: 'Total Properties', icon: Building2 },
    { key: 'activeListings', label: 'Active Listings', icon: CheckCircle2 },
    { key: 'soldProperties', label: 'Sold Properties', icon: BadgeCheck },
  ]

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-50 flex w-[264px] flex-col border-r border-border bg-card transition-transform duration-300 ease-out lg:translate-x-0',
          menuOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-[72px] items-center justify-between border-b border-border/80 px-6">
          <div>
            <Logo />
            <p className="mt-0.5 pl-11.5 text-[10px] font-semibold tracking-[0.16em] uppercase text-muted-foreground">
              Admin Console
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSectionChange(item.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-light text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={1.75} />
                <span>{item.label}</span>
              </button>
            )
          })}

          <div className="my-4 border-t border-border/70" />

          <Link
            to="/"
            className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <span>Public Marketplace</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </nav>

        <div className="border-t border-border/80 p-4">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card py-2.5 text-xs font-medium text-muted-foreground transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/90 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground hover:bg-muted"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-serif text-lg text-foreground">Admin Console</span>
          <div className="w-9" />
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-5 sm:p-8 lg:p-10">
          {activeSection === 'overview' && (
            <div className="space-y-9">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
                    Platform Administration
                  </p>
                  <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
                    Admin Overview
                  </h1>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    Live metrics across users, moderated residences, and marketplace health.
                  </p>
                </div>

                <Button variant="outline" onClick={loadStats} disabled={statsLoading}>
                  <RefreshCw className={cn('h-4 w-4', statsLoading && 'animate-spin')} />
                  Refresh metrics
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((card) => {
                  const Icon = card.icon
                  return (
                    <div
                      key={card.key}
                      className="rounded-2xl border border-border bg-card p-6 shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)]"
                    >
                      <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                        <Icon className="h-5 w-5" strokeWidth={1.7} />
                      </div>
                      <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
                      <p className="mt-1.5 font-serif text-3xl font-normal text-foreground">
                        {statsLoading ? '—' : stats?.[card.key] ?? 0}
                      </p>
                    </div>
                  )
                })}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-2xl border border-border bg-card p-6">
                  <h2 className="mb-5 font-serif text-2xl font-normal text-foreground">
                    System Status
                  </h2>
                  <div className="space-y-3">
                    {systemServices.map((service) => (
                      <div
                        key={service.name}
                        className="flex items-center justify-between rounded-xl border border-border/70 bg-background px-4 py-3.5 text-sm"
                      >
                        <span className="font-medium text-foreground">{service.name}</span>
                        <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700">
                          <span className="h-2 w-2 rounded-full bg-emerald-500" />
                          {service.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-border bg-card p-6">
                  <h2 className="mb-2 font-serif text-2xl font-normal text-foreground">
                    Quick Moderation Actions
                  </h2>
                  <p className="mb-6 text-sm text-muted-foreground">
                    Jump straight to pending approvals, property reviews, or user inquiries.
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <Button variant="outline" onClick={() => handleSectionChange('seller-requests')}>
                      <UserCheck className="h-4 w-4" />
                      Seller requests
                    </Button>
                    <Button variant="outline" onClick={() => handleSectionChange('properties')}>
                      <Building2 className="h-4 w-4" />
                      Review listings
                    </Button>
                    <Button variant="outline" onClick={() => handleSectionChange('inquiries')}>
                      <MessageSquare className="h-4 w-4" />
                      View inquiries
                    </Button>
                    <Button variant="outline" onClick={() => handleSectionChange('contact')}>
                      <Mail className="h-4 w-4" />
                      Contact inbox
                    </Button>
                  </div>
                </section>
              </div>
            </div>
          )}

          {activeSection === 'users' && <AdminUser />}
          {activeSection === 'seller-requests' && <SellerRequest />}
          {activeSection === 'properties' && <AdminProperties />}
          {activeSection === 'inquiries' && <AdminInquiries />}
          {activeSection === 'contact' && <AdminContact />}
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
