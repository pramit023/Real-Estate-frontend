import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Mail, MapPin, Phone, Check } from 'lucide-react'
import Logo from './Logo'
import { Button } from '@/components/ui/button'

const Footer = () => {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer className="border-t border-border bg-foreground text-background">
      <div className="container-luxury py-16 sm:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo light className="mb-5" />
            <p className="max-w-xs text-sm leading-relaxed text-white/65">
              A curated real estate marketplace connecting discerning buyers with verified
              apartments, villas, penthouses, and commercial spaces across India.
            </p>
            <div className="mt-6 flex items-center gap-3 text-xs text-white/50">
              <span>Verified listings</span>
              <span aria-hidden="true">•</span>
              <span>Direct seller chat</span>
              <span aria-hidden="true">•</span>
              <span>Zero hidden fees</span>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 text-[11px] font-semibold tracking-[0.16em] uppercase text-white/45">
              Explore
            </h4>
            <ul className="space-y-3 text-sm text-white/75">
              <li>
                <Link to="/" className="cursor-pointer transition-colors duration-200 hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/properties" className="cursor-pointer transition-colors duration-200 hover:text-white">
                  All Properties
                </Link>
              </li>
              <li>
                <Link to="/about" className="cursor-pointer transition-colors duration-200 hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="cursor-pointer transition-colors duration-200 hover:text-white">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 text-[11px] font-semibold tracking-[0.16em] uppercase text-white/45">
              Categories
            </h4>
            <ul className="space-y-3 text-sm text-white/75">
              <li>
                <Link
                  to="/properties?category=Apartment"
                  className="cursor-pointer transition-colors duration-200 hover:text-white"
                >
                  Apartments
                </Link>
              </li>
              <li>
                <Link
                  to="/properties?category=Villa"
                  className="cursor-pointer transition-colors duration-200 hover:text-white"
                >
                  Luxury Villas
                </Link>
              </li>
              <li>
                <Link
                  to="/properties?category=House"
                  className="cursor-pointer transition-colors duration-200 hover:text-white"
                >
                  Houses
                </Link>
              </li>
              <li>
                <Link
                  to="/properties?category=Penthouse"
                  className="cursor-pointer transition-colors duration-200 hover:text-white"
                >
                  Penthouses
                </Link>
              </li>
              <li>
                <Link
                  to="/properties?category=Commercial"
                  className="cursor-pointer transition-colors duration-200 hover:text-white"
                >
                  Commercial
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div className="lg:col-span-4">
            <h4 className="mb-4 text-[11px] font-semibold tracking-[0.16em] uppercase text-white/45">
              Private Dispatch
            </h4>
            <p className="mb-4 text-sm leading-relaxed text-white/65">
              Receive newly verified residences and quarterly market briefings.
            </p>

            {subscribed ? (
              <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-200">
                <Check className="h-4 w-4" />
                Subscribed to our property dispatch.
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 p-1.5 backdrop-blur-sm focus-within:border-white/35"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  aria-label="Email address for newsletter"
                  className="min-w-0 flex-1 bg-transparent px-3.5 text-sm text-white placeholder:text-white/40 outline-none"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="h-9 rounded-full bg-white px-4 text-foreground hover:bg-primary hover:text-white"
                >
                  Join
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </form>
            )}

            <div className="mt-6 space-y-2.5 text-xs text-white/60">
              <div className="flex items-center gap-2.5">
                <Mail className="h-3.5 w-3.5 text-primary-light" />
                <a
                  href="mailto:contact@realestate.com"
                  className="cursor-pointer transition-colors duration-200 hover:text-white"
                >
                  contact@realestate.com
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-3.5 w-3.5 text-primary-light" />
                <a
                  href="tel:+911234567890"
                  className="cursor-pointer transition-colors duration-200 hover:text-white"
                >
                  +91 12345 67890
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-3.5 w-3.5 text-primary-light" />
                <span>123 Architectural Hub, Mumbai, India</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/45 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} RealEstate Platform. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/about" className="cursor-pointer transition-colors duration-200 hover:text-white">
              Privacy Policy
            </Link>
            <Link to="/about" className="cursor-pointer transition-colors duration-200 hover:text-white">
              Terms of Service
            </Link>
            <Link to="/contact" className="cursor-pointer transition-colors duration-200 hover:text-white">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
