# BEE v2.4 Security Specification (Firestore Rules TDD)

## 1. Data Invariants
1. Every document lives under `/users/{userId}` and belongs strictly to `userId == request.auth.uid`.
2. Unauthenticated requests cannot read or write any document.
3. No user can read, list, create, update, or delete another user's profile or synced records.
4. Plan tier (`plan`), expiry date (`planExpiresAt`), weekly scan count/reset, and crop/farm record usage counters live exclusively in `/users/{userId}/billing/status` and are **non-writable by any client SDK**.
5. Every `create` and `update` passes a strict `isValid*` helper checking exact allowed keys (`hasAll` + `hasOnly`), field types, string/map bounds, regex-guarded IDs, and immutable `ownerId` + `createdAt`.
6. Every `createdAt` (on create) and `updatedAt` (on create and update) equals server `request.time`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Cross-user profile read**: User B requests `get /users/userA`. Expected: `PERMISSION_DENIED`.
2. **Cross-user scan list**: User B queries `list /users/userA/scans`. Expected: `PERMISSION_DENIED`.
3. **Self-upgrade to PRO**: User A writes `set /users/userA/billing/status` with `{ plan: "PRO" }`. Expected: `PERMISSION_DENIED`.
4. **Reset weekly scan usage**: User A updates `/users/userA/billing/status` with `{ weeklyScanCount: 0 }`. Expected: `PERMISSION_DENIED`.
5. **Shadow plan field on profile**: User A creates `/users/userA` with extra field `plan: "PRO"`. Expected: `PERMISSION_DENIED`.
6. **Owner spoofing on create**: User A creates `/users/userA/scans/scan_1` with `ownerId: "userB"`. Expected: `PERMISSION_DENIED`.
7. **Owner mutation on update**: User A updates `/users/userA/scans/scan_1` changing `ownerId` to `"userB"`. Expected: `PERMISSION_DENIED`.
8. **Poisoned document ID**: User A creates `/users/userA/scans/<150-char invalid id$!>`. Expected: `PERMISSION_DENIED`.
9. **Value poisoning on language**: User A updates `/users/userA` with `language: "FR"`. Expected: `PERMISSION_DENIED`.
10. **Oversized string DoS**: User A updates `/users/userA` with `name: "x".repeat(500)`. Expected: `PERMISSION_DENIED`.
11. **Forged timestamp**: User A creates `/users/userA/cropRecords/c_1` with client `createdAt: "2099-01-01"`. Expected: `PERMISSION_DENIED`.
12. **List query without owner filter**: User B attempts `list /users` root collection. Expected: `PERMISSION_DENIED`.
