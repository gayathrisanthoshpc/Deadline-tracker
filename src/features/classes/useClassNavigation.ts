import { useEffect, useState } from 'react'
import { classFromHash, deadlineIdFromHash, readSelectedClass, saveSelectedClass } from './classSelection'
import type { StudentClass } from './classSelection'

type Navigation = {
  currentClass: StudentClass | null
  deadlineId: string | null
  lastClass: StudentClass | null
  saved: boolean
}

export function useClassNavigation(): Navigation {
  const [navigation, setNavigation] = useState<Navigation>(() => {
    const currentClass = classFromHash(window.location.hash)
    return { currentClass, deadlineId: deadlineIdFromHash(window.location.hash), lastClass: currentClass ?? readSelectedClass(), saved: true }
  })

  useEffect(() => {
    function syncLocation() {
      const currentClass = classFromHash(window.location.hash)
      const saved = currentClass ? saveSelectedClass(currentClass) : undefined
      setNavigation((previous) => ({
        currentClass,
        deadlineId: deadlineIdFromHash(window.location.hash),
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
