import * as React from 'react'
import { cn } from '@/lib/utils'

export const Input = React.forwardRef(({ className, type = 'text', ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      'flex h-11 w-full rounded-xl border border-border bg-card px-4 py-2 text-sm text-foreground shadow-[0_1px_2px_rgba(20,20,19,0.03)] transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:bg-muted/70 disabled:text-muted-foreground',
      className,
    )}
    {...props}
  />
))

Input.displayName = 'Input'

export const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'flex min-h-[110px] w-full rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground shadow-[0_1px_2px_rgba(20,20,19,0.03)] transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:bg-muted/70 disabled:text-muted-foreground',
      className,
    )}
    {...props}
  />
))

Textarea.displayName = 'Textarea'

export const Select = React.forwardRef(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'flex h-11 w-full appearance-none rounded-xl border border-border bg-card px-4 py-2 text-sm text-foreground shadow-[0_1px_2px_rgba(20,20,19,0.03)] transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:bg-muted/70 disabled:text-muted-foreground',
      className,
    )}
    {...props}
  >
    {children}
  </select>
))

Select.displayName = 'Select'

export default Input
