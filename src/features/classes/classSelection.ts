export const classes = ['it-a', 'it-b'] as const
export type StudentClass = (typeof classes)[number]

export const classNames: Record<StudentClass, string> = {
  'it-a': 'IT A',
  'it-b': 'IT B',
}

const storageKey = 'deadline-tracker:selected-class'

export function isStudentClass(value: string | null): value is StudentClass {
  return value === 'it-a' || value === 'it-b'
}

export function classUrl(studentClass: StudentClass) {
  return `#/class/${studentClass}`
}

export type ClassRoute =
  | { kind: 'home' }
  | { kind: 'class'; classId: StudentClass }
  | { kind: 'deadline'; classId: StudentClass; deadlineId: string }
  | { kind: 'invalid-deadline'; classId: StudentClass }

export function classRouteFromHash(hash: string): ClassRoute {
  const match = /^#\/class\/(it-a|it-b)(.*)$/.exec(hash)
  if (!match || !isStudentClass(match[1])) return { kind: 'home' }
  const classId = match[1]
  if (!match[2]) return { kind: 'class', classId }
  if (match[2] !== '/deadline' && !match[2].startsWith('/deadline/')) return { kind: 'home' }
  const encodedId = match[2].slice('/deadline/'.length)
  if (!encodedId || encodedId.includes('/')) return { kind: 'invalid-deadline', classId }
  try {
    const deadlineId = decodeURIComponent(encodedId)
    return deadlineId ? { kind: 'deadline', classId, deadlineId } : { kind: 'invalid-deadline', classId }
  } catch {
    return { kind: 'invalid-deadline', classId }
  }
}

export function classFromHash(hash: string): StudentClass | null {
  const route = classRouteFromHash(hash)
  return route.kind === 'class' || route.kind === 'deadline' ? route.classId : null
}

export function deadlineUrl(studentClass: StudentClass, id: string) {
  return `${classUrl(studentClass)}/deadline/${encodeURIComponent(id)}`
}

export function deadlineIdFromHash(hash: string): string | null {
  const route = classRouteFromHash(hash)
  return route.kind === 'deadline' ? route.deadlineId : null
}

export function readSelectedClass(): StudentClass | null {
  try {
    const value = window.localStorage.getItem(storageKey)
    return isStudentClass(value) ? value : null
  } catch {
    return null
  }
}

export function saveSelectedClass(studentClass: StudentClass): boolean {
  try {
    window.localStorage.setItem(storageKey, studentClass)
    return true
  } catch {
    return false
  }
}
