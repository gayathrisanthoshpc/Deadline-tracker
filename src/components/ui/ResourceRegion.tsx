import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Button } from './Button'
import { ErrorState, LoadingState } from './StateMessage'

type ResourceRegionProps = {
  label: string
  state: 'loading' | 'ready' | 'error'
  onRetry: () => void
  className?: string
  loadingLabel: string
  errorTitle: string
  errorDescription?: string
  children: ReactNode
}

// Keep the retry focus target mounted while its contents change.
export function ResourceRegion({ label, state, onRetry, className, loadingLabel, errorTitle, errorDescription, children }: ResourceRegionProps) {
  const regionRef = useRef<HTMLDivElement>(null)
  const [retried, setRetried] = useState(false)

  function retry() {
    regionRef.current?.focus()
    setRetried(true)
    onRetry()
  }

  return (
    <div ref={regionRef} className={className} role="group" aria-label={label} tabIndex={-1}>
      <span className="sr-only" role="status">{retried && state === 'ready' ? `${label} loaded` : ''}</span>
      {state === 'loading' && <LoadingState label={loadingLabel} />}
      {state === 'error' && <ErrorState title={errorTitle} description={errorDescription} action={<Button variant="secondary" onClick={retry}>Try again</Button>} />}
      {children}
    </div>
  )
}
