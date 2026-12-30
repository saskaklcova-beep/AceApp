# Ace Apply Firestore Security Specification

## 1. Data Invariants
1. Every document lives strictly under `/users/{userId}/...` and belongs exclusively to the authenticated, email-verified user whose `request.auth.uid == userId`.
2. Unauthenticated requests and requests from any other user (`request.auth.uid != userId`) are denied on every read, list, create, update, and delete.
3. `ownerId` MUST match both `request.auth.uid` and the `{userId}` path wildcard on create, and MUST remain immutable on update.
4. `createdAt` MUST equal `request.time` on create and remain immutable on update. `updatedAt` MUST equal `request.time` on both create and update.
5. All document IDs (`userId`, `folderId`, `applicationId`) must match `^[a-zA-Z0-9_\-]+$` with length `1..128`. `prefId` must equal `'settings'`.
6. No shadow/ghost fields are allowed (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update).
7. All strings and arrays have strict upper size bounds (`checklist.size() <= 100`, `attachedDocIds.size() <= 50`).
8. List queries explicitly enforce `resource.data.ownerId == request.auth.uid` on the server (never delegated to client filtering).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated read**: GET `/users/alice/applications/app1` with `auth = null`.
2. **Cross-user read**: GET `/users/alice/applications/app1` with `auth.uid = 'bob'`.
3. **Cross-user list scraping**: LIST `/users/alice/applications` with `auth.uid = 'bob'`.
4. **Unverified email write**: CREATE `/users/alice/folders/f1` with `email_verified = false`.
5. **Owner spoofing**: CREATE `/users/alice/applications/app1` with `ownerId: 'bob'` while `auth.uid = 'alice'`.
6. **Shadow/ghost field injection**: CREATE `/users/alice/folders/f1` with extra `{ isAdmin: true }`.
7. **ID poisoning**: CREATE `/users/alice/folders/<200-char-junk-id>` with valid payload.
8. **Type/value poisoning on update**: UPDATE `/users/alice/applications/app1` setting `{ organization: 12345 }`.
9. **Immutable owner mutation**: UPDATE `/users/alice/applications/app1` changing `ownerId` to `'bob'`.
10. **Client-forged timestamp**: CREATE `/users/alice/folders/f1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
11. **Unbounded array / notes bomb**: UPDATE `/users/alice/applications/app1` with `notes` > 4000 chars or `attachedDocIds` length > 50.
12. **Invalid enum value**: UPDATE `/users/alice/preferences/settings` with `{ theme: 'rainbow', language: 'xx', ownerId: 'alice', updatedAt: serverTimestamp() }`.
