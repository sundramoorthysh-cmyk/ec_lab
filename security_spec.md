# Meridian Virtual Laboratory — Firestore Security Specification

## Context & Auth Architecture Trade-off

The user explicitly requested a **password-free academic registration flow** collecting only:
1. Full Name (`fullName`)
2. Email ID (`email`)
3. Occupation (`occupation`)

Because this flow does not require passwords or a Firebase Authentication sign-in gate, Firestore rules cannot verify `request.auth.uid` during initial registration or returning-email lookup. To avoid unrestricted public read/write (`allow read, write: if true;`), these rules enforce strict structural, temporal, anti-enumeration, and immutability safeguards:

- **Zero collection listing (`allow list: if false`)** on both `/users` and `/userEmails` prevents scraping or dumping user directories.
- **No overwrites or deletes (`allow update, delete: if false`)** prevents hijacking, modifying, or deleting existing user profiles.
- **Hashed email index (`/userEmails/{emailHash}`)** uses lowercase SHA-256 hex digest keys so raw emails are never exposed in paths and exact duplicate detection is atomic.
- **Atomic dual-write enforcement (`existsAfter`)** ensures every email index entry corresponds to a valid `users/{userId}` document created in the same batch.
- **Strict schema, boundary limits, regex, and server timestamp checks (`request.time`)** reject malformed, oversized, spoofed-timestamp, or shadow-field payloads.

> **Production Hardening Path**: Providing an email address alone does not cryptographically prove identity. Before deploying to a sensitive or public production environment, enable Firebase Authentication (Google Sign-In or Email/Password / Email Link) and tighten `/users/{userId}` rules to require `request.auth != null && request.auth.uid == userId && request.auth.token.email_verified == true`.

## Data Invariants

1. Every document in `/users/{userId}` has `userId == docId`, matching `^[a-zA-Z0-9_\-]+$`.
2. Allowed and required keys on `/users/{userId}` are strictly `['userId', 'fullName', 'email', 'occupation', 'createdAt']`.
3. `fullName` is a trimmed string of length 2–100.
4. `email` is a lowercase string of length 5–254 matching `^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$`.
5. `occupation` is a string of length 2–80.
6. `createdAt` must strictly equal `request.time` (server timestamp).
7. Every document in `/userEmails/{emailHash}` has an `emailHash` matching `^[a-f0-9]{64}$`, strictly keys `['userId', 'createdAt']`, `createdAt == request.time`, and atomically references a `users/{userId}` document (`existsAfter`).
8. Updates, deletes, and collection list queries are strictly forbidden on both collections.

## Dirty Dozen Adversarial Payloads (all must be rejected)

1. **Shadow field on user create**: `{ userId, fullName, email, occupation, createdAt, isAdmin: true }` -> DENIED (`hasOnly` check).
2. **Mismatched `userId` vs path**: create `/users/abc123` with `userId: "other999"` -> DENIED.
3. **Forged client timestamp**: `createdAt: new Date("2020-01-01")` -> DENIED (`request.time`).
4. **Invalid email format**: `email: "not-an-email"` -> DENIED (regex check).
5. **Uppercase / whitespace email**: `email: "USER@EDU.ORG"` -> DENIED (lowercase normalization regex).
6. **Oversized `fullName`**: 150-character string -> DENIED (`size() <= 100`).
7. **Empty / 1-char `occupation`**: `occupation: "A"` -> DENIED (`size() >= 2`).
8. **Malformed document ID**: create `/users/bad$id..with.dots` -> DENIED (`isValidId`).
9. **Overwrite existing user profile**: `updateDoc(doc(db, 'users', existingId), { fullName: 'Attacker' })` -> DENIED (`allow update: if false`).
10. **Delete user profile**: `deleteDoc(doc(db, 'users', existingId))` -> DENIED (`allow delete: if false`).
11. **Scrape/list all users**: `getDocs(collection(db, 'users'))` -> DENIED (`allow list: if false`).
12. **Orphaned email index entry**: create `/userEmails/<64hex>` pointing to nonexistent `users/ghost` without atomic batch -> DENIED (`existsAfter`).
