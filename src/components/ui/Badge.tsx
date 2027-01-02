import type { HTMLAttributes } from 'react'

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: 'neutral' | 'positive' | 'attention' | 'critical'
}

export function Badge({ tone = 'neutral', className = '', ...props }: BadgeProps) {
  return <span className={`ui-badge ui-badge--${tone} ${className}`} {...props} />
}
