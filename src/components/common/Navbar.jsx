import React, { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X, Heart, MessageSquare, LogOut, LayoutDashboard, User } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import Logo from './Logo'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { user, logout } = useAuth()
  const reduce = useReducedMotion()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const getLinks = () => {
    if (user?.role === 'buyer') {
      return [
        { to: '/', label: 'Home' },
        { to: '/properties', label: 'Properties' },
        { to: '/buyer-dashboard', label: 'Dashboard' },
        { to: '/wishlist', label: 'Saved' },
        { to: '/about', label: 'About' },
        { to: '/contact', label: 'Contact' },
      ]
    }
    if (user?.role === 'seller') {
      return [
        { to: '/', label: 'Home' },
        { to: '/properties', label: 'Properties' },
        { to: '/about', label: 'About' },
        { to: '/contact', label: 'Contact' },
        { to: '/dashboard', label: 'Seller Studio' },
      ]
    }
    if (user?.role === 'admin') {
      return [
        { to: '/', label: 'Home' },
        { to: '/properties', label: 'Properties' },
        { to: '/about', label: 'About' },
        { to: '/admin-dashboard', label: 'Admin Panel' },
      ]
    }
    return [
      { to: '/', label: 'Home' },
      { to: '/properties', label: 'Properties' },
      { to: '/about', label: 'About' },
      { to: '/contact', label: 'Contact' },
    ]
  }

  const links = getLinks()

  const avatarSrc =
    user?.profilePic ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=0f766e&color=fff`

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 w-full transition-all duration-300',
          scrolled
            ? 'border-b border-border/80 bg-background/88 backdrop-blur-md shadow-[0_1px_12px_rgba(20,20,19,0.04)]'
            : 'border-b border-transparent bg-background/70 backdrop-blur-sm',
        )}
      >
        <div className="container-luxury flex h-[72px] items-center justify-between gap-4">
          <Logo />

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200',
                    isActive
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            {!user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="text-sm font-medium">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" className="h-9 px-5 text-sm">
                    Get started
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                {user.role === 'buyer' && (
                  <>
                    <Link
                      to="/wishlist"
                      aria-label="Saved properties"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:border-foreground/20 hover:text-foreground"
                    >
                      <Heart className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/chat-messages"
                      aria-label="Messages"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:border-foreground/20 hover:text-foreground"
                    >
                      <MessageSquare className="h-4 w-4" />
                    </Link>
                  </>
                )}

                <Link
                  to={
                    user.role === 'admin'
                      ? '/admin-dashboard'
                      : user.role === 'seller'
                        ? '/seller/profile'
                        : '/profile'
                  }
                  className="flex items-center gap-2.5 rounded-full border border-border bg-card py-1 pl-1 pr-3 transition hover:border-foreground/25"
                >
                  <img
                    src={avatarSrc}
                    alt={user.name || 'Profile'}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                  <span className="max-w-[110px] truncate text-xs font-medium text-foreground">
                    {user.name}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={logout}
                  aria-label="Logout"
                  title="Logout"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Mobile Toggle */}
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted lg:hidden"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[100] bg-foreground/30 backdrop-blur-[2px] lg:hidden"
            />
            <motion.aside
              initial={reduce ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 right-0 bottom-0 z-[110] flex w-[300px] max-w-[85vw] flex-col border-l border-border bg-background p-6 shadow-2xl lg:hidden"
            >
              <div className="mb-8 flex items-center justify-between">
                <Logo onClick={() => setIsOpen(false)} />
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close navigation drawer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground hover:bg-muted"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <nav className="flex flex-1 flex-col gap-1.5" aria-label="Mobile navigation">
                {links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={() => setIsOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary-light text-primary'
                          : 'text-foreground hover:bg-muted',
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}

                {user?.role === 'buyer' && (
                  <>
                    <NavLink
                      to="/chat-messages"
                      onClick={() => setIsOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-primary-light text-primary'
                            : 'text-foreground hover:bg-muted',
                        )
                      }
                    >
                      <MessageSquare className="h-4 w-4" />
                      Messages
                    </NavLink>
                    <NavLink
                      to="/profile"
                      onClick={() => setIsOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-primary-light text-primary'
                            : 'text-foreground hover:bg-muted',
                        )
                      }
                    >
                      <User className="h-4 w-4" />
                      My Profile
                    </NavLink>
                  </>
                )}

                {user?.role === 'seller' && (
                  <NavLink
                    to="/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Seller Dashboard
                  </NavLink>
                )}
              </nav>

              <div className="mt-6 border-t border-border pt-5">
                {user ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={avatarSrc}
                        alt={user.name || 'Profile'}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsOpen(false)
                        logout()
                      }}
                      className="w-full justify-center text-red-700 hover:border-red-200 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    <Link to="/login" onClick={() => setIsOpen(false)}>
                      <Button variant="outline" className="w-full">
                        Sign in
                      </Button>
                    </Link>
                    <Link to="/register" onClick={() => setIsOpen(false)}>
                      <Button className="w-full">Create account</Button>
                    </Link>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export default Navbar
