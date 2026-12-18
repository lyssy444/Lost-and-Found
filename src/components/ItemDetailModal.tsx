import { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import {
  BadgeCheck,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  FileCheck2,
  Loader2,
  Lock,
  LogIn,
  MapPin,
  Package,
  Phone,
  Save,
  ShieldCheck,
  User as UserIcon,
  X,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  fetchClaimsForItem,
  fetchItemContact,
  fetchMyClaimForItem,
  reviewOwnershipClaim,
  submitOwnershipClaim,
  updateItemStatusAndStorage,
} from '../services/itemsService';
import {
  FAKULTAS_UNIT_LIST,
  formatTanggalIndonesia,
  isUndikshaEmail,
  ItemContactInfo,
  LostFoundItem,
  OwnershipClaim,
  STATUS_LIST,
  StatusBarang,
  STORAGE_UPDATE_PRESETS,
  VALIDATION_LIMITS,
} from '../types/lostFound';
import { getStatusVisual } from './ItemCard';

interface ItemDetailModalProps {
  item: LostFoundItem | null;
  user: User | null;
  isAdmin: boolean;
  onClose: () => void;
  onSignIn: () => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, desc?: string) => void;
}

export function ItemDetailModal({
  item,
  user,
  isAdmin,
  onClose,
  onSignIn,
  onNotify,
}: ItemDetailModalProps) {
  const [imgError, setImgError] = useState(false);
  const [revealedContact, setRevealedContact] = useState<ItemContactInfo | null>(null);
  const [loadingContact, setLoadingContact] = useState(false);
  const [copied, setCopied] = useState(false);

  const [editStatus, setEditStatus] = useState<StatusBarang>('Belum Ditemukan');
  const [editStorage, setEditStorage] = useState('');
  const [editDeskripsi, setEditDeskripsi] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);

  // Ownership Claim States
  const [myClaim, setMyClaim] = useState<OwnershipClaim | null>(null);
  const [claimsList, setClaimsList] = useState<OwnershipClaim[]>([]);
  const [loadingClaims, setLoadingClaims] = useState(false);
  const [nimNip, setNimNip] = useState('');
  const [fakultasUnit, setFakultasUnit] = useState(FAKULTAS_UNIT_LIST[0]);
  const [buktiKepemilikan, setBuktiKepemilikan] = useState('');
  const [kontakPengklaim, setKontakPengklaim] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const canManage =
    !!item &&
    !!user &&
    (isAdmin || user.uid === item.reporterUid);

  const isLockedForReporter =
    !!item &&
    item.status_barang === 'Telah Dikembalikan' &&
    !isAdmin;

  const isVerifiedUndiksha = !!user && user.emailVerified && isUndikshaEmail(user.email);

  useEffect(() => {
    if (!item) return;
    setImgError(false);
    setRevealedContact(null);
    setLoadingContact(false);
    setCopied(false);
    setEditStatus(item.status_barang);
    setEditStorage(item.lokasi_penyimpanan);
    setEditDeskripsi(item.deskripsi);
    setMyClaim(null);
    setClaimsList([]);
    setNimNip('');
    setBuktiKepemilikan('');
    setKontakPengklaim('');
    setReviewNotes({});
  }, [item]);

  useEffect(() => {
    if (!item || !user || !isVerifiedUndiksha) return;
    if (item.jenis_laporan !== 'temuan' || item.isSampleOnly) return;

    let active = true;
    setLoadingClaims(true);

    const loadClaims = async () => {
      try {
        if (canManage) {
          const allClaims = await fetchClaimsForItem(item.id_barang);
          if (active) setClaimsList(allClaims);
        } else {
          const existingMine = await fetchMyClaimForItem(item.id_barang, user.uid);
          if (active) setMyClaim(existingMine);
        }
      } catch (err) {
        console.warn('Gagal memuat klaim barang:', err);
      } finally {
        if (active) setLoadingClaims(false);
      }
    };

    loadClaims();
    return () => {
      active = false;
    };
  }, [item, user, isVerifiedUndiksha, canManage]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  const handleRevealContact = async () => {
    if (!item) return;
    if (!user) {
      onSignIn();
      return;
    }
    setLoadingContact(true);
    try {
      const info = await fetchItemContact(item.id_barang, item.isSampleOnly);
      setRevealedContact(info);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat kontak.';
      onNotify('error', 'Tidak Dapat Memuat Kontak', msg);
    } finally {
      setLoadingContact(false);
    }
  };

  const handleCopyContact = async () => {
    if (!revealedContact?.kontak) return;
    try {
      await navigator.clipboard.writeText(revealedContact.kontak);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('info', 'Salin Manual', 'Silakan salin nomor kontak secara langsung.');
    }
  };

  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || !user) return;
    setSavingUpdate(true);
    try {
      await updateItemStatusAndStorage(
        item,
        {
          status_barang: editStatus,
          lokasi_penyimpanan: editStorage,
          deskripsi: editDeskripsi,
        },
        user,
      );
      onNotify(
        'success',
        `Status ${item.id_barang} Diperbarui`,
        `Status kini "${editStatus}" · Lokasi: ${editStorage}`,
      );
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memperbarui status barang.';
      onNotify('error', 'Pembaruan Gagal', msg);
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleSubmitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || !user) {
      onSignIn();
      return;
    }
    setSubmittingClaim(true);
    try {
      await submitOwnershipClaim(
        item,
        {
          nim_nip: nimNip,
          fakultas_unit: fakultasUnit,
          bukti_kepemilikan: buktiKepemilikan,
          kontak_pengklaim: kontakPengklaim,
        },
        user,
      );
      const saved = await fetchMyClaimForItem(item.id_barang, user.uid);
      setMyClaim(saved);
      onNotify(
        'success',
        'Klaim Kepemilikan Terkirim',
        `Pengajuan klaim atas ${item.id_barang} dicatat menggunakan akun ${user.email}.`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengirim pengajuan klaim.';
      onNotify('error', 'Pengajuan Klaim Gagal', msg);
    } finally {
      setSubmittingClaim(false);
    }
  };

  const handleReviewClaim = async (
    claim: OwnershipClaim,
    decision: 'Disetujui' | 'Ditolak',
  ) => {
    if (!item || !user) return;
    setReviewingId(claim.claimId);
    try {
      const note =
        reviewNotes[claim.claimId] ||
        (decision === 'Disetujui'
          ? 'Bukti kepemilikan cocok dan telah diverifikasi.'
          : 'Ciri barang belum sesuai dengan kondisi barang temuan.');
      await reviewOwnershipClaim(item, claim, decision, note, user);
      const updated = await fetchClaimsForItem(item.id_barang);
      setClaimsList(updated);
      onNotify(
        'success',
        decision === 'Disetujui' ? 'Klaim Disetujui' : 'Klaim Ditolak',
        decision === 'Disetujui'
          ? `Barang ${item.id_barang} otomatis ditandai Telah Dikembalikan.`
          : `Pengajuan klaim dari ${claim.claimantName} ditolak.`,
      );
      if (decision === 'Disetujui') {
        onClose();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses verifikasi klaim.';
      onNotify('error', 'Verifikasi Klaim Gagal', msg);
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <AnimatePresence>
      {item && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-item-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
          />

          {/* Modal Dialog */}
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-2xl"
          >
            {/* Sticky Modal Header */}
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-bold text-[#0B256B] tabular-nums">
                  {item.id_barang}
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span
                  className={
                    item.jenis_laporan === 'hilang'
                      ? 'font-semibold text-[#E86A17]'
                      : 'font-semibold text-[#0B256B]'
                  }
                >
                  {item.jenis_laporan === 'hilang' ? 'Laporan Kehilangan' : 'Laporan Penemuan'}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup detail barang"
                className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Media Preview */}
              <div className="rounded-xl overflow-hidden bg-slate-100 border border-slate-200 aspect-[16/9]">
                {item.foto_url && !imgError ? (
                  <img
                    src={item.foto_url}
                    alt={item.nama_barang}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0B256B]/8 via-slate-100 to-[#E86A17]/10 flex flex-col items-center justify-center p-6 text-center">
                    <Package className="w-9 h-9 text-[#0B256B] mb-2" />
                    <span className="text-sm font-medium text-slate-700">{item.kategori}</span>
                    <span className="text-xs text-slate-500 mt-0.5">
                      Tidak ada foto yang dilampirkan pada laporan ini
                    </span>
                  </div>
                )}
              </div>

              {/* Title & Status */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500">{item.kategori}</p>
                  <h2
                    id="modal-item-title"
                    className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-0.5"
                  >
                    {item.nama_barang}
                  </h2>
                </div>
                {(() => {
                  const s = getStatusVisual(item.status_barang);
                  const SIcon = s.icon;
                  return (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold shrink-0 self-start ${s.surfaceClass} ${s.textClass}`}
                    >
                      <SIcon className="w-3.5 h-3.5" />
                      {item.status_barang}
                    </span>
                  );
                })()}
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#E86A17] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">
                      {item.jenis_laporan === 'hilang' ? 'Lokasi Hilang' : 'Lokasi Ditemukan'}
                    </p>
                    <p className="font-medium text-slate-900">{item.lokasi}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Package className="w-4 h-4 text-[#0B256B] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Lokasi Penyimpanan Saat Ini</p>
                    <p className="font-semibold text-[#0B256B]">{item.lokasi_penyimpanan}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Tanggal Kejadian</p>
                    <p className="font-medium text-slate-900 tabular-nums">
                      {formatTanggalIndonesia(item.tanggal_laporan)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <UserIcon className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Dilaporkan Oleh</p>
                    <p className="font-medium text-slate-900">{item.reporterName}</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Deskripsi &amp; Ciri-Ciri
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {item.deskripsi}
                </p>
              </div>

              {/* Privacy-Protected Contact Box */}
              <div className="border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#0B256B]" />
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Informasi Kontak Pihak Terkait
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-500">Khusus Akun UNDIKSHA</span>
                </div>

                {revealedContact ? (
                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <Phone className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span className="font-mono text-sm font-bold text-slate-900 break-all">
                          {revealedContact.kontak}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyContact}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-xs font-semibold text-emerald-800 hover:bg-emerald-100/50 cursor-pointer shrink-0"
                      >
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? 'Tersalin' : 'Salin'}
                      </button>
                    </div>
                    {revealedContact.catatan_kontak && (
                      <p className="text-xs text-slate-600">{revealedContact.catatan_kontak}</p>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                    <div>
                      <p className="font-mono text-sm font-semibold text-slate-700 tabular-nums">
                        {item.kontak_ringkas}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isVerifiedUndiksha
                          ? 'Klik tombol di samping untuk menampilkan kontak lengkap.'
                          : 'Masuk dengan akun UNDIKSHA (@student.undiksha.ac.id) untuk melihat kontak.'}
                      </p>
                    </div>

                    {isVerifiedUndiksha ? (
                      <button
                        type="button"
                        disabled={loadingContact}
                        onClick={handleRevealContact}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0B256B] hover:bg-[#07194A] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                      >
                        {loadingContact ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                        Tampilkan Kontak
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onSignIn}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#E86A17] hover:bg-[#CF590D] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        Masuk UNDIKSHA
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Ownership Claim Section (Found Items Only) */}
              {item.jenis_laporan === 'temuan' && (
                <div className="border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BadgeCheck className="w-4 h-4 text-[#E86A17]" />
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {canManage
                          ? 'Verifikasi Pengajuan Klaim Kepemilikan'
                          : 'Ajukan Klaim Kepemilikan Barang'}
                      </h3>
                    </div>
                    <span className="text-[11px] font-medium text-[#0B256B]">
                      Wajib Akun UNDIKSHA
                    </span>
                  </div>

                  {!isVerifiedUndiksha ? (
                    <div className="bg-[#0B256B]/5 border border-[#0B256B]/20 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-xs text-slate-700 leading-relaxed">
                        Untuk mencegah penyalahgunaan dan klaim palsu, pengajuan klaim kepemilikan barang wajib menggunakan akun Google resmi UNDIKSHA (<span className="font-mono">@student.undiksha.ac.id</span> atau <span className="font-mono">@undiksha.ac.id</span>).
                      </p>
                      <button
                        type="button"
                        onClick={onSignIn}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0B256B] hover:bg-[#07194A] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        Masuk Akun UNDIKSHA
                      </button>
                    </div>
                  ) : loadingClaims ? (
                    <div className="py-4 flex items-center justify-center gap-2 text-xs text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin text-[#0B256B]" />
                      Memuat status klaim...
                    </div>
                  ) : canManage ? (
                    // Reporter / Admin Review List
                    item.isSampleOnly ? (
                      <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
                        Data contoh ini belum tersimpan di Firestore. Simpan data contoh melalui menu <strong>Status Barang</strong> terlebih dahulu agar mahasiswa dapat mengajukan klaim verifikasi secara langsung.
                      </p>
                    ) : claimsList.length === 0 ? (
                      <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">
                        Belum ada pengajuan klaim kepemilikan yang masuk untuk barang ini.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {claimsList.map((claim) => (
                          <div
                            key={claim.claimId}
                            className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="font-semibold text-slate-900">
                                  {claim.claimantName} · <span className="font-mono text-[#0B256B]">{claim.nim_nip}</span>
                                </p>
                                <p className="text-slate-500">
                                  {claim.claimantEmail} · {claim.fakultas_unit}
                                </p>
                              </div>
                              <span
                                className={`inline-flex items-center gap-1 font-semibold ${
                                  claim.status_klaim === 'Disetujui'
                                    ? 'text-emerald-700'
                                    : claim.status_klaim === 'Ditolak'
                                      ? 'text-rose-700'
                                      : 'text-[#B45309]'
                                }`}
                              >
                                {claim.status_klaim === 'Disetujui' ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                ) : claim.status_klaim === 'Ditolak' ? (
                                  <XCircle className="w-3.5 h-3.5" />
                                ) : (
                                  <Clock className="w-3.5 h-3.5" />
                                )}
                                {claim.status_klaim}
                              </span>
                            </div>

                            <div className="bg-white border border-slate-200 rounded-lg p-2.5 space-y-1">
                              <p className="text-slate-500 font-medium">Bukti / Ciri Kepemilikan:</p>
                              <p className="text-slate-800 leading-relaxed">{claim.bukti_kepemilikan}</p>
                              <p className="text-slate-600 pt-1">
                                Kontak pengklaim: <span className="font-mono font-semibold">{claim.kontak_pengklaim}</span>
                              </p>
                            </div>

                            {claim.catatan_verifikasi && (
                              <p className="text-slate-600">
                                Catatan verifikasi: <strong>{claim.catatan_verifikasi}</strong>
                              </p>
                            )}

                            {claim.status_klaim === 'Menunggu Verifikasi' && (
                              <div className="space-y-2 pt-1">
                                <input
                                  type="text"
                                  maxLength={VALIDATION_LIMITS.CATATAN_VERIFIKASI_MAX}
                                  value={reviewNotes[claim.claimId] || ''}
                                  onChange={(e) =>
                                    setReviewNotes((prev) => ({
                                      ...prev,
                                      [claim.claimId]: e.target.value,
                                    }))
                                  }
                                  placeholder="Catatan verifikasi (opsional, mis: Cocok dengan KTM di dalam dompet)"
                                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                                />
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    disabled={reviewingId === claim.claimId}
                                    onClick={() => handleReviewClaim(claim, 'Ditolak')}
                                    className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold cursor-pointer disabled:opacity-60"
                                  >
                                    Tolak
                                  </button>
                                  <button
                                    type="button"
                                    disabled={reviewingId === claim.claimId}
                                    onClick={() => handleReviewClaim(claim, 'Disetujui')}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer disabled:opacity-60"
                                  >
                                    {reviewingId === claim.claimId && (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    )}
                                    Setujui &amp; Serahkan
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )
                  ) : item.status_barang === 'Telah Dikembalikan' ? (
                    <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                      Barang ini telah berhasil dikembalikan kepada pemilik sahnya.
                    </p>
                  ) : myClaim ? (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                          <FileCheck2 className="w-4 h-4 text-[#0B256B]" />
                          Status Pengajuan Klaim Anda
                        </span>
                        <span
                          className={`font-semibold ${
                            myClaim.status_klaim === 'Disetujui'
                              ? 'text-emerald-700'
                              : myClaim.status_klaim === 'Ditolak'
                                ? 'text-rose-700'
                                : 'text-[#B45309]'
                          }`}
                        >
                          {myClaim.status_klaim}
                        </span>
                      </div>
                      <p className="text-slate-600">
                        Diajukan atas akun <span className="font-mono">{myClaim.claimantEmail}</span> (NIM/NIP: <span className="font-mono">{myClaim.nim_nip}</span>)
                      </p>
                      <p className="text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5">
                        {myClaim.bukti_kepemilikan}
                      </p>
                      {myClaim.catatan_verifikasi && (
                        <p className="text-slate-600">
                          Catatan petugas/pelapor: <strong>{myClaim.catatan_verifikasi}</strong>
                        </p>
                      )}
                    </div>
                  ) : item.isSampleOnly ? (
                    <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
                      Item ini merupakan data contoh awal. Admin perlu menekan <em>Simpan Data Contoh ke Firestore</em> di menu Status Barang agar pengajuan klaim daring aktif pada item ini.
                    </p>
                  ) : (
                    <form onSubmit={handleSubmitClaim} className="space-y-3.5">
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Identitas akun terverifikasi: <strong className="font-mono text-[#0B256B]">{user.email}</strong>. Sebutkan ciri khusus yang hanya diketahui pemilik asli sebagai verifikasi.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="claim_nim" className="block text-xs font-semibold text-slate-700 mb-1">
                            NIM / NIP <span className="text-[#E86A17]">*</span>
                          </label>
                          <input
                            id="claim_nim"
                            type="text"
                            required
                            minLength={VALIDATION_LIMITS.NIM_MIN}
                            maxLength={VALIDATION_LIMITS.NIM_MAX}
                            value={nimNip}
                            onChange={(e) => setNimNip(e.target.value)}
                            placeholder="Contoh: 2515051013"
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#0B256B]"
                          />
                        </div>

                        <div>
                          <label htmlFor="claim_fakultas" className="block text-xs font-semibold text-slate-700 mb-1">
                            Fakultas / Unit <span className="text-[#E86A17]">*</span>
                          </label>
                          <select
                            id="claim_fakultas"
                            value={fakultasUnit}
                            onChange={(e) => setFakultasUnit(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#0B256B]"
                          >
                            {FAKULTAS_UNIT_LIST.map((fak) => (
                              <option key={fak} value={fak}>
                                {fak}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="claim_bukti" className="block text-xs font-semibold text-slate-700 mb-1">
                          Bukti / Ciri Khusus Kepemilikan <span className="text-[#E86A17]">*</span>
                        </label>
                        <textarea
                          id="claim_bukti"
                          rows={2}
                          required
                          minLength={VALIDATION_LIMITS.BUKTI_MIN}
                          maxLength={VALIDATION_LIMITS.BUKTI_MAX}
                          value={buktiKepemilikan}
                          onChange={(e) => setBuktiKepemilikan(e.target.value)}
                          placeholder="Sebutkan isi spesifik, stiker, goresan, atau bukti lain yang membuktikan barang ini milik Anda."
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#0B256B]"
                        />
                      </div>

                      <div>
                        <label htmlFor="claim_kontak" className="block text-xs font-semibold text-slate-700 mb-1">
                          Nomor WhatsApp Aktif <span className="text-[#E86A17]">*</span>
                        </label>
                        <input
                          id="claim_kontak"
                          type="text"
                          required
                          minLength={VALIDATION_LIMITS.KONTAK_MIN}
                          maxLength={VALIDATION_LIMITS.KONTAK_MAX}
                          value={kontakPengklaim}
                          onChange={(e) => setKontakPengklaim(e.target.value)}
                          placeholder="Contoh: 0812-3456-7890"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#0B256B]"
                        />
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={submittingClaim}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B256B] hover:bg-[#07194A] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {submittingClaim && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          Ajukan Klaim Kepemilikan
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Status & Storage Update Panel (Reporter or Admin) */}
              {canManage && (
                <form
                  onSubmit={handleSaveUpdate}
                  className="border border-[#0B256B]/20 bg-[#0B256B]/[0.02] rounded-xl p-4 sm:p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#0B256B]" />
                      <h3 className="font-display text-sm font-bold text-[#0B256B]">
                        Perbarui Status &amp; Lokasi Penyimpanan
                      </h3>
                    </div>
                    <span className="text-[11px] font-medium text-slate-500">
                      {isAdmin ? 'Akses Admin' : 'Akses Pelapor'}
                    </span>
                  </div>

                  {isLockedForReporter ? (
                    <p className="text-xs text-slate-600 bg-white border border-slate-200 rounded-lg p-3">
                      Laporan ini sudah berstatus <strong>Telah Dikembalikan</strong> sehingga terkunci dari perubahan lebih lanjut. Hubungi admin apabila perlu koreksi data.
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="edit_status"
                            className="block text-xs font-semibold text-slate-700 mb-1"
                          >
                            Status Barang
                          </label>
                          <select
                            id="edit_status"
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value as StatusBarang)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B256B]"
                          >
                            {STATUS_LIST.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="edit_storage"
                            className="block text-xs font-semibold text-slate-700 mb-1"
                          >
                            Lokasi Penyimpanan Terbaru
                          </label>
                          <input
                            id="edit_storage"
                            type="text"
                            required
                            minLength={2}
                            maxLength={150}
                            value={editStorage}
                            onChange={(e) => setEditStorage(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B256B]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {STORAGE_UPDATE_PRESETS.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setEditStorage(preset)}
                            className="text-[11px] px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-[#0B256B]/40 text-slate-700 transition-colors cursor-pointer"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>

                      <div>
                        <label
                          htmlFor="edit_deskripsi"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Catatan / Deskripsi Tambahan
                        </label>
                        <textarea
                          id="edit_deskripsi"
                          rows={2}
                          required
                          minLength={5}
                          maxLength={1000}
                          value={editDeskripsi}
                          onChange={(e) => setEditDeskripsi(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#0B256B]"
                        />
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={savingUpdate}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E86A17] hover:bg-[#CF590D] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {savingUpdate ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Save className="w-3.5 h-3.5" />
                          )}
                          Simpan Pembaruan
                        </button>
                      </div>
                    </>
                  )}
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
