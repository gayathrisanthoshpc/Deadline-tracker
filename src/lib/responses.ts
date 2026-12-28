import { addDoc, collection, getDocs, orderBy, query, serverTimestamp, where } from 'firebase/firestore'
import type { AnonymousResponse, ClassId } from '../types/firestore'
import { auth, db } from './firebase'

export interface SubmitAnonymousResponseInput {
  classId: ClassId
  deadlineId?: string | null
  message: string
}

/** Submit feedback without putting the signed-in user's UID, name, or email in the record. */
export async function submitAnonymousResponse(input: SubmitAnonymousResponseInput): Promise<string> {
  if (!auth.currentUser) throw new Error('Sign in before submitting feedback.')
  const message = input.message.trim()
  if (message.length < 1 || message.length > 3000) {
    throw new Error('Feedback must contain between 1 and 3000 characters.')
  }
  const ref = await addDoc(collection(db, 'anonymousResponses'), {
    classId: input.classId,
    deadlineId: input.deadlineId ?? null,
    message,
    createdAt: serverTimestamp(),
  })
  return ref.id
}

/** List responses for an admin's assigned class. Rules provide the authorization check. */
export async function fetchResponsesForClass(classId: ClassId): Promise<AnonymousResponse[]> {
  const snapshot = await getDocs(query(
    collection(db, 'anonymousResponses'),
    where('classId', '==', classId),
    orderBy('createdAt', 'desc'),
  ))
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as AnonymousResponse)
}
