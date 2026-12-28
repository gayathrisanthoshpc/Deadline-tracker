# Firebase setup

## Firebase Console

1. Create a Firebase project, or choose the existing team project.
2. In **Project settings → General**, register a Web app. Copy its web app configuration into a local `.env` file based on `.env.example`. These web config values identify the project; do not put service account credentials or private keys in the browser app.
3. In **Authentication → Sign-in method**, enable **Email/Password**.
4. In **Firestore Database**, create the database in production mode. Choose the location carefully because the database location cannot be changed later. Use a location suitable for the team's users and any other Firebase resources.
5. Create the initial admin account through Authentication, then copy its UID. In Firestore, add `admins/{uid}` with:

   ```json
   {
     "role": "admin",
     "classIds": ["IT_A", "IT_B"],
     "createdAt": "Firestore timestamp"
   }
   ```

   Add this document manually as the project owner. The app deliberately has no client function that can grant admin access.

## Local setup and deployment

1. Install Node.js, then run `npm install` in the project folder.
2. Copy `.env.example` to `.env` and fill in the Web app configuration values.
3. Run `npm run dev` to open the local app.
4. Install and authenticate the Firebase CLI, select the project, then run `firebase deploy --only firestore:rules,firestore:indexes` to publish the rules and indexes.
5. Run `npm run build` to check and produce the app bundle.

To deploy automatic archival, link a Cloud Billing account (Blaze plan), install the packages in `functions/`, and run `firebase deploy --only functions`. Cloud Functions require Blaze. The scheduled job runs daily at 02:15 UTC and archives deadlines whose due date was at least seven days earlier.

Do not commit `.env`. The `.gitignore` file excludes it.

## Billing notes

- The current implementation uses Firebase Authentication and Firestore. It does not upload attachments.
- Cloud Storage for Firebase requires the Blaze pay-as-you-go plan. If the team does not want to link billing, use an `external` attachment link over HTTPS and manage sharing/access with that provider instead.
- Until the scheduled trusted function is deployed, the archive fields remain false and deadline queries hide archived records only when a trusted process sets them.
