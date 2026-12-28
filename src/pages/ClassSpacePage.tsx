import { ArrowIcon } from '../components/student/ArrowIcon'
import { Card } from '../components/ui/Card'
import { classNames, classUrl } from '../features/classes/classSelection'
import type { StudentClass } from '../features/classes/classSelection'

type ClassSpacePageProps = {
  studentClass: StudentClass
  saved: boolean
}

export function ClassSpacePage({ studentClass, saved }: ClassSpacePageProps) {
  const otherClass = studentClass === 'it-a' ? 'it-b' : 'it-a'

  return (
    <section className="student-class-space" aria-labelledby="class-title">
      <p className="student-eyebrow">Class space</p>
      <h1 id="class-title">{classNames[studentClass]}</h1>
      <p className="student-lead">B.Tech Information Technology</p>
      <Card className="class-space-card">
        <h2>Your selected section</h2>
        <p>You’re viewing {classNames[studentClass]}. Switch sections whenever you need to.</p>
        {!saved && <p role="status">Your browser couldn’t save this selection for your next visit.</p>}
        <a className="student-text-link" href={classUrl(otherClass)}>
          Switch to {classNames[otherClass]} <ArrowIcon />
        </a>
      </Card>
    </section>
  )
}
