import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  where,
  writeBatch,
  addDoc,
  type QueryConstraint,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import type { ClassId, Deadline, DeadlineAttachment, DeadlineType } from '../types/firestore'
import { auth, db } from './firebase'

export interface CreateDeadlineInput {
  title: string
  description: string
  classId: ClassId
  deadlineType: DeadlineType
  dueDate: Date
  attachments?: DeadlineAttachment[]
}

export type UpdateDeadlineInput = Partial<Omit<CreateDeadlineInput, 'classId'>> & {
  classId?: ClassId
}

function currentUid(): string {
  if (!auth.currentUser) throw new Error('You must be signed in to manage deadlines.')
  return auth.currentUser.uid
}

function mapDeadline(id: string, data: Record<string, unknown>): Deadline {
  return { id, ...data } as Deadline
}

/** Create a deadline. Firestore rules enforce that the caller is an admin for the class. */
export async function createDeadline(input: CreateDeadlineInput): Promise<string> {
  const uid = currentUid()
  const ref = await addDoc(collection(db, 'deadlines'), {
    ...input,
    dueDate: Timestamp.fromDate(input.dueDate),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: uid,
    attachments: input.attachments ?? [],
    isArchived: false,
    archivedAt: null,
  })
  return ref.id
}

/** Fetch a class's deadlines, ordered by due date ascending. */
export async function fetchDeadlinesByClass(classId: ClassId): Promise<Deadline[]> {
  const q = query(
    collection(db, 'deadlines'),
    where('classId', '==', classId),
    where('isArchived', '==', false),
    orderBy('dueDate', 'asc'),
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map((item) => mapDeadline(item.id, item.data()))
}

/** Fetch non-archived deadlines due now or later, optionally limited to one class. */
export async function fetchUpcomingDeadlines(classId?: ClassId): Promise<Deadline[]> {
  const constraints: QueryConstraint[] = [
    where('isArchived', '==', false),
    where('dueDate', '>=', Timestamp.now()),
    orderBy('dueDate', 'asc'),
  ]
  if (classId) constraints.unshift(where('classId', '==', classId))
  const snapshot = await getDocs(query(collection(db, 'deadlines'), ...constraints))
  return snapshot.docs.map((item) => mapDeadline(item.id, item.data()))
}

/** Fetch one deadline by document ID, or null when it does not exist. */
export async function fetchDeadline(deadlineId: string): Promise<Deadline | null> {
  const snapshot = await getDoc(doc(db, 'deadlines', deadlineId))
  return snapshot.exists() ? mapDeadline(snapshot.id, snapshot.data()) : null
}

/** Update editable fields. Firestore rules enforce admin role and class scope. */
export async function updateDeadline(deadlineId: string, updates: UpdateDeadlineInput): Promise<void> {
  const updateData: Record<string, unknown> = { ...updates, updatedAt: serverTimestamp() }
  if (updates.dueDate) updateData.dueDate = Timestamp.fromDate(updates.dueDate)
  delete updateData.attachments
  if (updates.attachments) updateData.attachments = updates.attachments
  await updateDoc(doc(db, 'deadlines', deadlineId), updateData)
}

/** Delete a deadline and its completion records in batches before removing the parent. */
export async function deleteDeadline(deadlineId: string): Promise<void> {
  currentUid()
  const completions = collection(db, 'deadlines', deadlineId, 'completions')
  let cursor: QueryDocumentSnapshot | undefined
  while (true) {
    const pageQuery = cursor
      ? query(completions, orderBy('__name__'), startAfter(cursor), limit(400))
      : query(completions, orderBy('__name__'), limit(400))
    const page = await getDocs(pageQuery)
    if (page.empty) break
    const batch = writeBatch(db)
    page.docs.forEach((item) => batch.delete(item.ref))
    await batch.commit()
    cursor = page.docs[page.docs.length - 1]
  }
  await deleteDoc(doc(db, 'deadlines', deadlineId))
}
