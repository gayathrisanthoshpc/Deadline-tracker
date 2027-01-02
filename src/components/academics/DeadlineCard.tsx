import { deadlineStatus, formatDeadlineDate } from '../../features/academics/deadlineDates'
import type { DeadlinePreview } from '../../features/academics/types'
import { classNames, deadlineUrl } from '../../features/classes/classSelection'
import type { StudentClass } from '../../features/classes/classSelection'
import { Badge } from '../ui/Badge'

type DeadlineCardProps = {
  deadline: DeadlinePreview
  classId: StudentClass
  now: number
}

export function DeadlineCard({ deadline, classId, now }: DeadlineCardProps) {
  const status = deadlineStatus(deadline.dueDate, deadline.dueTime, now)
  const date = formatDeadlineDate(deadline.dueDate, deadline.dueTime)
  const dateTime = date && deadline.dueDate
    ? `${deadline.dueDate}${deadline.dueTime ? `T${deadline.dueTime}+05:30` : ''}` : undefined

  return (
    <article className="deadline-card">
      <div className="deadline-card-top">
        {deadline.category && <span className="deadline-category">{deadline.category}</span>}
        <Badge tone={status.tone}>{status.label}</Badge>
      </div>
      <h3>{deadline.title}</h3>
      <dl className="deadline-meta">
        <div>
          <dt>Due</dt>
          <dd>{date ? <time dateTime={dateTime}>{date}</time> : 'Date unavailable'}</dd>
        </div>
        {deadline.creator && <div><dt>Added by</dt><dd>{deadline.creator}</dd></div>}
        <div>
          <dt>Classes</dt>
          <dd>{deadline.targetClasses.map((target) => classNames[target]).join(', ')}</dd>
        </div>
      </dl>
      <a className="student-text-link" href={deadlineUrl(classId, deadline.id)} aria-label={`View details for ${deadline.title}`}>
        View details
      </a>
    </article>
  )
}
