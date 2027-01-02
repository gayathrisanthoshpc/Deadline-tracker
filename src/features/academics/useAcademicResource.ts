import { useEffect, useState } from 'react'
import type { StudentClass } from '../classes/classSelection'

export type AcademicResource<T> =
  | { state: 'loading' }
  | { state: 'ready'; data: T }
  | { state: 'error' }

export function useAcademicResource<T>(
  classId: StudentClass,
  load: (classId: StudentClass) => Promise<T>,
) {
  const [resource, setResource] = useState<AcademicResource<T>>({ state: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true

    async function fetchResource() {
      try {
        const data = await load(classId)
        if (active) setResource({ state: 'ready', data })
      } catch {
        if (active) setResource({ state: 'error' })
      }
    }

    void fetchResource()
    return () => { active = false }
  }, [classId, load, attempt])

  function retry() {
    setResource({ state: 'loading' })
    setAttempt((previous) => previous + 1)
  }

  return { resource, retry }
}
