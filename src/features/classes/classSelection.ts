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

export function classFromHash(hash: string): StudentClass | null {
  const match = /^#\/class\/(it-a|it-b)(?:\/deadline\/[^/]+)?$/.exec(hash)
  return match && isStudentClass(match[1]) ? match[1] : null
}

export function deadlineUrl(studentClass: StudentClass, id: string) {
  return `${classUrl(studentClass)}/deadline/${encodeURIComponent(id)}`
}

export function deadlineIdFromHash(hash: string): string | null {
  const match = /^#\/class\/(?:it-a|it-b)\/deadline\/([^/]+)$/.exec(hash)
  if (!match) return null
  try {
    return decodeURIComponent(match[1]) || null
  } catch {
    return null
  }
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
