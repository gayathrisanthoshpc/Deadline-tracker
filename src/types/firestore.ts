import type { Timestamp } from 'firebase/firestore'

export type ClassId = 'IT_A' | 'IT_B'
export type DeadlineType = 'assignment' | 'exam' | 'project' | 'other'

/** Stored at classes/{classId}. */
export interface ClassRecord {
  id: ClassId
  name: string
  isActive: boolean
}

/** Stored at classes/{classId}/timetable/{entryId}. Times are local minutes after midnight. */
export interface TimetableEntry {
  id: string
  subject: string
  dayOfWeek: number // 0 = Sunday, 6 = Saturday
  startMinute: number // 0–1439
  endMinute: number // 1–1440, greater than startMinute
  room?: string
  sortOrder: number
}

export interface ExternalDeadlineAttachment {
  kind: 'external'
  fileName: string
  url: string
}

export interface StorageDeadlineAttachment {
  kind: 'storage'
  fileName: string
  contentType: string
  sizeBytes: number
  storagePath: string
}

export type DeadlineAttachment = ExternalDeadlineAttachment | StorageDeadlineAttachment

/** Stored at deadlines/{deadlineId}. dueDate is a Firestore Timestamp. */
export interface Deadline {
  id: string
  title: string
  description: string
  classId: ClassId
  deadlineType: DeadlineType
  dueDate: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
  createdBy: string
  attachments: DeadlineAttachment[]
  isArchived: boolean
  archivedAt: Timestamp | null
}

/** Stored at deadlines/{deadlineId}/completions/{studentUid}. */
export interface DeadlineCompletion {
  studentUid: string
  isCompleted: boolean
  updatedAt: Timestamp
}

/** Stored at admins/{adminUid}; document existence grants admin capability. */
export interface AdminAccount {
  role: 'admin'
  classIds: ClassId[]
  createdAt: Timestamp
}

/** Stored at anonymousResponses/{responseId}; intentionally has no identity fields. */
export interface AnonymousResponse {
  id: string
  classId: ClassId
  deadlineId: string | null
  message: string
  createdAt: Timestamp
}
