import { ClassOption } from '../components/student/ClassOption'
import { SectionHeading } from '../components/ui/SectionHeading'
import { classes } from '../features/classes/classSelection'
import type { StudentClass } from '../features/classes/classSelection'

type StudentHomePageProps = {
  lastClass: StudentClass | null
}

export function StudentHomePage({ lastClass }: StudentHomePageProps) {
  return (
    <>
      <section className="student-intro" aria-labelledby="home-title">
        <p className="student-eyebrow">Student home</p>
        <h1 id="home-title">Choose your class.</h1>
        <p className="student-lead">
          Select your IT section to open its class space. You can switch sections at any time.
        </p>
      </section>
      <section className="student-classes" aria-labelledby="classes-title">
        <SectionHeading description="B.Tech Information Technology">
          <span id="classes-title">Class sections</span>
        </SectionHeading>
        <div className="class-options">
          {classes.map((studentClass) => (
            <ClassOption key={studentClass} studentClass={studentClass} lastSelected={lastClass === studentClass} />
          ))}
        </div>
        <p className="student-storage-note">Your last selection is remembered on this device when browser storage is available.</p>
      </section>
    </>
  )
}
