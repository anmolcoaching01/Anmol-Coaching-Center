# ANMOL Learning Platform - setup notes

## Current implementation status
- Student profile form is required before Google sign-in.
- New student profiles are saved with status `pending`.
- Admin approves students from the Admin dashboard.
- Student and Admin login interfaces are separate.
- Admin sign-in uses Firebase Email/Password and requires the Firebase custom claim `admin: true`.
- Admin can create a draft, immediately published, or scheduled test record.
- Student dashboard lists published tests, active materials/notices and only released results.

## Important: finish Firebase setup before public use
1. Create/select a Firebase project.
2. Add a Web App and copy its config into `portal.js`, replacing all `YOUR_...` values.
3. Enable Authentication providers: Google and Email/Password.
4. Add your Render domain and any testing domain under Firebase Authentication > Settings > Authorized domains.
5. Create Firestore Database and publish `firestore.rules`.
6. Create your administrator account in Firebase Authentication using Email/Password.
7. Assign the custom claim `admin: true` to that one admin UID using a trusted Admin SDK environment. Never put an admin password or service-account private key in browser JavaScript or this repository.
8. Test student registration, pending approval, admin approval, and protected routes before sharing the site.

## Data model
- `students/{uid}`: profile and approval status (pending/approved)
- `tests/{testId}`: title, className, subject, duration, status (draft/scheduled/published), publishAt
- `materials/{id}`: title, description, url, active
- `notices/{id}`: title, body, active
- `results/{id}`: studentId, testTitle, score, total, released

## Security and unfinished modules
The Firestore rules are a baseline and must be tested in Firebase Emulator before production. The question editor, secure answer-key separation, test attempt submission/grading, result release UI, leaderboard aggregation, PDF upload workflow and notice/material management forms are not complete in this first implementation pass. Do not publish a real exam until these modules and rules have been completed and tested.
