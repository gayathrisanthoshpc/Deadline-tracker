import type { ReactNode, RefObject } from 'react'
import { PageContainer } from '../ui/PageContainer'

type StudentLayoutProps = {
  children: ReactNode
  mainRef: RefObject<HTMLElement | null>
  inClass: boolean
}

export function StudentLayout({ children, mainRef, inClass }: StudentLayoutProps) {
  return (
    <div className="student-shell">
      <a
        className="student-skip"
        href="#student-main"
        onClick={(event) => {
          event.preventDefault()
          mainRef.current?.focus()
        }}
      >
        Skip to content
      </a>
      <header className="student-header">
        <PageContainer className="student-masthead">
          <a className="student-brand" href="#/" aria-label="CUSAT Deadline Tracker home">
            <span className="student-wordmark">CUSAT</span>
            <span className="student-brand-name">Deadline Tracker</span>
          </a>
          <nav aria-label="Student navigation">
            {inClass ? (
              <a className="student-nav-link" href="#/">Student home</a>
            ) : (
              <span className="student-nav-label">Student home</span>
            )}
          </nav>
        </PageContainer>
      </header>
      <main id="student-main" ref={mainRef} tabIndex={-1} className="student-main">
        <PageContainer>{children}</PageContainer>
      </main>
      <footer className="student-footer">
        <PageContainer>CUSAT · B.Tech Information Technology</PageContainer>
      </footer>
    </div>
  )
}
