import { useEffect, useRef } from 'react'
import { StudentLayout } from './components/student/StudentLayout'
import { useClassNavigation } from './features/classes/useClassNavigation'
import { ClassSpacePage } from './pages/ClassSpacePage'
import { StudentHomePage } from './pages/StudentHomePage'
import { DeadlineDetailsPage } from './pages/DeadlineDetailsPage'

function App() {
  const { currentClass, deadlineId, lastClass, saved } = useClassNavigation()
  const mainRef = useRef<HTMLElement>(null)
  const route = `${currentClass ?? ''}/${deadlineId ?? ''}`
  const previousRoute = useRef(route)

  useEffect(() => {
    if (previousRoute.current !== route) {
      mainRef.current?.focus()
      previousRoute.current = route
    }
  }, [route])

  return (
    <StudentLayout mainRef={mainRef} inClass={currentClass !== null}>
      {currentClass && deadlineId ? (
        <DeadlineDetailsPage studentClass={currentClass} />
      ) : currentClass ? (
        <ClassSpacePage studentClass={currentClass} saved={saved} />
      ) : (
        <StudentHomePage lastClass={lastClass} />
      )}
    </StudentLayout>
  )
}

export default App
