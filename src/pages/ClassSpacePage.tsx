import { ClassOverviewContent } from '../components/academics/ClassOverviewContent'
import { ArrowIcon } from '../components/student/ArrowIcon'
import type { AcademicDataSource } from '../features/academics/types'
import { classNames, classUrl } from '../features/classes/classSelection'
import type { StudentClass } from '../features/classes/classSelection'

type ClassSpacePageProps = {
  studentClass: StudentClass
  saved: boolean
  source: AcademicDataSource
}

export function ClassSpacePage({ studentClass, saved, source }: ClassSpacePageProps) {
  const otherClass = studentClass === 'it-a' ? 'it-b' : 'it-a'

  return (
    <div className="class-overview">
      <header className="student-class-space">
        <p className="student-eyebrow">Class overview</p>
        <h1>{classNames[studentClass]}</h1>
        <p className="student-lead">B.Tech Information Technology</p>
        <div className="class-header-actions">
          <a className="student-text-link" href={classUrl(otherClass)}>
            Switch to {classNames[otherClass]} <ArrowIcon />
          </a>
        </div>
        {!saved && <p className="student-storage-note" role="status">Your browser couldn’t save this selection for your next visit.</p>}
      </header>
      <ClassOverviewContent key={studentClass} classId={studentClass} source={source} />
    </div>
  )
}
