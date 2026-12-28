import { useEffect, useState } from 'react'
import { deadlinesForClass } from '../../features/academics/deadlineDates'
import type { StudentClass } from '../../features/classes/classSelection'
import { Button } from '../ui/Button'
import { SectionHeading } from '../ui/SectionHeading'
import { EmptyState, ErrorState, LoadingState } from '../ui/StateMessage'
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
        {resource.state === 'loading' && <LoadingState label="Loading timetable" />}
        {resource.state === 'error' && (
          <ErrorState title="Couldn’t load the timetable" action={<Button variant="secondary" onClick={retry}>Try again</Button>} />
        )}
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
      </div>
    </section>
  )
}

export function UpcomingDeadlinesSection({ resource, retry, classId }: ResourceProps<readonly DeadlinePreview[]> & { classId: StudentClass }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    let timer = window.setTimeout(tick, 60_000 - Date.now() % 60_000)
    function tick() {
      setNow(Date.now())
      timer = window.setTimeout(tick, 60_000 - Date.now() % 60_000)
    }
    return () => window.clearTimeout(timer)
  }, [])
  const deadlines = resource.state === 'ready' ? deadlinesForClass(resource.data, classId, now) : []

  return (
    <section className="class-overview-section" aria-labelledby="deadlines-heading">
      <SectionHeading>
        <span id="deadlines-heading">Deadlines</span>
      </SectionHeading>
      <div className="class-overview-content deadline-preview-list">
        {resource.state === 'loading' && <LoadingState label="Loading deadlines" />}
        {resource.state === 'error' && (
          <ErrorState title="Couldn’t load deadlines" action={<Button variant="secondary" onClick={retry}>Try again</Button>} />
        )}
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
      </div>
    </section>
  )
}
