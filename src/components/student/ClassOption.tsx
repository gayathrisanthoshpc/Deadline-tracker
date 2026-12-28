import { Badge } from '../ui/Badge'
import { classNames, classUrl } from '../../features/classes/classSelection'
import type { StudentClass } from '../../features/classes/classSelection'
import { ArrowIcon } from './ArrowIcon'

type ClassOptionProps = {
  studentClass: StudentClass
  lastSelected: boolean
}

export function ClassOption({ studentClass, lastSelected }: ClassOptionProps) {
  const section = studentClass === 'it-a' ? 'A' : 'B'

  return (
    <a className={`class-option class-option--${section.toLowerCase()}`} href={classUrl(studentClass)}>
      <div className="class-option-top">
        <span className="student-eyebrow">Section {section}</span>
        {lastSelected && <Badge>Last selected</Badge>}
      </div>
      <h3>{classNames[studentClass]}</h3>
      <p>B.Tech Information Technology</p>
      <div className="class-option-action">
        <span>Open class space</span>
        <ArrowIcon />
      </div>
    </a>
  )
}
