import React from 'react'
import { Clock, RefreshCw, Compass, LifeBuoy } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'

const PendingApproval = ({ userName, onCheckStatus, onOpenSupport }) => {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-10 text-center shadow-[0_18px_40px_-24px_rgba(20,20,19,0.12)]">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-700 border border-amber-200">
          <Clock className="h-7 w-7" strokeWidth={1.6} />
        </div>

        <p className="mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-amber-700">
          Under Review
        </p>
        <h1 className="font-serif text-3xl font-normal text-foreground">Approval pending</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Hello {userName}, your seller account is currently being reviewed by our moderation team.
          Once approved, you&apos;ll unlock full access to publish and manage listings.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button onClick={onCheckStatus}>
            <RefreshCw className="h-4 w-4" />
            Check status
          </Button>
          <Button variant="outline" onClick={() => navigate('/properties')}>
            <Compass className="h-4 w-4" />
            Browse marketplace
          </Button>
        </div>

        <button
          type="button"
          onClick={() => (onOpenSupport ? onOpenSupport() : navigate('/contact'))}
          className="mt-7 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
        >
          <LifeBuoy className="h-3.5 w-3.5" />
          Need help? Contact support
        </button>
      </div>
    </div>
  )
}

export default PendingApproval
