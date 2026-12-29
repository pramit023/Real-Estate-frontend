'use client'

import * as React from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Search, SlidersHorizontal } from 'lucide-react'
import Balancer from 'react-wrap-balancer'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const variantStyles = {
  standard: {
    section: 'pt-14 pb-16 sm:pt-20 sm:pb-24',
    title: 'text-4xl sm:text-5xl md:text-6xl leading-[1.08]',
    description: 'max-w-lg text-sm sm:text-base leading-relaxed',
    header: 'gap-5 sm:gap-6',
    content: 'gap-10 sm:gap-14',
    media: 'max-w-5xl',
    imageAspect: 'aspect-[16/10]',
    bottomTitle: 'text-3xl sm:text-4xl md:text-[2.75rem] leading-[1.12]',
    overlap: 'mt-4',
  },
  compact: {
    section: 'py-12 sm:py-16',
    title: 'text-3xl sm:text-4xl md:text-5xl',
    description: 'max-w-md text-sm',
    header: 'gap-4',
    content: 'gap-8 sm:gap-10',
    media: 'max-w-4xl',
    imageAspect: 'aspect-[16/11]',
    bottomTitle: 'text-2xl sm:text-3xl md:text-4xl',
    overlap: 'mt-3',
  },
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
}

const mediaVariants = {
  hidden: { opacity: 0, y: 24, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
}

function Reveal({ active, variants, className, children }) {
  if (!active) return <div className={className}>{children}</div>
  return (
    <motion.div variants={variants || itemVariants} className={className}>
      {children}
    </motion.div>
  )
}

export function Hero09({
  eyebrow,
  title,
  titleLine2,
  description,
  searchPlaceholder = 'Search by city, neighborhood, or residence...',
  searchButtonText = 'Search',
  searchValue,
  onSearchChange,
  propertyType,
  onPropertyTypeChange,
  onSearchSubmit,
  heroImage,
  fallbackImage,
  heroAlt = 'Modern minimalist residence with clean architecture',
  bottomTitle,
  bottomTitleLine2,
  bottomText,
  stats,
  animation = 'subtle',
  variant = 'standard',
}) {
  const reduce = useReducedMotion()
  const animate = animation === 'subtle' && !reduce
  const vs = variantStyles[variant] || variantStyles.standard
  const [imgFailed, setImgFailed] = React.useState(false)
  const imgSrc = imgFailed && fallbackImage ? fallbackImage : heroImage

  const handleSubmit = (e) => {
    e.preventDefault()
    if (onSearchSubmit) onSearchSubmit(e)
  }

  return (
    <section className="relative isolate w-full overflow-hidden bg-background">
      {/* Subtle architectural grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] opacity-[0.35]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(15, 118, 110, 0.08), transparent 60%)',
        }}
      />

      <motion.div
        className={cn(
          'relative z-10 mx-auto flex max-w-6xl flex-col px-5 sm:px-8',
          vs.section,
          vs.content,
        )}
        variants={animate ? containerVariants : undefined}
        initial={animate ? 'hidden' : false}
        animate={animate ? 'visible' : undefined}
      >
        <Reveal
          active={animate}
          className={cn(
            'mx-auto flex w-full max-w-3xl flex-col items-center text-center',
            vs.header,
          )}
        >
          {eyebrow && (
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 py-1 text-[11px] font-medium tracking-[0.14em] uppercase text-muted-foreground shadow-[0_1px_2px_rgba(20,20,19,0.03)] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              {eyebrow}
            </span>
          )}

          {title && (
            <h1
              className={cn(
                'font-serif font-normal tracking-tight text-foreground text-balance',
                vs.title,
              )}
            >
              <Balancer>{title}</Balancer>
              {titleLine2 && (
                <>
                  <br />
                  <span className="italic text-primary/90">
                    <Balancer>{titleLine2}</Balancer>
                  </span>
                </>
              )}
            </h1>
          )}

          {description && (
            <p className={cn('text-muted-foreground', vs.description)}>
              <Balancer>{description}</Balancer>
            </p>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-2 flex w-full max-w-2xl flex-col gap-2 rounded-3xl border border-border bg-card p-2 shadow-[0_10px_30px_-14px_rgba(20,20,19,0.12)] transition focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-ring/20 sm:flex-row sm:items-center sm:rounded-full"
          >
            <div className="flex flex-1 items-center gap-2.5 pl-3">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <Input
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={onSearchChange}
                className="h-10 flex-1 border-0 bg-transparent px-0 py-0 text-sm shadow-none focus-visible:ring-0"
              />
            </div>

            {onPropertyTypeChange && (
              <div className="flex items-center gap-2 border-t border-border pt-2 pl-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <select
                  aria-label="Property type"
                  value={propertyType}
                  onChange={onPropertyTypeChange}
                  className="h-10 w-full cursor-pointer bg-transparent pr-2 text-sm font-medium text-foreground outline-none sm:w-[145px]"
                >
                  <option value="Select Type">All Types</option>
                  <option value="flat">Apartments</option>
                  <option value="villa">Villas</option>
                  <option value="penthouse">Penthouses</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>
            )}

            <Button type="submit" className="h-10 shrink-0 rounded-full px-6 text-sm">
              {searchButtonText}
            </Button>
          </form>

          {stats && stats.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs text-muted-foreground">
              {stats.map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">{item.value}</span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          )}
        </Reveal>

        {imgSrc && (
          <Reveal active={animate} variants={mediaVariants} className="w-full">
            <div className={cn('relative mx-auto w-full', vs.media)}>
              <div className="hero09-mask relative mx-auto w-full overflow-hidden">
                <img
                  src={imgSrc}
                  alt={heroAlt}
                  decoding="async"
                  onError={() => {
                    if (fallbackImage && !imgFailed) {
                      setImgFailed(true)
                    }
                  }}
                  className={cn('w-full object-cover object-center', vs.imageAspect)}
                />
              </div>
            </div>
          </Reveal>
        )}

        {(bottomTitle || bottomText) && (
          <Reveal active={animate} className="w-full">
            <div
              className={cn(
                'grid grid-cols-1 items-end gap-6 border-t border-border/70 pt-8 lg:grid-cols-2',
                vs.overlap,
              )}
            >
              {bottomTitle && (
                <h2
                  className={cn(
                    'font-serif font-normal tracking-tight text-foreground text-balance',
                    vs.bottomTitle,
                  )}
                >
                  <Balancer>{bottomTitle}</Balancer>
                  {bottomTitleLine2 && (
                    <>
                      <br />
                      <Balancer>{bottomTitleLine2}</Balancer>
                    </>
                  )}
                </h2>
              )}
              {bottomText && (
                <p className="max-w-sm text-sm leading-relaxed text-muted-foreground lg:justify-self-end lg:text-right">
                  <Balancer>{bottomText}</Balancer>
                </p>
              )}
            </div>
          </Reveal>
        )}
      </motion.div>
    </section>
  )
}

export default Hero09
