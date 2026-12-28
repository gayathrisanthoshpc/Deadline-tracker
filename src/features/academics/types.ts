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
}

export type AcademicDataSource = {
  getTimetable: (classId: StudentClass) => Promise<TimetableReference | null>
  getUpcomingDeadlines: (classId: StudentClass) => Promise<readonly DeadlinePreview[]>
}
