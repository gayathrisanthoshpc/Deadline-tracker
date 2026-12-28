import { useCallback } from 'react'
import { AttachmentItem } from '../components/academics/AttachmentItem'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateMessage'
import { deadlineStatus, formatDeadlineDate } from '../features/academics/deadlineDates'
import type { AcademicDataSource, DeadlineDetails } from '../features/academics/types'
import { useAcademicResource } from '../features/academics/useAcademicResource'
import { useDeadlineNow } from '../features/academics/useDeadlineNow'
import { classNames, classUrl } from '../features/classes/classSelection'
import type { StudentClass } from '../features/classes/classSelection'

type DeadlineDetailsPageProps = {
  studentClass: StudentClass
  deadlineId: string
  source: AcademicDataSource
}

export function DeadlineDetailsPage({ studentClass, deadlineId, source }: DeadlineDetailsPageProps) {
  const load = useCallback(async (classId: StudentClass) => {
    const deadline = await source.getDeadline(classId, deadlineId)
    return deadline?.id === deadlineId && deadline.targetClasses.includes(classId) ? deadline : null
  }, [source, deadlineId])
  const { resource, retry } = useAcademicResource(studentClass, load)
  const now = useDeadlineNow()

  return (
    <div className="deadline-details">
      <nav aria-label="Deadline navigation">
        <a className="student-text-link" href={classUrl(studentClass)}>Back to {classNames[studentClass]} overview</a>
      </nav>
      {resource.state === 'loading' && <><h1>Deadline details</h1><LoadingState label="Loading deadline details" /></>}
      {resource.state === 'error' && (
        <><h1>Deadline details</h1><ErrorState title="Couldn’t load deadline details" action={<Button variant="secondary" onClick={retry}>Try again</Button>} /></>
      )}
      {resource.state === 'ready' && (resource.data ? (
        <DeadlineDetailsContent deadline={resource.data} now={now} />
      ) : (
        <><h1>Deadline details</h1><EmptyState title="Deadline not found" description="This deadline may have been removed or may not belong to this class." /></>
      ))}
    </div>
  )
}

export function DeadlineDetailsContent({ deadline, now }: { deadline: DeadlineDetails; now: number }) {
  const status = deadlineStatus(deadline.dueDate, deadline.dueTime, now)
  const date = formatDeadlineDate(deadline.dueDate, deadline.dueTime)
  const dateTime = date && deadline.dueDate
    ? `${deadline.dueDate}${deadline.dueTime ? `T${deadline.dueTime}+05:30` : ''}` : undefined

  return (
    <article>
      <header className="deadline-details-header">
        {deadline.category && <p className="student-eyebrow">{deadline.category}</p>}
        <h1>{deadline.title}</h1>
        <Badge tone={status.tone}>{status.label}</Badge>
      </header>
      <dl className="deadline-meta deadline-details-meta">
        <div><dt>Due</dt><dd>{date ? <time dateTime={dateTime}>{date}</time> : 'Date unavailable'}</dd></div>
        <div><dt>Classes</dt><dd>{deadline.targetClasses.map((target) => classNames[target]).join(', ') || 'Not provided'}</dd></div>
        <div><dt>Added by</dt><dd>{deadline.creator || 'Not provided'}</dd></div>
      </dl>
      <section className="deadline-details-section" aria-labelledby="description-heading">
        <h2 id="description-heading">Description</h2>
        <p className="deadline-description">{deadline.description || 'No description provided.'}</p>
      </section>
      <section className="deadline-details-section" aria-labelledby="attachments-heading">
        <h2 id="attachments-heading">Attachments</h2>
        {deadline.attachments?.length ? (
          <ul className="attachment-list">
            {deadline.attachments.map((attachment, index) => <li key={`${attachment.fileName}-${index}`}><AttachmentItem attachment={attachment} /></li>)}
          </ul>
        ) : <EmptyState title="No attachments available" />}
      </section>
    </article>
  )
}
