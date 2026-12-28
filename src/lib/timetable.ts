import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import type { ClassId, TimetableEntry } from '../types/firestore'
import { db } from './firebase'

/** Fetch a class timetable sorted first by weekday and then by its configured order. */
export async function fetchTimetable(classId: ClassId): Promise<TimetableEntry[]> {
  const snapshot = await getDocs(query(
    collection(db, 'classes', classId, 'timetable'),
    orderBy('dayOfWeek', 'asc'),
    orderBy('sortOrder', 'asc'),
  ))
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as TimetableEntry)
}
