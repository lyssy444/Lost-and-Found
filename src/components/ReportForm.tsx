import { User } from 'firebase/auth';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Lock,
  LogIn,
  MapPin,
  Trash2,
} from 'lucide-react';
import React, { useState } from 'react';
import { createLostFoundReport } from '../services/itemsService';
import {
  compressImageToDataUrl,
  JenisLaporan,
  KATEGORI_LIST,
  KategoriBarang,
  LOKASI_KAMPUS_PRESETS,
  STORAGE_PRESETS_TEMUAN,
  VALIDATION_LIMITS,
} from '../types/lostFound';

interface ReportFormProps {
  mode: JenisLaporan;
  onChangeMode: (mode: JenisLaporan) => void;
  user: User | null;
  onSignIn: () => void;
  onSuccess: (createdId: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, desc?: string) => void;
}

export function ReportForm({
  mode,
  onChangeMode,
  user,
  onSignIn,
  onSuccess,
  onNotify,
}: ReportFormProps) {
  const todayIso = new Date().toISOString().slice(0, 10);

  const [namaBarang, setNamaBarang] = useState('');
  const [kategori, setKategori] = useState<KategoriBarang>('Dompet & Identitas');
  const [deskripsi, setDeskripsi] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [fotoPreviewName, setFotoPreviewName] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [tanggalLaporan, setTanggalLaporan] = useState(todayIso);
  const [kontak, setKontak] = useState('');
  const [catatanKontak, setCatatanKontak] = useState('');
  const [lokasiPenyimpanan, setLokasiPenyimpanan] = useState('Sudah Diserahkan ke Pos Satpam');
  const [detailPos, setDetailPos] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [lastCreatedId, setLastCreatedId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setCompressing(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      setFotoUrl(compressed);
      setFotoPreviewName(file.name);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses foto.';
      setFormError(msg);
      onNotify('error', 'Unggah Foto Gagal', msg);
    } finally {
      setCompressing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user) {
      setFormError('Silakan masuk dengan akun Google terlebih dahulu sebelum mengirim laporan.');
      onNotify('info', 'Masuk Diperlukan', 'Klik tombol Masuk dengan Google untuk mengirim laporan.');
      return;
    }

    const finalStorage =
      mode === 'hilang'
        ? 'Menunggu Pencarian'
        : detailPos.trim()
          ? `${lokasiPenyimpanan} (${detailPos.trim()})`
          : lokasiPenyimpanan;

    setSubmitting(true);
    try {
      const newId = await createLostFoundReport(
        {
          jenis_laporan: mode,
          nama_barang: namaBarang,
          kategori,
          deskripsi,
          foto_url: fotoUrl,
          lokasi,
          tanggal_laporan: tanggalLaporan,
          kontak,
          catatan_kontak: catatanKontak,
          lokasi_penyimpanan: finalStorage,
        },
        user,
      );

      setLastCreatedId(newId);
      setNamaBarang('');
      setDeskripsi('');
      setFotoUrl('');
      setFotoPreviewName('');
      setLokasi('');
      setKontak('');
      setCatatanKontak('');
      setDetailPos('');

      onNotify(
        'success',
        `Laporan ${newId} Tersimpan`,
        mode === 'hilang'
          ? 'Laporan barang hilang Anda kini tampil di daftar pencarian kampus.'
          : 'Terima kasih! Laporan barang temuan Anda sudah aktif di sistem.',
      );
      onSuccess(newId);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan laporan.';
      setFormError(msg);
      onNotify('error', 'Gagal Menyimpan Laporan', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-4xl mx-auto"
    >
      {/* Header & Mode Switcher */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B256B]">
            {mode === 'hilang' ? 'Lapor Barang Hilang' : 'Lapor Barang Temuan'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {mode === 'hilang'
              ? 'Isi detail barang yang hilang agar sivitas akademika dan Pos Satpam dapat membantu pencarian.'
              : 'Laporkan barang yang Anda temukan beserta status penyerahan atau lokasi penyimpanannya.'}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => onChangeMode('hilang')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'hilang'
                ? 'bg-[#E86A17] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Barang Hilang
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('temuan')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'temuan'
                ? 'bg-[#0B256B] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Barang Temuan
          </button>
        </div>
      </div>

      {/* Sign-in Prompt if not logged in */}
      {!user && (
        <div className="mb-6 bg-[#0B256B]/5 border border-[#0B256B]/20 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#0B256B]">
              Masuk dengan Akun UNDIKSHA untuk Mengirim Laporan
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Wajib menggunakan akun Google <span className="font-mono">@student.undiksha.ac.id</span> atau <span className="font-mono">@undiksha.ac.id</span> guna menjaga keaslian laporan.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B256B] hover:bg-[#07194A] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogIn className="w-4 h-4" />
            Masuk Akun UNDIKSHA
          </button>
        </div>
      )}

      {lastCreatedId && (
        <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
          <div className="text-sm text-emerald-900">
            Laporan berhasil dibuat dengan ID{' '}
            <span className="font-mono font-bold tabular-nums">{lastCreatedId}</span>.
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
      >
        {/* Auto-ID Notice */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100">
          <div>
            <span className="text-xs font-medium text-slate-500">Format ID Laporan Otomatis</span>
            <p className="font-mono text-sm font-bold text-[#0B256B] mt-0.5 tabular-nums">
              LF-2026-xxx (Diterbitkan otomatis saat disimpan)
            </p>
          </div>
          <span className="text-xs text-slate-500">
            Jenis: <strong className="text-slate-800">{mode === 'hilang' ? 'Kehilangan' : 'Penemuan'}</strong>
          </span>
        </div>

        {/* Name & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="nama_barang" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Nama Barang <span className="text-[#E86A17]">*</span>
            </label>
            <input
              id="nama_barang"
              type="text"
              required
              minLength={VALIDATION_LIMITS.NAMA_MIN}
              maxLength={VALIDATION_LIMITS.NAMA_MAX}
              value={namaBarang}
              onChange={(e) => setNamaBarang(e.target.value)}
              placeholder="Contoh: Dompet Kulit Hitam / KTM / Helm KYT"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B256B] focus:ring-2 focus:ring-[#0B256B]/15"
            />
          </div>

          <div>
            <label htmlFor="kategori" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Kategori Barang <span className="text-[#E86A17]">*</span>
            </label>
            <select
              id="kategori"
              value={kategori}
              onChange={(e) => setKategori(e.target.value as KategoriBarang)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:border-[#0B256B] focus:ring-2 focus:ring-[#0B256B]/15"
            >
              {KATEGORI_LIST.map((kat) => (
                <option key={kat} value={kat}>
                  {kat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="deskripsi" className="block text-sm font-semibold text-slate-800">
              Deskripsi &amp; Ciri-Ciri Khusus <span className="text-[#E86A17]">*</span>
            </label>
            <span className="text-xs text-slate-400 tabular-nums">
              {deskripsi.length}/{VALIDATION_LIMITS.DESKRIPSI_MAX}
            </span>
          </div>
          <textarea
            id="deskripsi"
            rows={4}
            required
            minLength={VALIDATION_LIMITS.DESKRIPSI_MIN}
            maxLength={VALIDATION_LIMITS.DESKRIPSI_MAX}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Jelaskan warna, merek, stiker, isi di dalam barang (tanpa membeberkan nomor rahasia/PIN), atau perkiraan waktu kejadian."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B256B] focus:ring-2 focus:ring-[#0B256B]/15"
          />
        </div>

        {/* Location & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="sm:col-span-2">
            <label htmlFor="lokasi" className="block text-sm font-semibold text-slate-800 mb-1.5">
              {mode === 'hilang' ? 'Lokasi Perkiraan Hilang' : 'Lokasi Ditemukan'}{' '}
              <span className="text-[#E86A17]">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                id="lokasi"
                type="text"
                required
                minLength={VALIDATION_LIMITS.LOKASI_MIN}
                maxLength={VALIDATION_LIMITS.LOKASI_MAX}
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value)}
                placeholder="Contoh: Parkiran FTK / Ruang B204 Gedung UPT TIK"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B256B] focus:ring-2 focus:ring-[#0B256B]/15"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {LOKASI_KAMPUS_PRESETS.slice(0, 5).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setLokasi(preset)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="tanggal" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Tanggal Kejadian <span className="text-[#E86A17]">*</span>
            </label>
            <input
              id="tanggal"
              type="date"
              required
              max={todayIso}
              value={tanggalLaporan}
              onChange={(e) => setTanggalLaporan(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0B256B] focus:ring-2 focus:ring-[#0B256B]/15 tabular-nums"
            />
          </div>
        </div>

        {/* Storage Location (Found Item Only) */}
        {mode === 'temuan' && (
          <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <label className="block text-sm font-semibold text-[#0B256B]">
              Lokasi Penyimpanan Barang Temuan <span className="text-[#E86A17]">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STORAGE_PRESETS_TEMUAN.map((option) => (
                <label
                  key={option}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    lokasiPenyimpanan === option
                      ? 'bg-white border-[#0B256B] ring-1 ring-[#0B256B]/20'
                      : 'bg-white/70 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="lokasi_penyimpanan"
                    value={option}
                    checked={lokasiPenyimpanan === option}
                    onChange={(e) => setLokasiPenyimpanan(e.target.value)}
                    className="accent-[#0B256B]"
                  />
                  <span className="text-sm font-medium text-slate-800">{option}</span>
                </label>
              ))}
            </div>
            <div>
              <input
                type="text"
                maxLength={60}
                value={detailPos}
                onChange={(e) => setDetailPos(e.target.value)}
                placeholder="Keterangan tambahan lokasi (opsional, mis: Pos Satpam Gerbang Depan / Meja Piket FTK)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B256B]"
              />
            </div>
          </div>
        )}

        {/* Photo Upload */}
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
            Upload Foto Barang (Opsional)
          </label>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700 cursor-pointer transition-colors">
              {compressing ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#0B256B]" />
              ) : (
                <ImagePlus className="w-4 h-4 text-[#0B256B]" />
              )}
              <span>{compressing ? 'Memproses foto...' : 'Pilih Foto dari Perangkat'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {fotoUrl && (
              <div className="flex items-center gap-3">
                <img
                  src={fotoUrl}
                  alt="Pratinjau foto barang"
                  className="w-16 h-12 rounded-lg object-cover border border-slate-200"
                />
                <div className="text-xs text-slate-600 max-w-[200px] truncate">
                  {fotoPreviewName || 'Foto terlampir'}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFotoUrl('');
                    setFotoPreviewName('');
                  }}
                  aria-label="Hapus foto"
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Foto otomatis dikompresi agar ringan diakses lewat HP. Hindari memotret data sensitif seperti NIK atau PIN kartu.
          </p>
        </div>

        {/* Contact & Privacy Guard */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
          <div>
            <label htmlFor="kontak" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Kontak Pelapor (WhatsApp / Telp / Email) <span className="text-[#E86A17]">*</span>
            </label>
            <input
              id="kontak"
              type="text"
              required
              minLength={VALIDATION_LIMITS.KONTAK_MIN}
              maxLength={VALIDATION_LIMITS.KONTAK_MAX}
              value={kontak}
              onChange={(e) => setKontak(e.target.value)}
              placeholder="Contoh: 0812-3456-7890"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B256B] focus:ring-2 focus:ring-[#0B256B]/15"
            />
          </div>

          <div>
            <label htmlFor="catatan_kontak" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Catatan Waktu Dihubungi (Opsional)
            </label>
            <input
              id="catatan_kontak"
              type="text"
              maxLength={VALIDATION_LIMITS.CATATAN_KONTAK_MAX}
              value={catatanKontak}
              onChange={(e) => setCatatanKontak(e.target.value)}
              placeholder="Contoh: Aktif WhatsApp pukul 08.00–20.00 WITA"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B256B] focus:ring-2 focus:ring-[#0B256B]/15"
            />
          </div>
        </div>

        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
          <Lock className="w-4 h-4 text-[#0B256B] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Perlindungan Privasi:</strong> Nomor kontak Anda disamarkan pada halaman daftar utama
            dan hanya dapat dibuka melalui tombol <em>Tampilkan Kontak</em> di modal detail barang oleh
            pengguna yang sudah masuk dengan Google.
          </p>
        </div>

        {formError && (
          <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <motion.button
            type="submit"
            disabled={submitting || compressing}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.99 }}
            transition={{ duration: 0.16 }}
            className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
              mode === 'hilang'
                ? 'bg-[#E86A17] hover:bg-[#CF590D]'
                : 'bg-[#0B256B] hover:bg-[#07194A]'
            }`}
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting
              ? 'Menyimpan Laporan...'
              : mode === 'hilang'
                ? 'Kirim Laporan Barang Hilang'
                : 'Kirim Laporan Barang Temuan'}
          </motion.button>
        </div>
      </form>
    </motion.section>
  );
}
