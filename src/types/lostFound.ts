export type JenisLaporan = 'hilang' | 'temuan';

export type StatusBarang = 'Belum Ditemukan' | 'Ditemukan' | 'Telah Dikembalikan';

export type KategoriBarang =
  | 'Dompet & Identitas'
  | 'Kunci'
  | 'Elektronik & HP'
  | 'Helm & Kendaraan'
  | 'Alat Tulis & Buku'
  | 'Tas & Aksesori'
  | 'Lainnya';

export type MenuKey =
  | 'beranda'
  | 'lapor-hilang'
  | 'lapor-temuan'
  | 'cari'
  | 'status'
  | 'panduan'
  | 'kontak';

export interface LostFoundItem {
  id_barang: string;
  jenis_laporan: JenisLaporan;
  nama_barang: string;
  kategori: KategoriBarang;
  deskripsi: string;
  foto_url: string;
  lokasi: string;
  tanggal_laporan: string;
  kontak_ringkas: string;
  status_barang: StatusBarang;
  lokasi_penyimpanan: string;
  visibility: 'public';
  reporterUid: string;
  reporterName: string;
  createdAtMs: number;
  updatedAtMs: number;
  isSampleOnly?: boolean;
}

export interface ItemContactInfo {
  kontak: string;
  catatan_kontak: string;
}

export type StatusKlaim = 'Menunggu Verifikasi' | 'Disetujui' | 'Ditolak';

export interface OwnershipClaim {
  claimId: string;
  claimantUid: string;
  claimantName: string;
  claimantEmail: string;
  nim_nip: string;
  fakultas_unit: string;
  bukti_kepemilikan: string;
  kontak_pengklaim: string;
  status_klaim: StatusKlaim;
  catatan_verifikasi: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export const FAKULTAS_UNIT_LIST: string[] = [
  'Fakultas Teknik dan Kejuruan (FTK)',
  'Fakultas Hukum dan Ilmu Sosial (FHIS)',
  'Fakultas Matematika dan IPA (FMIPA)',
  'Fakultas Ilmu Pendidikan (FIP)',
  'Fakultas Ekonomi (FE)',
  'Fakultas Bahasa dan Seni (FBS)',
  'Fakultas Olahraga dan Kesehatan (FOK)',
  'Fakultas Kedokteran (FK)',
  'Pascasarjana / Unit Kerja UNDIKSHA',
];

export const KATEGORI_LIST: KategoriBarang[] = [
  'Dompet & Identitas',
  'Kunci',
  'Elektronik & HP',
  'Helm & Kendaraan',
  'Alat Tulis & Buku',
  'Tas & Aksesori',
  'Lainnya',
];

export const STATUS_LIST: StatusBarang[] = [
  'Belum Ditemukan',
  'Ditemukan',
  'Telah Dikembalikan',
];

export const LOKASI_KAMPUS_PRESETS: string[] = [
  'Parkiran Fakultas Teknik dan Kejuruan (FTK)',
  'Pos Satpam Utama Gerbang Depan UNDIKSHA',
  'Gedung UPT TIK UNDIKSHA',
  'Perpustakaan Pusat UNDIKSHA',
  'Fakultas Hukum dan Ilmu Sosial (FHIS)',
  'Parkiran Barat FMIPA Kampus Tengah',
  'Gedung Auditorium Kampus Tengah',
  'Kampus Jinengdalem UNDIKSHA',
];

export const STORAGE_PRESETS_TEMUAN: string[] = [
  'Masih di Penemu',
  'Sudah Diserahkan ke Pos Satpam',
];

export const STORAGE_UPDATE_PRESETS: string[] = [
  'Masih di Penemu',
  'Sudah Diserahkan ke Pos Satpam',
  'Pos Satpam Utama Gerbang Depan',
  'UPT TIK UNDIKSHA (Penelusuran Pemilik)',
  'Telah Diterima Pemilik',
  'Menunggu Pencarian',
];

export const UNDIKSHA_EMAIL_REGEX =
  /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9-]+\.)?undiksha\.ac\.id$/i;

export function isUndikshaEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return UNDIKSHA_EMAIL_REGEX.test(email.trim());
}

export const VALIDATION_LIMITS = {
  ID_BARANG_REGEX: /^LF-2026-[0-9]{3,6}$/,
  TANGGAL_REGEX: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  NAMA_MIN: 2,
  NAMA_MAX: 100,
  DESKRIPSI_MIN: 5,
  DESKRIPSI_MAX: 1000,
  LOKASI_MIN: 2,
  LOKASI_MAX: 150,
  PENYIMPANAN_MIN: 2,
  PENYIMPANAN_MAX: 150,
  KONTAK_MIN: 5,
  KONTAK_MAX: 100,
  CATATAN_KONTAK_MAX: 200,
  FOTO_MAX: 150000,
  NIM_MIN: 5,
  NIM_MAX: 30,
  FAKULTAS_MIN: 2,
  FAKULTAS_MAX: 80,
  BUKTI_MIN: 10,
  BUKTI_MAX: 600,
  CATATAN_VERIFIKASI_MAX: 300,
};

export function maskContact(raw: string): string {
  const clean = raw.trim();
  if (!clean) return 'Tersedia bagi pengguna login';
  if (clean.includes('@')) {
    const [local, domain] = clean.split('@');
    const prefix = local.slice(0, 2);
    return `${prefix}••••@${domain}`;
  }
  const digits = clean.replace(/\s+/g, '');
  if (digits.length >= 8) {
    return `${digits.slice(0, 4)}-••••-${digits.slice(-4)}`;
  }
  return `${digits.slice(0, 2)}••••`;
}

export function formatTanggalIndonesia(isoDate: string): string {
  if (!isoDate || !VALIDATION_LIMITS.TANGGAL_REGEX.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const bulan = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  return `${d} ${bulan[(m - 1) % 12]} ${y}`;
}

export async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.onload = () => {
        const maxWidth = 640;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser tidak mendukung pemrosesan gambar.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.74;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 135000 && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        if (dataUrl.length > VALIDATION_LIMITS.FOTO_MAX) {
          reject(new Error('Ukuran gambar terlalu besar setelah dikompresi. Gunakan foto lain.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
