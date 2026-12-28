import { Button } from '../ui/Button'
import { SectionHeading } from '../ui/SectionHeading'
import { EmptyState, ErrorState, LoadingState } from '../ui/StateMessage'
import type { AcademicResource } from '../../features/academics/useAcademicResource'
import type { DeadlinePreview, TimetableReference } from '../../features/academics/types'
import { TimetableImageViewer } from './TimetableImageViewer'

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

export function UpcomingDeadlinesSection({ resource, retry }: ResourceProps<readonly DeadlinePreview[]>) {
  return (
    <section className="class-overview-section" aria-labelledby="deadlines-heading">
      <SectionHeading>
        <span id="deadlines-heading">Upcoming deadlines</span>
      </SectionHeading>
      <div className="class-overview-content deadline-preview-list">
        {resource.state === 'loading' && <LoadingState label="Loading deadlines" />}
        {resource.state === 'error' && (
          <ErrorState title="Couldn’t load deadlines" action={<Button variant="secondary" onClick={retry}>Try again</Button>} />
        )}
        {resource.state === 'ready' && (resource.data.length ? (
          <ul className="deadline-preview-items">
            {resource.data.map((deadline) => <li key={deadline.id}>{deadline.title}</li>)}
          </ul>
        ) : (
          <EmptyState
            title="No upcoming deadlines"
            description="Upcoming deadlines for this class will appear here."
          />
        ))}
      </div>
    </section>
  )
}
