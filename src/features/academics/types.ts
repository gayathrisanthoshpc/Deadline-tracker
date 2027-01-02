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

// Provisional display models. Map agreed backend fields to these at the data boundary.
export type AttachmentPreview = {
  fileName: string
  fileType?: string
  sizeBytes?: number
  url?: string
}

export type DeadlineDetails = DeadlinePreview & {
  description?: string
  attachments?: readonly AttachmentPreview[]
}

export type AcademicDataSource = {
  getTimetable: (classId: StudentClass) => Promise<TimetableReference | null>
  // Includes overdue records so they remain visible until archival is implemented.
  getUpcomingDeadlines: (classId: StudentClass) => Promise<readonly DeadlinePreview[]>
  getDeadline: (classId: StudentClass, id: string) => Promise<DeadlineDetails | null>
}
