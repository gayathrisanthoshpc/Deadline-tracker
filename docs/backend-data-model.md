# Backend data model

This is the shared field contract for the student app, admin dashboard, and Firebase rules. IDs are stable strings. Class IDs are exactly `IT_A` and `IT_B`. Dates stored in Firestore are `Timestamp` values; UI code can convert them to JavaScript `Date` objects for display.

## Collections

| Path | Purpose | Main fields |
| --- | --- | --- |
| `classes/{classId}` | The two supported classes and their display names. | `name`, `isActive` |
| `classes/{classId}/timetable/{entryId}` | One scheduled class session. | `subject`, `dayOfWeek` (0 Sunday–6 Saturday), `startMinute`, `endMinute`, optional `room`, `sortOrder` |
| `deadlines/{deadlineId}` | Assignment, exam, project, or other due item. | `title`, `description`, `classId`, `deadlineType`, `dueDate`, `createdAt`, `updatedAt`, `createdBy`, `attachments`, `isArchived`, `archivedAt` |
| `deadlines/{deadlineId}/completions/{studentUid}` | A student's own completion status for that deadline. The document ID equals the signed-in student's Firebase Auth UID. | `studentUid`, `isCompleted`, `updatedAt` |
| `admins/{adminUid}` | Explicit admin allowlist and class scope. A signed-in user is not an admin unless this document exists. | `role: "admin"`, `classIds`, `createdAt` |
| `anonymousResponses/{responseId}` | Feedback or a response without stored student identity. | `classId`, optional `deadlineId` (null if general), `message`, `createdAt` |

## Design notes

- Deadlines are one top-level collection, so class filtering and due-date ordering use `classId` plus `dueDate`. Firestore may ask for a composite index; its error message provides a link to create it.
- Completion records live below their deadline and use the student's UID as the document ID. Rules can then enforce that a student only reads or changes their own record.
- Admin access is explicit and scoped by `classIds`. Admin documents should be provisioned by a trusted project owner in the Firebase Console or through a trusted administrative process, never by a public client action.
- Anonymous responses contain no UID, name, or email. Signed-in users can submit them; only admins assigned to the response's class can read them. They cannot be edited or deleted by clients.
- Attachments are a typed list. An `external` attachment stores `fileName` and `url`; a future `storage` attachment stores `fileName`, `contentType`, `sizeBytes`, and `storagePath`. Do not save permanent download URLs for Storage objects. Storage access rules and billing setup must be checked before enabling uploads.
- `isArchived` and `archivedAt` support moving old items out of the upcoming list while retaining history. The seven-day update needs a trusted scheduled process, which we will plan before adding it.
