import { useEffect, useRef } from 'react'
import { StudentLayout } from './components/student/StudentLayout'
import { useClassNavigation } from './features/classes/useClassNavigation'
import { ClassSpacePage } from './pages/ClassSpacePage'
import { StudentHomePage } from './pages/StudentHomePage'
import { DeadlineDetailsPage, InvalidDeadlinePage } from './pages/DeadlineDetailsPage'
import { mockAcademicData } from './features/academics/mockAcademicData'
import type { AcademicDataSource } from './features/academics/types'

function App({ academicData = mockAcademicData }: { academicData?: AcademicDataSource }) {
  const { currentClass, deadlineId, invalidDeadline, lastClass, saved } = useClassNavigation()
  const mainRef = useRef<HTMLElement>(null)
  const route = JSON.stringify([currentClass, invalidDeadline, deadlineId])
  const previousRoute = useRef(route)

  useEffect(() => {
    if (previousRoute.current !== route) {
      mainRef.current?.focus()
      previousRoute.current = route
    }
  }, [route])

  return (
    <StudentLayout mainRef={mainRef} inClass={currentClass !== null}>
      {currentClass && invalidDeadline ? (
        <InvalidDeadlinePage studentClass={currentClass} />
      ) : currentClass && deadlineId ? (
        <DeadlineDetailsPage key={`${currentClass}/${deadlineId}`} studentClass={currentClass} deadlineId={deadlineId} source={academicData} />
      ) : currentClass ? (
        <ClassSpacePage studentClass={currentClass} saved={saved} source={academicData} />
      ) : (
        <StudentHomePage lastClass={lastClass} />
      )}
    </StudentLayout>
  )
}

export default App
