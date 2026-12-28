import { useAcademicResource } from '../../features/academics/useAcademicResource'
import type { AcademicDataSource } from '../../features/academics/types'
import type { StudentClass } from '../../features/classes/classSelection'
import { TimetableSection, UpcomingDeadlinesSection } from './ClassOverviewSections'

export function ClassOverviewContent({ classId, source }: { classId: StudentClass; source: AcademicDataSource }) {
  const timetable = useAcademicResource(classId, source.getTimetable)
  const deadlines = useAcademicResource(classId, source.getUpcomingDeadlines)

  return (
    <div className="class-overview-grid">
      <TimetableSection resource={timetable.resource} retry={timetable.retry} />
      <UpcomingDeadlinesSection resource={deadlines.resource} retry={deadlines.retry} classId={classId} />
    </div>
  )
}
