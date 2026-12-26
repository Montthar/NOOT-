# Security Specification — Nutq (`نطق`)

## 1. Data Invariants
1. **Strict Ownership**: Every document in `/users/{userId}` and its subcollections (`words`, `dailyLogs`, `quizResults`, `sentenceFeedback`) belongs strictly to `request.auth.uid == userId`, and its `ownerId` field matches `request.auth.uid` and is immutable after creation.
2. **PII Isolation**: No email, phone, address, or raw authentication claims are stored inside any Firestore document.
3. **Verified Identity**: All write operations require `request.auth != null && request.auth.token.email_verified == true`.
4. **Path & Size Hardening**: Single-document IDs match `^[a-zA-Z0-9_\-]+$` and are `<= 128` chars. Every string field has explicit `.size()` bounds; every array has explicit `.size() <= MAX` and first-element type checking when non-empty.
5. **Temporal Integrity**: `createdAt` equals `request.time` on create and stays immutable on update; `updatedAt` equals `request.time` on create and update.
6. **No Blanket Reads**: Every `allow get` and `allow list` explicitly requires `isOwner(userId)` (and `resource.data.ownerId == request.auth.uid` on `list`).

## 2. The Dirty Dozen Adversarial Payloads
1. **Cross-user read**: Authenticated user B reads `/users/userA/words/l1-w1` → `PERMISSION_DENIED`.
2. **Cross-user list**: Authenticated user B lists `/users/userA/dailyLogs` → `PERMISSION_DENIED`.
3. **Owner spoofing on create**: User A creates `/users/userA/words/w1` with `ownerId: "userB"` → `PERMISSION_DENIED`.
4. **Owner mutation on update**: User A updates `/users/userA` changing `ownerId` → `PERMISSION_DENIED`.
5. **Shadow field injection**: User A creates `/users/userA` with extra key `isAdmin: true` → `PERMISSION_DENIED`.
6. **Invalid ID poisoning**: User A writes `/users/userA/words/a..b/c` or 200-char ID → `PERMISSION_DENIED`.
7. **Timestamp forgery**: User A creates `/users/userA/dailyLogs/2026-12-26` with client-picked `updatedAt` != `request.time` → `PERMISSION_DENIED`.
8. **Unverified email write**: User with `email_verified: false` attempts to write `/users/userA/quizResults/q1` → `PERMISSION_DENIED`.
9. **Value poisoning on update**: User A updates `dailyGoal` to `"hack"` or `9999` → `PERMISSION_DENIED`.
10. **Array overflow**: User A updates `completedLectureIds` with 101 items → `PERMISSION_DENIED`.
11. **Invalid enum state**: User A writes `status: "super_mastered"` on a word document → `PERMISSION_DENIED`.
12. **Unauthenticated read/write**: Signed-out visitor accesses `/users/userA/quizResults` → `PERMISSION_DENIED`.
