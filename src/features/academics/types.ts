import type { StudentClass } from '../classes/classSelection'

// Provisional display models. The backend contract can be mapped to these later.
export type TimetableReference = {
  classId: StudentClass
  imageUrl: string
  description: string
}

export type DeadlinePreview = {
  id: string
  title: string
  targetClasses: readonly StudentClass[]
  category?: string
  dueDate?: string
  dueTime?: string
  creator?: string
}

export type AcademicDataSource = {
  getTimetable: (classId: StudentClass) => Promise<TimetableReference | null>
  // Includes overdue records so they remain visible until archival is implemented.
  getUpcomingDeadlines: (classId: StudentClass) => Promise<readonly DeadlinePreview[]>
}
