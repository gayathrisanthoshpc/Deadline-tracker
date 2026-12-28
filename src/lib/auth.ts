import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import type { AdminAccount } from '../types/firestore'
import { auth, db } from './firebase'

/** Create a student account. This does not grant admin access. */
export async function registerStudent(email: string, password: string): Promise<User> {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
  return credential.user
}

/** Sign in a student or admin using Firebase email/password authentication. */
export async function signIn(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
  return credential.user
}

export async function signOutCurrentUser(): Promise<void> {
  await signOut(auth)
}

/** Subscribe to sign-in state. Call the returned function to unsubscribe. */
export function observeAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback)
}

/** Returns the allowlisted admin profile, or null for a regular student. */
export async function getAdminAccount(uid: string): Promise<AdminAccount | null> {
  const snapshot = await getDoc(doc(db, 'admins', uid))
  return snapshot.exists() ? (snapshot.data() as AdminAccount) : null
}
