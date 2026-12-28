import { useEffect, useRef } from 'react'
import { StudentLayout } from './components/student/StudentLayout'
import { useClassNavigation } from './features/classes/useClassNavigation'
import { ClassSpacePage } from './pages/ClassSpacePage'
import { StudentHomePage } from './pages/StudentHomePage'

function App() {
  const { currentClass, lastClass, saved } = useClassNavigation()
  const mainRef = useRef<HTMLElement>(null)
  const previousClass = useRef(currentClass)

  useEffect(() => {
    if (previousClass.current !== currentClass) {
      mainRef.current?.focus()
      previousClass.current = currentClass
    }
  }, [currentClass])

  return (
    <StudentLayout mainRef={mainRef} inClass={currentClass !== null}>
      {currentClass ? (
        <ClassSpacePage studentClass={currentClass} saved={saved} />
      ) : (
        <StudentHomePage lastClass={lastClass} />
      )}
    </StudentLayout>
  )
}

export default App
