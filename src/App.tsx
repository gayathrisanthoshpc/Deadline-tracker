import { useState } from 'react'
import { Badge } from './components/ui/Badge'
import { Button } from './components/ui/Button'
import { Card } from './components/ui/Card'
import { PageContainer } from './components/ui/PageContainer'
import { SectionHeading } from './components/ui/SectionHeading'
import { EmptyState, ErrorState, LoadingState } from './components/ui/StateMessage'

const palette = [
  { name: 'Espresso', color: 'var(--ref-espresso)' },
  { name: 'Lavender', color: 'var(--ref-lavender)' },
  { name: 'Taupe', color: 'var(--ref-taupe)' },
  { name: 'Sand', color: 'var(--ref-sand)' },
  { name: 'Cream', color: 'var(--ref-cream)' },
  { name: 'Ivory', color: 'var(--ref-ivory)' },
  { name: 'Mushroom', color: 'var(--ref-mushroom)' },
]

function App() {
  const [confirmed, setConfirmed] = useState(false)

  return (
    <>
      <header className="foundation-header">
        <PageContainer className="foundation-masthead">
          <div className="foundation-brand">
            <span className="foundation-wordmark">CUSAT</span>
            <span className="foundation-brand-detail">B.Tech · Information Technology</span>
          </div>
          <span className="foundation-edition">Interface foundation</span>
        </PageContainer>
      </header>
      <main>
        <PageContainer>
          <section className="foundation-intro" aria-labelledby="foundation-title">
            <div>
              <p className="foundation-kicker">Shared design system</p>
              <h1 id="foundation-title">Deadline Tracker</h1>
              <p className="foundation-lead">
                A warm, readable foundation for the student experience.
              </p>
            </div>
            <div className="foundation-palette">
              <p className="foundation-caption">Reference palette</p>
              <ul aria-label="Reference colors">
                {palette.map(({ name, color }) => (
                  <li key={name}>
                    <span className="foundation-swatch" style={{ background: color }} aria-hidden="true" />
                    <span className="sr-only">{name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <section className="foundation-section" aria-labelledby="primitives-label">
            <p id="primitives-label" className="foundation-kicker">01 / Interface elements</p>
            <div className="foundation-grid">
              <Card>
                <SectionHeading description="Buttons share a consistent focus and sizing system.">
                  Actions
                </SectionHeading>
                <div className="foundation-actions">
                  <Button onClick={() => setConfirmed(true)}>Confirm</Button>
                  <Button variant="secondary" onClick={() => setConfirmed(false)}>Reset</Button>
                  <Button variant="quiet" disabled>Unavailable</Button>
                </div>
                <p className="foundation-note" role="status">
                  {confirmed ? 'Action confirmed.' : 'Try the action controls.'}
                </p>
              </Card>
              <Card>
                <SectionHeading description="Labels pair readable text with a distinct tone.">
                  Badges
                </SectionHeading>
                <div className="foundation-actions">
                  <Badge>Neutral</Badge>
                  <Badge tone="positive">Positive</Badge>
                  <Badge tone="attention">Attention</Badge>
                  <Badge tone="critical">Critical</Badge>
                </div>
              </Card>
            </div>
          </section>
          <section className="foundation-section foundation-states" aria-label="State examples">
            <p className="foundation-kicker">02 / State messages</p>
            <div className="foundation-state-grid">
              <EmptyState title="Nothing here yet" description="Content will appear here when available." />
              <LoadingState label="Loading content" />
              <ErrorState
                title="Unable to load"
                description="Please try again later."
                announce={false}
              />
            </div>
          </section>
        </PageContainer>
      </main>
    </>
  )
}

export default App
