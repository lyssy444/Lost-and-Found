import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { SAMPLE_CONTACTS, SAMPLE_ITEMS } from '../data/sampleItems';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  isUndikshaEmail,
  ItemContactInfo,
  JenisLaporan,
  KategoriBarang,
  LostFoundItem,
  maskContact,
  OwnershipClaim,
  StatusBarang,
  StatusKlaim,
  VALIDATION_LIMITS,
} from '../types/lostFound';

export const ADMIN_EMAIL = 'lyssya@student.undiksha.ac.id';

export function isAdminUser(user: User | null): boolean {
  if (!user || !user.emailVerified || !isUndikshaEmail(user.email)) return false;
  return user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export async function syncUserProfile(user: User): Promise<void> {
  if (!user.uid || !user.email || !isUndikshaEmail(user.email)) return;
  const userRef = doc(db, 'users', user.uid);
  const path = `users/${user.uid}`;
  try {
    const existing = await getDoc(userRef);
    const displayName = (user.displayName || user.email.split('@')[0] || 'Pengguna UNDIKSHA').slice(0, 100);
    const photoURL = (user.photoURL || '').slice(0, 500);
    if (!existing.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        email: user.email.slice(0, 150),
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName,
        photoURL,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export function subscribePublicItems(
  onItems: (items: LostFoundItem[], hasLiveFirestoreItems: boolean) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'lost_found_items';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'public'),
    limit(80),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const liveMap = new Map<string, LostFoundItem>();
      snapshot.docs.forEach((docSnap) => {
        const d = docSnap.data();
        const item: LostFoundItem = {
          id_barang: String(d.id_barang || docSnap.id),
          jenis_laporan: d.jenis_laporan === 'temuan' ? 'temuan' : 'hilang',
          nama_barang: String(d.nama_barang || ''),
          kategori: d.kategori as KategoriBarang,
          deskripsi: String(d.deskripsi || ''),
          foto_url: String(d.foto_url || ''),
          lokasi: String(d.lokasi || ''),
          tanggal_laporan: String(d.tanggal_laporan || ''),
          kontak_ringkas: String(d.kontak_ringkas || 'Tersedia bagi pengguna login'),
          status_barang: (d.status_barang as StatusBarang) || 'Belum Ditemukan',
          lokasi_penyimpanan: String(d.lokasi_penyimpanan || ''),
          visibility: 'public',
          reporterUid: String(d.reporterUid || ''),
          reporterName: String(d.reporterName || 'Pelapor UNDIKSHA'),
          createdAtMs: toMillis(d.createdAt),
          updatedAtMs: toMillis(d.updatedAt),
          isSampleOnly: false,
        };
        liveMap.set(item.id_barang, item);
      });

      const merged: LostFoundItem[] = [];
      SAMPLE_ITEMS.forEach((sample) => {
        const liveOverride = liveMap.get(sample.id_barang);
        if (liveOverride) {
          merged.push(liveOverride);
          liveMap.delete(sample.id_barang);
        } else {
          merged.push(sample);
        }
      });

      liveMap.forEach((liveItem) => {
        merged.push(liveItem);
      });

      merged.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onItems(merged, snapshot.size > 0);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function fetchItemContact(
  itemId: string,
  isSampleOnly?: boolean,
): Promise<ItemContactInfo> {
  const path = `lost_found_items/${itemId}/contact/info`;
  try {
    const snap = await getDoc(doc(db, 'lost_found_items', itemId, 'contact', 'info'));
    if (snap.exists()) {
      const data = snap.data();
      return {
        kontak: String(data.kontak || ''),
        catatan_kontak: String(data.catatan_kontak || ''),
      };
    }
    if (isSampleOnly && SAMPLE_CONTACTS[itemId]) {
      return SAMPLE_CONTACTS[itemId];
    }
    throw new Error('Informasi kontak tidak ditemukan.');
  } catch (error) {
    if (isSampleOnly && SAMPLE_CONTACTS[itemId]) {
      return SAMPLE_CONTACTS[itemId];
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface CreateReportInput {
  jenis_laporan: JenisLaporan;
  nama_barang: string;
  kategori: KategoriBarang;
  deskripsi: string;
  foto_url: string;
  lokasi: string;
  tanggal_laporan: string;
  kontak: string;
  catatan_kontak: string;
  lokasi_penyimpanan: string;
}

export async function createLostFoundReport(
  input: CreateReportInput,
  user: User,
): Promise<string> {
  if (!isUndikshaEmail(user.email)) {
    throw new Error('Wajib menggunakan akun Google UNDIKSHA (@student.undiksha.ac.id atau @undiksha.ac.id).');
  }
  const nama = input.nama_barang.trim();
  const deskripsi = input.deskripsi.trim();
  const lokasi = input.lokasi.trim();
  const kontak = input.kontak.trim();
  const catatanKontak = input.catatan_kontak.trim().slice(0, VALIDATION_LIMITS.CATATAN_KONTAK_MAX);
  const penyimpanan = input.lokasi_penyimpanan.trim();
  const foto = input.foto_url.trim();

  if (nama.length < VALIDATION_LIMITS.NAMA_MIN || nama.length > VALIDATION_LIMITS.NAMA_MAX) {
    throw new Error('Nama barang harus 2 hingga 100 karakter.');
  }
  if (
    deskripsi.length < VALIDATION_LIMITS.DESKRIPSI_MIN ||
    deskripsi.length > VALIDATION_LIMITS.DESKRIPSI_MAX
  ) {
    throw new Error('Deskripsi barang harus 5 hingga 1000 karakter.');
  }
  if (lokasi.length < VALIDATION_LIMITS.LOKASI_MIN || lokasi.length > VALIDATION_LIMITS.LOKASI_MAX) {
    throw new Error('Lokasi kejadian harus 2 hingga 150 karakter.');
  }
  if (!VALIDATION_LIMITS.TANGGAL_REGEX.test(input.tanggal_laporan)) {
    throw new Error('Format tanggal kejadian tidak valid.');
  }
  if (kontak.length < VALIDATION_LIMITS.KONTAK_MIN || kontak.length > VALIDATION_LIMITS.KONTAK_MAX) {
    throw new Error('Nomor kontak atau WhatsApp minimal 5 karakter.');
  }
  if (
    penyimpanan.length < VALIDATION_LIMITS.PENYIMPANAN_MIN ||
    penyimpanan.length > VALIDATION_LIMITS.PENYIMPANAN_MAX
  ) {
    throw new Error('Lokasi penyimpanan tidak valid.');
  }
  if (foto.length > VALIDATION_LIMITS.FOTO_MAX) {
    throw new Error('Ukuran foto melebihi batas maksimal 150 KB.');
  }

  const seqRef = doc(db, 'meta', 'report_sequence');
  const reporterName = (user.displayName || user.email?.split('@')[0] || 'Mahasiswa UNDIKSHA').slice(
    0,
    100,
  );
  const initialStatus: StatusBarang =
    input.jenis_laporan === 'temuan' ? 'Ditemukan' : 'Belum Ditemukan';

  try {
    const generatedId = await runTransaction(db, async (tx) => {
      const seqSnap = await tx.get(seqRef);
      const nextNum = seqSnap.exists() ? Number(seqSnap.data().lastNumber || 6) + 1 : 7;
      const idBarang = `LF-2026-${String(nextNum).padStart(3, '0')}`;

      const itemRef = doc(db, 'lost_found_items', idBarang);
      const contactRef = doc(db, 'lost_found_items', idBarang, 'contact', 'info');

      tx.set(seqRef, {
        lastNumber: nextNum,
        updatedAt: serverTimestamp(),
      });

      tx.set(itemRef, {
        id_barang: idBarang,
        jenis_laporan: input.jenis_laporan,
        nama_barang: nama,
        kategori: input.kategori,
        deskripsi,
        foto_url: foto,
        lokasi,
        tanggal_laporan: input.tanggal_laporan,
        kontak_ringkas: maskContact(kontak),
        status_barang: initialStatus,
        lokasi_penyimpanan: penyimpanan,
        visibility: 'public',
        reporterUid: user.uid,
        reporterName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      tx.set(contactRef, {
        kontak,
        catatan_kontak: catatanKontak,
        reporterUid: user.uid,
        updatedAt: serverTimestamp(),
      });

      return idBarang;
    });

    return generatedId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'lost_found_items');
  }
}

export async function updateItemStatusAndStorage(
  item: LostFoundItem,
  updates: {
    status_barang: StatusBarang;
    lokasi_penyimpanan: string;
    deskripsi: string;
  },
  user: User,
): Promise<void> {
  if (!isUndikshaEmail(user.email)) {
    throw new Error('Wajib menggunakan akun Google UNDIKSHA.');
  }
  const penyimpanan = updates.lokasi_penyimpanan.trim().slice(0, VALIDATION_LIMITS.PENYIMPANAN_MAX);
  const deskripsi = updates.deskripsi.trim().slice(0, VALIDATION_LIMITS.DESKRIPSI_MAX);

  if (penyimpanan.length < VALIDATION_LIMITS.PENYIMPANAN_MIN) {
    throw new Error('Lokasi penyimpanan harus diisi minimal 2 karakter.');
  }
  if (deskripsi.length < VALIDATION_LIMITS.DESKRIPSI_MIN) {
    throw new Error('Deskripsi harus minimal 5 karakter.');
  }

  const itemRef = doc(db, 'lost_found_items', item.id_barang);
  const path = `lost_found_items/${item.id_barang}`;

  try {
    const existingDoc = await getDoc(itemRef);
    if (!existingDoc.exists() && item.isSampleOnly && isAdminUser(user)) {
      const batch = writeBatch(db);
      const sampleContact = SAMPLE_CONTACTS[item.id_barang] || {
        kontak: '0812-3800-7701 (Pos Satpam UNDIKSHA)',
        catatan_kontak: 'Pos Satpam Utama Kampus Tengah UNDIKSHA.',
      };
      batch.set(itemRef, {
        id_barang: item.id_barang,
        jenis_laporan: item.jenis_laporan,
        nama_barang: item.nama_barang,
        kategori: item.kategori,
        deskripsi,
        foto_url: item.foto_url,
        lokasi: item.lokasi,
        tanggal_laporan: item.tanggal_laporan,
        kontak_ringkas: item.kontak_ringkas,
        status_barang: updates.status_barang,
        lokasi_penyimpanan: penyimpanan,
        visibility: 'public',
        reporterUid: user.uid,
        reporterName: item.reporterName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'lost_found_items', item.id_barang, 'contact', 'info'), {
        kontak: sampleContact.kontak,
        catatan_kontak: sampleContact.catatan_kontak,
        reporterUid: user.uid,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return;
    }

    await updateDoc(itemRef, {
      status_barang: updates.status_barang,
      lokasi_penyimpanan: penyimpanan,
      deskripsi,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function seedSampleItemsToFirestore(user: User): Promise<number> {
  if (!isAdminUser(user)) {
    throw new Error('Hanya admin yang dapat menyinkronkan data contoh ke Firestore.');
  }
  const batch = writeBatch(db);
  let seededCount = 0;

  for (const item of SAMPLE_ITEMS) {
    const itemRef = doc(db, 'lost_found_items', item.id_barang);
    const snap = await getDoc(itemRef);
    if (!snap.exists()) {
      const sampleContact = SAMPLE_CONTACTS[item.id_barang] || {
        kontak: '0812-3800-7701 (Pos Satpam UNDIKSHA)',
        catatan_kontak: 'Pos Satpam Utama Kampus Tengah.',
      };
      batch.set(itemRef, {
        id_barang: item.id_barang,
        jenis_laporan: item.jenis_laporan,
        nama_barang: item.nama_barang,
        kategori: item.kategori,
        deskripsi: item.deskripsi,
        foto_url: item.foto_url,
        lokasi: item.lokasi,
        tanggal_laporan: item.tanggal_laporan,
        kontak_ringkas: item.kontak_ringkas,
        status_barang: item.status_barang,
        lokasi_penyimpanan: item.lokasi_penyimpanan,
        visibility: 'public',
        reporterUid: user.uid,
        reporterName: item.reporterName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'lost_found_items', item.id_barang, 'contact', 'info'), {
        kontak: sampleContact.kontak,
        catatan_kontak: sampleContact.catatan_kontak,
        reporterUid: user.uid,
        updatedAt: serverTimestamp(),
      });
      seededCount += 1;
    }
  }

  const seqRef = doc(db, 'meta', 'report_sequence');
  const seqSnap = await getDoc(seqRef);
  if (!seqSnap.exists()) {
    batch.set(seqRef, {
      lastNumber: 7,
      updatedAt: serverTimestamp(),
    });
  }

  if (seededCount > 0 || !seqSnap.exists()) {
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'lost_found_items');
    }
  }

  return seededCount;
}

export interface SubmitClaimInput {
  nim_nip: string;
  fakultas_unit: string;
  bukti_kepemilikan: string;
  kontak_pengklaim: string;
}

export async function submitOwnershipClaim(
  item: LostFoundItem,
  input: SubmitClaimInput,
  user: User,
): Promise<void> {
  if (!user.emailVerified || !isUndikshaEmail(user.email)) {
    throw new Error(
      'Pengajuan klaim kepemilikan wajib menggunakan akun Google resmi UNDIKSHA (@student.undiksha.ac.id atau @undiksha.ac.id).',
    );
  }
  if (item.jenis_laporan !== 'temuan') {
    throw new Error('Klaim kepemilikan hanya dapat diajukan untuk laporan Barang Temuan.');
  }
  if (item.status_barang === 'Telah Dikembalikan') {
    throw new Error('Barang ini sudah berstatus Telah Dikembalikan.');
  }
  if (item.reporterUid === user.uid) {
    throw new Error('Anda tidak dapat mengajukan klaim pada laporan yang Anda buat sendiri.');
  }

  const nimNip = input.nim_nip.trim();
  const fakultasUnit = input.fakultas_unit.trim();
  const bukti = input.bukti_kepemilikan.trim();
  const kontakPengklaim = input.kontak_pengklaim.trim();

  if (nimNip.length < VALIDATION_LIMITS.NIM_MIN || nimNip.length > VALIDATION_LIMITS.NIM_MAX) {
    throw new Error('NIM / NIP wajib diisi (5 hingga 30 karakter).');
  }
  if (
    fakultasUnit.length < VALIDATION_LIMITS.FAKULTAS_MIN ||
    fakultasUnit.length > VALIDATION_LIMITS.FAKULTAS_MAX
  ) {
    throw new Error('Fakultas atau unit kerja wajib dipilih.');
  }
  if (bukti.length < VALIDATION_LIMITS.BUKTI_MIN || bukti.length > VALIDATION_LIMITS.BUKTI_MAX) {
    throw new Error('Bukti atau ciri khusus kepemilikan minimal 10 karakter.');
  }
  if (
    kontakPengklaim.length < VALIDATION_LIMITS.KONTAK_MIN ||
    kontakPengklaim.length > VALIDATION_LIMITS.KONTAK_MAX
  ) {
    throw new Error('Kontak aktif pengklaim minimal 5 karakter.');
  }

  const itemRef = doc(db, 'lost_found_items', item.id_barang);
  const claimPath = `lost_found_items/${item.id_barang}/claims/${user.uid}`;

  try {
    const itemSnap = await getDoc(itemRef);
    if (!itemSnap.exists()) {
      throw new Error(
        'Laporan contoh ini belum tersimpan di database Firestore. Admin perlu menekan "Simpan Data Contoh ke Firestore" di menu Status Barang, atau ajukan klaim pada laporan baru.',
      );
    }

    const claimRef = doc(db, 'lost_found_items', item.id_barang, 'claims', user.uid);
    const existingClaim = await getDoc(claimRef);
    if (existingClaim.exists()) {
      throw new Error('Anda sudah mengajukan klaim kepemilikan untuk barang ini.');
    }

    await setDoc(claimRef, {
      claimantUid: user.uid,
      claimantName: (user.displayName || user.email?.split('@')[0] || 'Mahasiswa UNDIKSHA').slice(0, 100),
      claimantEmail: user.email!.slice(0, 150),
      nim_nip: nimNip,
      fakultas_unit: fakultasUnit,
      bukti_kepemilikan: bukti,
      kontak_pengklaim: kontakPengklaim,
      status_klaim: 'Menunggu Verifikasi' as StatusKlaim,
      catatan_verifikasi: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('Laporan contoh ini belum tersimpan') ||
        error.message.includes('sudah mengajukan klaim'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, claimPath);
  }
}

function mapClaimDoc(id: string, d: Record<string, unknown>): OwnershipClaim {
  return {
    claimId: id,
    claimantUid: String(d.claimantUid || id),
    claimantName: String(d.claimantName || ''),
    claimantEmail: String(d.claimantEmail || ''),
    nim_nip: String(d.nim_nip || ''),
    fakultas_unit: String(d.fakultas_unit || ''),
    bukti_kepemilikan: String(d.bukti_kepemilikan || ''),
    kontak_pengklaim: String(d.kontak_pengklaim || ''),
    status_klaim: (d.status_klaim as StatusKlaim) || 'Menunggu Verifikasi',
    catatan_verifikasi: String(d.catatan_verifikasi || ''),
    createdAtMs: toMillis(d.createdAt),
    updatedAtMs: toMillis(d.updatedAt),
  };
}

export async function fetchMyClaimForItem(
  itemId: string,
  uid: string,
): Promise<OwnershipClaim | null> {
  const path = `lost_found_items/${itemId}/claims/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'lost_found_items', itemId, 'claims', uid));
    if (!snap.exists()) return null;
    return mapClaimDoc(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchClaimsForItem(itemId: string): Promise<OwnershipClaim[]> {
  const path = `lost_found_items/${itemId}/claims`;
  try {
    const q = query(collection(db, 'lost_found_items', itemId, 'claims'), limit(30));
    const snap = await getDocs(q);
    const list = snap.docs.map((docSnap) =>
      mapClaimDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
    );
    list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function reviewOwnershipClaim(
  item: LostFoundItem,
  claim: OwnershipClaim,
  decision: 'Disetujui' | 'Ditolak',
  catatan: string,
  user: User,
): Promise<void> {
  if (!isUndikshaEmail(user.email)) {
    throw new Error('Wajib menggunakan akun UNDIKSHA.');
  }
  const cleanNote = catatan.trim().slice(0, VALIDATION_LIMITS.CATATAN_VERIFIKASI_MAX);
  const claimRef = doc(db, 'lost_found_items', item.id_barang, 'claims', claim.claimId);
  const itemRef = doc(db, 'lost_found_items', item.id_barang);
  const path = `lost_found_items/${item.id_barang}/claims/${claim.claimId}`;

  try {
    const batch = writeBatch(db);
    batch.update(claimRef, {
      status_klaim: decision,
      catatan_verifikasi: cleanNote,
      updatedAt: serverTimestamp(),
    });
    if (decision === 'Disetujui') {
      batch.update(itemRef, {
        status_barang: 'Telah Dikembalikan',
        lokasi_penyimpanan: `Telah Diterima Pemilik (${claim.claimantName})`,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
