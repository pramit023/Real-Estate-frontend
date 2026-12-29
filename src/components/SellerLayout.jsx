import React, { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  Inbox,
  MessageSquare,
  User,
  LifeBuoy,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react'
import SellerDashboard from '../pages/seller/SellerDashboard'
import SellerInquiries from '../pages/seller/SellerInquiries'
import SellerListings from '../pages/seller/SellerListings'
import SellerMessages from '../pages/seller/SellerMessages'
import SellerProfile from '../pages/seller/SellerProfile'
import SellerSupport from '../pages/seller/SellerSupport'
import PendingApproval from '../pages/seller/PendingApproval'
import { useAuth } from '@/context/AuthContext'
import API_URL from '../../config'
import Logo from '@/components/common/Logo'
import { cn } from '@/lib/utils'

const navItems = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'listings', label: 'My Properties', icon: Building2 },
  { id: 'inquiries', label: 'Inquiries', icon: Inbox },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'support', label: 'Support', icon: LifeBuoy },
]

const SellerLayout = ({ initialSection = 'dashboard' }) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState(initialSection)
  const [sellerStatus, setSellerStatus] = useState(null)
  const [statusLoading, setStatusLoading] = useState(true)
  const { logout, token, user, setUser } = useAuth()
  const navigate = useNavigate()

  const loadSellerStatus = useCallback(async () => {
    if (!token) return
    setStatusLoading(true)
    try {
      const res = await axios.get(`${API_URL}/api/seller/status`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.data.success) {
        setSellerStatus(res.data.seller)
        setUser(res.data.seller)
        const storage = localStorage.getItem('token') ? localStorage : sessionStorage
        storage.setItem('user', JSON.stringify(res.data.seller))
      }
    } catch (err) {
      console.error('Unable to load seller status:', err.response?.data || err.message)
    } finally {
      setStatusLoading(false)
    }
  }, [setUser, token])

  useEffect(() => {
    queueMicrotask(loadSellerStatus)
  }, [loadSellerStatus])

  const handleSectionChange = (section) => {
    setActiveSection(section)
    setMenuOpen(false)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isApproved = Boolean(sellerStatus?.isApproved ?? user?.isApproved)

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Mobile Backdrop */}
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
              Seller Studio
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

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Seller navigation">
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
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-background p-2.5">
            <img
              src={
                user?.profilePic ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Seller')}&background=0f766e&color=fff`
              }
              alt={user?.name || 'Seller'}
              className="h-9 w-9 rounded-full object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-foreground">{user?.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">{user?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card py-2.5 text-xs font-medium text-muted-foreground transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-[264px]">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/90 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground hover:bg-muted"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-serif text-lg text-foreground">Seller Studio</span>
          <div className="w-9" />
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-5 sm:p-8 lg:p-10">
          {statusLoading ? (
            <div className="flex min-h-[420px] items-center justify-center">
              <div className="loader" />
            </div>
          ) : !isApproved ? (
            <PendingApproval
              userName={sellerStatus?.name || user?.name || 'Seller'}
              onCheckStatus={loadSellerStatus}
              onOpenSupport={() => setActiveSection('support')}
            />
          ) : (
            <>
              {activeSection === 'dashboard' && (
                <SellerDashboard onAddNew={() => setActiveSection('listings')} />
              )}
              {activeSection === 'listings' && <SellerListings />}
              {activeSection === 'inquiries' && (
                <SellerInquiries onOpenMessages={() => setActiveSection('messages')} />
              )}
              {activeSection === 'messages' && <SellerMessages />}
              {activeSection === 'profile' && <SellerProfile />}
              {activeSection === 'support' && <SellerSupport />}
            </>
          )}
        </main>
      </div>
    </div>
  )
}

export default SellerLayout
