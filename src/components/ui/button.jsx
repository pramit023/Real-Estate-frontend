import * as React from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = {
  default: 'bg-foreground text-background hover:bg-primary hover:text-white shadow-sm',
  primary: 'bg-primary text-primary-foreground hover:bg-primary-dark shadow-sm',
  secondary: 'bg-muted text-foreground hover:bg-border/80',
  outline: 'border border-border bg-card text-foreground hover:bg-muted/80 hover:border-foreground/25',
  ghost: 'text-foreground hover:bg-muted/80',
  destructive: 'bg-destructive text-destructive-foreground hover:bg-red-800',
  link: 'text-primary underline-offset-4 hover:underline p-0 h-auto',
}

const buttonSizes = {
  default: 'h-10 px-5 py-2 text-sm',
  sm: 'h-8.5 px-3.5 text-xs',
  lg: 'h-12 px-7 text-base',
  icon: 'h-10 w-10 p-0',
}

export const Button = React.forwardRef(
  ({ className, variant = 'default', size = 'default', type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.99]',
        buttonVariants[variant] || buttonVariants.default,
        buttonSizes[size] || buttonSizes.default,
        className,
      )}
      {...props}
    />
  ),
)

Button.displayName = 'Button'

export default Button
