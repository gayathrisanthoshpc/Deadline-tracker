import { initializeApp } from 'firebase-admin/app'
import { FieldValue, Timestamp, getFirestore } from 'firebase-admin/firestore'
import { logger } from 'firebase-functions'
import { onSchedule } from 'firebase-functions/v2/scheduler'

initializeApp()

const db = getFirestore()
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000
const BATCH_SIZE = 400

/** Archive deadlines after they have been past due for seven full days. Runs daily at 02:15 UTC. */
export const archiveExpiredDeadlines = onSchedule('every day 02:15', async () => {
  const cutoff = Timestamp.fromMillis(Date.now() - SEVEN_DAYS_MS)
  let archivedCount = 0

  while (true) {
    const snapshot = await db.collection('deadlines')
      .where('isArchived', '==', false)
      .where('dueDate', '<=', cutoff)
      .orderBy('dueDate', 'asc')
      .limit(BATCH_SIZE)
      .get()

    if (snapshot.empty) break

    const batch = db.batch()
    for (const deadline of snapshot.docs) {
      batch.update(deadline.ref, {
        isArchived: true,
        archivedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      })
    }
    await batch.commit()
    archivedCount += snapshot.size
    if (snapshot.size < BATCH_SIZE) break
  }

  logger.info('Archived expired deadlines', { archivedCount })
})
