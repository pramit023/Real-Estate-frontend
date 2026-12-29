import React from 'react'
import { Link } from 'react-router-dom'
import { Building2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const Logo = ({ showText = true, light = false, className, onClick }) => {
  return (
    <Link
      to="/"
      onClick={onClick}
      className={cn(
        'group inline-flex items-center gap-2.5 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 rounded-lg',
        className,
      )}
    >
      <div
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105',
          light
            ? 'bg-white text-foreground'
            : 'bg-foreground text-background group-hover:bg-primary',
        )}
      >
        <Building2 className="h-4.5 w-4.5" strokeWidth={1.75} />
      </div>

      {showText && (
        <span
          className={cn(
            'font-serif text-[1.35rem] font-normal tracking-tight leading-none',
            light ? 'text-white' : 'text-foreground',
          )}
        >
          RealEstate
          <span className={cn(light ? 'text-primary-light' : 'text-primary')}>.</span>
        </span>
      )}
    </Link>
  )
}

export default Logo
