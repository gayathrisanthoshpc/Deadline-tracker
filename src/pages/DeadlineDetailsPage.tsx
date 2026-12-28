import { classNames, classUrl } from '../features/classes/classSelection'
import type { StudentClass } from '../features/classes/classSelection'

export function DeadlineDetailsPage({ studentClass }: { studentClass: StudentClass }) {
  return (
    <section className="student-class-space">
      <p className="student-eyebrow">{classNames[studentClass]}</p>
      <h1>Deadline details</h1>
      <p className="student-lead">The full details view will be available here in a future update.</p>
      <a className="student-text-link" href={classUrl(studentClass)}>Back to class overview</a>
    </section>
  )
}
