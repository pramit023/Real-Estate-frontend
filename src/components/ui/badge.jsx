import * as React from 'react'
import { cn } from '@/lib/utils'

const badgeVariants = {
  default: 'bg-muted text-foreground border border-border/70',
  primary: 'bg-primary-light text-primary border border-primary/15',
  solid: 'bg-foreground text-background',
  success: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
  warning: 'bg-amber-50 text-amber-800 border border-amber-200/70',
  destructive: 'bg-red-50 text-red-700 border border-red-200/70',
  outline: 'border border-border bg-transparent text-muted-foreground',
  glass: 'bg-white/90 text-foreground backdrop-blur-md border border-white/60 shadow-sm',
}

export function Badge({ className, variant = 'default', ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium tracking-wide whitespace-nowrap',
        badgeVariants[variant] || badgeVariants.default,
        className,
      )}
      {...props}
    />
  )
}

export default Badge
