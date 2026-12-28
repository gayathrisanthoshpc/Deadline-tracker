import type { ReactNode } from 'react'

export type SectionHeadingProps = {
  children: ReactNode
  description?: string
  level?: 2 | 3
}

export function SectionHeading({ children, description, level = 2 }: SectionHeadingProps) {
  const Heading = level === 2 ? 'h2' : 'h3'
  return (
    <div className="ui-section-heading">
      <Heading>{children}</Heading>
      {description && <p>{description}</p>}
    </div>
  )
}
