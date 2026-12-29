import { useEffect, useState } from 'react'
import { classRouteFromHash, readSelectedClass, saveSelectedClass } from './classSelection'
import type { StudentClass } from './classSelection'

type Navigation = {
  currentClass: StudentClass | null
  deadlineId: string | null
  invalidDeadline: boolean
  lastClass: StudentClass | null
  saved: boolean
}

export function useClassNavigation(): Navigation {
  const [navigation, setNavigation] = useState<Navigation>(() => {
    const route = classRouteFromHash(window.location.hash)
    const currentClass = route.kind === 'home' ? null : route.classId
    return { currentClass, deadlineId: route.kind === 'deadline' ? route.deadlineId : null, invalidDeadline: route.kind === 'invalid-deadline', lastClass: currentClass ?? readSelectedClass(), saved: true }
  })

  useEffect(() => {
    function syncLocation() {
      const route = classRouteFromHash(window.location.hash)
      const currentClass = route.kind === 'home' ? null : route.classId
      const saved = currentClass ? saveSelectedClass(currentClass) : undefined
      setNavigation((previous) => ({
        currentClass,
        deadlineId: route.kind === 'deadline' ? route.deadlineId : null,
        invalidDeadline: route.kind === 'invalid-deadline',
        lastClass: currentClass ?? previous.lastClass,
        saved: saved ?? previous.saved,
      }))
    }

    // A direct class link is also a selection.
    syncLocation()
    window.addEventListener('hashchange', syncLocation)
    return () => window.removeEventListener('hashchange', syncLocation)
  }, [])

  return navigation
}
