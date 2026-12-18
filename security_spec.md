# Security Specification — Sistem Informasi Lost and Found UNDIKSHA

## 1. Data Invariants
1. **UNDIKSHA Domain Gate (`isUndikshaUser`)**: Seluruh operasi tulis laporan, pembukaan kontak tersembunyi, dan pengajuan klaim kepemilikan wajib menggunakan akun Google berdomain resmi UNDIKSHA (`@student.undiksha.ac.id`, `@undiksha.ac.id`, atau subdomain `*.undiksha.ac.id`) dengan `email_verified == true`.
2. **PII Isolation**: Raw contact information (`kontak`) is isolated in `/lost_found_items/{itemId}/contact/info` (`allow list: if false`, `allow get` only for `isUndikshaUser()`).
3. **One Claim Per User & Verification Integrity**: Ownership claims in `/lost_found_items/{itemId}/claims/{claimId}` enforce `claimId == request.auth.uid`, `claimantEmail == request.auth.token.email`, initial status `'Menunggu Verifikasi'`, and forbid the item's own reporter from claiming their own found item. Claims are readable only by the claimant, the item's reporter, or admins.
4. **Ownership & Terminal State Locking**: Once `status_barang == 'Telah Dikembalikan'`, standard reporters cannot re-open the item, and non-admin claim verification is locked once `status_klaim` leaves `'Menunggu Verifikasi'`.
5. **Atomicity Guarantee**: Creating a report requires creating `/lost_found_items/{itemId}` and `/lost_found_items/{itemId}/contact/info` together in the same batch (`existsAfter`).
6. **Strict Timestamps & Bounds**: `createdAt` and `updatedAt` must equal `request.time`.

## 2. Adversarial Payloads Covered
1. Non-UNDIKSHA Gmail account attempting to create a report, read `/contact/info`, or submit an ownership claim -> `PERMISSION_DENIED`.
2. Spoofed `claimantEmail` or `claimId != request.auth.uid` on `/claims/{claimId}` -> `PERMISSION_DENIED`.
3. Submitting a claim on a `'hilang'` report or on an already `'Telah Dikembalikan'` item -> `PERMISSION_DENIED`.
4. Unauthorized user attempting to list/read another student's ownership claim (`bukti_kepemilikan`, `nim_nip`) -> `PERMISSION_DENIED`.
5. Claimant attempting to approve their own claim (`status_klaim: 'Disetujui'`) -> `PERMISSION_DENIED`.
6. Ghost field injection, timestamp forgery, or payload size exhaustion -> `PERMISSION_DENIED`.
