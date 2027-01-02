import { deadlinesForClass } from '../../features/academics/deadlineDates'
import { useDeadlineNow } from '../../features/academics/useDeadlineNow'
import type { StudentClass } from '../../features/classes/classSelection'
import { SectionHeading } from '../ui/SectionHeading'
import { EmptyState } from '../ui/StateMessage'
import { ResourceRegion } from '../ui/ResourceRegion'
import type { AcademicResource } from '../../features/academics/useAcademicResource'
import type { DeadlinePreview, TimetableReference } from '../../features/academics/types'
import { TimetableImageViewer } from './TimetableImageViewer'
import { DeadlineCard } from './DeadlineCard'

type ResourceProps<T> = {
  resource: AcademicResource<T>
  retry: () => void
}

export function TimetableSection({ resource, retry }: ResourceProps<TimetableReference | null>) {
  return (
    <section className="class-overview-section" aria-labelledby="timetable-heading">
      <SectionHeading>
        <span id="timetable-heading">Class timetable</span>
      </SectionHeading>
      <div className="class-overview-content">
        <ResourceRegion label="Timetable" state={resource.state} onRetry={retry}
          loadingLabel="Loading timetable" errorTitle="Couldn’t load the timetable">
            {resource.state === 'ready' && (resource.data?.imageUrl.trim() ? (
              <TimetableImageViewer
                key={resource.data.imageUrl}
                imageUrl={resource.data.imageUrl}
                description={resource.data.description || 'Class timetable'}
              />
            ) : (
              <EmptyState
                title="No timetable available"
                description="The class timetable will appear here when it has been provided."
              />
            ))}
        </ResourceRegion>
      </div>
    </section>
  )
}

export function UpcomingDeadlinesSection({ resource, retry, classId }: ResourceProps<readonly DeadlinePreview[]> & { classId: StudentClass }) {
  const now = useDeadlineNow()
  const deadlines = resource.state === 'ready' ? deadlinesForClass(resource.data, classId, now) : []

  return (
    <section className="class-overview-section" aria-labelledby="deadlines-heading">
      <SectionHeading>
        <span id="deadlines-heading">Deadlines</span>
      </SectionHeading>
      <div className="class-overview-content deadline-preview-list">
        <ResourceRegion label="Deadlines" state={resource.state} onRetry={retry}
          loadingLabel="Loading deadlines" errorTitle="Couldn’t load deadlines">
            {resource.state === 'ready' && (deadlines.length ? (
              <ul className="deadline-preview-items">
                {deadlines.map((deadline) => <li key={deadline.id}><DeadlineCard deadline={deadline} classId={classId} now={now} /></li>)}
              </ul>
            ) : (
              <EmptyState
                title="No deadlines available"
                description="Deadlines for this class will appear here when they have been added."
              />
            ))}
        </ResourceRegion>
      </div>
    </section>
  )
}
