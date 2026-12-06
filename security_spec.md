# SciLab 12 — Firestore Security Architecture Specification

## 1. Core Data Invariants
1. **Default-Deny Catch-All**: All unmatched Firestore paths are explicitly denied (`allow read, write: if false`).
2. **PII Isolation**: User emails and identity details live solely under `/users/{userId}/private/{docId}`, readable and writable only when `request.auth.uid == userId` (verified Google auth) or verified platform admin.
3. **Owner-Scoped Journals**: Journal documents under `/users/{userId}/journal/{recordId}` must match `ownerId == request.auth.uid == userId`, use server timestamps (`request.time`), and enforce strict `.hasOnly()` key guards and byte-length caps.
4. **Master Gate Classroom Submissions**: A submission under `/classrooms/{roomCode}/submissions/{submissionId}` cannot exist without an existing parent `/classrooms/{roomCode}` document, must bind `roomCode` to the parent wildcard and `studentUid` to `request.auth.uid`, and can only be listed by the submitting student or the parent classroom's `teacherUid`.
5. **Immutable Identity & Temporal Fields**: `ownerId`, `teacherUid`, `studentUid`, `code`, `roomCode`, `createdAt`, and `submittedAt` cannot be modified after creation.

## 2. Adversarial "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Journal Read/Write**: Reading or writing `/users/u1/journal/r1` with `auth == null` -> DENIED.
2. **Cross-User PII Snooping**: User `u2` attempting `get(/users/u1/private/profile)` -> DENIED.
3. **Shadow Ghost Field Injection on Create**: Creating a journal entry with extra `isTeacherVerified: true` field -> DENIED by `.keys().hasOnly(...)`.
4. **Client Timestamp Forgery**: Creating a submission with `submittedAt` backdated instead of `request.time` -> DENIED.
5. **ID Poisoning**: Creating `/users/u1/journal/` + 500-char string or `/` containing characters -> DENIED by `isValidId()`.
6. **Orphaned Classroom Submission**: Writing `/classrooms/FAKE99/submissions/s1` when `/classrooms/FAKE99` does not exist -> DENIED by Master Gate `exists(...)`.
7. **Room Hijacking on Update**: Non-teacher `u2` attempting to modify `assignedPracticals` on `/classrooms/PHY12A` -> DENIED.
8. **Teacher Ownership Swap**: Teacher `u1` attempting to update `teacherUid` to `u2` -> DENIED by `incoming().teacherUid == existing().teacherUid` and `affectedKeys().hasOnly(...)`.
9. **Blanket Classroom Submission Scrape**: Student `u2` calling `collection('classrooms/PHY12A/submissions')` without `where('studentUid', '==', 'u2')` -> DENIED by Secure List rule.
10. **Unverified Email Spoofing**: Token with `email: 'hareshpatel97242@gmail.com'` and `email_verified: false` -> DENIED by `request.auth.token.email_verified == true`.
11. **Unbounded Array Resource Exhaustion**: Creating classroom with 50 items in `assignedPracticals` -> DENIED by `.size() <= 15`.
12. **Mutation of Immutable Submission**: Student attempting to overwrite a submitted lab record's `verifiedResult` after grading -> DENIED (`allow update, delete` denied except teacher/admin cleanup).
