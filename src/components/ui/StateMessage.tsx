import type { ReactNode } from 'react'

export type EmptyStateProps = {
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="ui-state">
      <p className="ui-state-title">{title}</p>
      {description && <p>{description}</p>}
      {action}
    </div>
  )
}

export type LoadingStateProps = {
  label?: string
}

export function LoadingState({ label = 'Loading' }: LoadingStateProps) {
  return (
    <div className="ui-state ui-state--loading" role="status">
      <span className="ui-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export type ErrorStateProps = {
  title: string
  description?: string
  action?: ReactNode
  announce?: boolean
}

export function ErrorState({ title, description, action, announce = true }: ErrorStateProps) {
  return (
    <div className="ui-state ui-state--error" role={announce ? 'alert' : undefined}>
      <p className="ui-state-title">{title}</p>
      {description && <p>{description}</p>}
      {action}
    </div>
  )
}
