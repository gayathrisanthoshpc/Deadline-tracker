import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import type { DeadlineCompletion } from '../types/firestore'
import { auth, db } from './firebase'

function requireUid(): string {
  if (!auth.currentUser) throw new Error('Sign in to update your completion status.')
  return auth.currentUser.uid
}

/** Read the signed-in student's completion status for one deadline. */
export async function fetchMyCompletion(deadlineId: string): Promise<DeadlineCompletion | null> {
  const uid = requireUid()
  const snapshot = await getDoc(doc(db, 'deadlines', deadlineId, 'completions', uid))
  return snapshot.exists() ? (snapshot.data() as DeadlineCompletion) : null
}

/** Set or clear the signed-in student's own completion status. */
export async function setMyCompletion(deadlineId: string, isCompleted: boolean): Promise<void> {
  const uid = requireUid()
  await setDoc(doc(db, 'deadlines', deadlineId, 'completions', uid), {
    studentUid: uid,
    isCompleted,
    updatedAt: serverTimestamp(),
  })
}
