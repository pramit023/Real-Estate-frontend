import React from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, Building2, MessageSquare, Compass, ArrowRight } from 'lucide-react'
import Navbar from '@/components/common/Navbar'
import Footer from '@/components/common/Footer'
import { FadeIn, SectionHeader } from '@/components/ui/reveal'
import { Button } from '@/components/ui/button'
import architecturalImg from '@/assets/bannerimage.png'

const values = [
  {
    icon: ShieldCheck,
    title: 'Trust before volume',
    desc: 'Every seller account is reviewed by our administration team, and every residence is moderated before reaching public search.',
  },
  {
    icon: Building2,
    title: 'Design-led presentation',
    desc: 'High-resolution photography, structured architectural specifications, and honest pricing put the property first.',
  },
  {
    icon: MessageSquare,
    title: 'Direct communication',
    desc: 'Buyers inquire and chat straight with verified owners — eliminating broken handoffs and redundant intermediaries.',
  },
  {
    icon: Compass,
    title: 'Built for clarity',
    desc: 'From first search to final status update, our dashboards keep buyers, sellers, and administrators aligned.',
  },
]

const AboutUs = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="py-16 sm:py-24">
          <div className="container-luxury">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <FadeIn className="lg:col-span-6">
                <p className="mb-4 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
                  About RealEstate
                </p>
                <h1 className="font-serif text-4xl font-normal tracking-tight text-foreground sm:text-5xl md:text-6xl leading-[1.08] text-balance">
                  A calmer, more transparent way to discover{' '}
                  <span className="italic text-primary">exceptional</span> property.
                </h1>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">
                  RealEstate was built to replace noisy listing portals with a refined marketplace
                  centered on architectural quality, verified seller accountability, and direct
                  conversations.
                </p>
                <div className="mt-9 flex flex-wrap gap-3">
                  <Link to="/properties">
                    <Button>
                      Explore residences
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/contact">
                    <Button variant="outline">Speak with our team</Button>
                  </Link>
                </div>
              </FadeIn>

              <FadeIn delay={0.1} className="lg:col-span-6">
                <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[0_24px_60px_-24px_rgba(20,20,19,0.2)]">
                  <img
                    src={architecturalImg}
                    alt="Modern residential architecture"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="border-y border-border/70 bg-card py-14">
          <div className="container-luxury">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              {[
                { value: '100%', label: 'Moderated seller approvals' },
                { value: '4', label: 'Core property categories' },
                { value: '24h', label: 'Average review turnaround' },
                { value: 'Direct', label: 'Buyer-to-seller messaging' },
              ].map((stat, idx) => (
                <FadeIn key={stat.label} delay={idx * 0.05} className="text-center md:text-left">
                  <p className="font-serif text-3xl font-normal text-foreground sm:text-4xl">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground sm:text-sm">{stat.label}</p>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-20 sm:py-24">
          <div className="container-luxury">
            <FadeIn>
              <SectionHeader
                eyebrow="Our Philosophy"
                title="Principles behind every listing"
                subtitle="Every workflow across our buyer, seller, and admin portals follows four commitments."
              />
            </FadeIn>

            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((item, idx) => {
                const Icon = item.icon
                return (
                  <FadeIn key={item.title} delay={idx * 0.06}>
                    <div className="h-full rounded-2xl border border-border bg-card p-6">
                      <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                        <Icon className="h-5 w-5" strokeWidth={1.7} />
                      </div>
                      <h3 className="font-serif text-xl font-normal text-foreground">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                    </div>
                  </FadeIn>
                )
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="pb-20 sm:pb-24">
          <div className="container-luxury">
            <FadeIn>
              <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-border bg-card p-8 sm:p-12 md:flex-row md:items-center">
                <div className="max-w-xl">
                  <h2 className="font-serif text-3xl font-normal text-foreground">
                    List your property with our approved seller studio
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Upload galleries via Cloudinary, track buyer views, and respond to leads in one
                    unified dashboard.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link to="/register">
                    <Button>Become a seller</Button>
                  </Link>
                  <Link to="/properties">
                    <Button variant="outline">Browse listings</Button>
                  </Link>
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

export default AboutUs
