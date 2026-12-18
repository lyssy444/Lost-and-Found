import { motion } from 'motion/react';
import {
  ArrowRight,
  Camera,
  ClipboardCheck,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { MenuKey } from '../types/lostFound';

interface GuideSectionProps {
  onSelectMenu: (menu: MenuKey) => void;
}

export function GuideSection({ onSelectMenu }: GuideSectionProps) {
  const normalSteps = [
    {
      num: '01.',
      title: 'Periksa Keamanan & Foto Barang',
      desc: 'Ambil foto barang di lokasi penemuan tanpa memotret informasi sensitif (seperti PIN atau saldo rekening) sebagai dokumentasi awal.',
      icon: Camera,
    },
    {
      num: '02.',
      title: 'Serahkan ke Pos Satpam Terdekat',
      desc: 'Bawa barang ke Pos Satpam Utama Gerbang Depan UNDIKSHA atau pos keamanan fakultas (FTK, FHIS, FMIPA, Kampus Jinengdalem).',
      icon: ShieldCheck,
    },
    {
      num: '03.',
      title: 'Catat di Formulir Barang Temuan',
      desc: 'Isi menu Lapor Barang Temuan dan pilih keterangan lokasi penyimpanan "Sudah Diserahkan ke Pos Satpam" agar pemilik langsung tahu.',
      icon: ClipboardCheck,
    },
    {
      num: '04.',
      title: 'Verifikasi Saat Pengambilan',
      desc: 'Petugas keamanan akan mencocokkan ciri khusus dan KTM/KTP pemilik sebelum menyerahkan barang serta memperbarui status menjadi Telah Dikembalikan.',
      icon: UserCheck,
    },
  ];

  const absentGuardSteps = [
    {
      num: '01.',
      title: 'Jangan Tinggalkan Barang di Pos Kosong',
      desc: 'Apabila petugas keamanan sedang patroli atau tidak berada di pos, hindari meletakkan barang berharga di meja pos yang kosong untuk mencegah kehilangan lanjutan.',
    },
    {
      num: '02.',
      title: 'Laporkan Segera dengan Status "Masih di Penemu"',
      desc: 'Buka menu Lapor Barang Temuan, unggah foto barang, cantumkan lokasi ditemukan, lalu pilih lokasi penyimpanan "Masih di Penemu" sebagai bukti itikad baik dan catatan resmi agar tindakan tidak disalahartikan.',
    },
    {
      num: '03.',
      title: 'Hubungi Piket Satpam atau Titipkan ke Unit Fakultas / UPT TIK',
      desc: 'Hubungi nomor piket Pos Satpam pada menu Informasi Kontak. Jika barang memuat identitas mahasiswa/pegawai (KTM/KTP) dan pos masih kosong, Anda dapat menitipkannya sementara di loket layanan UPT TIK atau Tata Usaha fakultas terdekat pada jam kerja.',
    },
    {
      num: '04.',
      title: 'Perbarui Lokasi Setelah Serah Terima',
      desc: 'Setelah petugas kembali atau serah terima selesai dilakukan, buka detail laporan Anda dan perbarui lokasi penyimpanan menjadi "Sudah Diserahkan ke Pos Satpam".',
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-10"
    >
      <div className="max-w-3xl">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B256B]">
          Panduan Penyerahan Barang Temuan
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
          Prosedur resmi penyerahan barang temuan di lingkungan UNDIKSHA agar aman bagi penemu,
          jelas bagi petugas keamanan, dan cepat ditemukan oleh pemiliknya.
        </p>
      </div>

      {/* Scenario A: Guard Present */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#0B256B]/8 text-[#0B256B]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Prosedur Standar Penyerahan di Pos Satpam
            </h2>
            <p className="text-xs text-slate-500">
              Dilakukan ketika petugas keamanan sedang berjaga di pos kampus.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {normalSteps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-sm font-bold text-[#E86A17]">
                      {step.num}
                    </span>
                    <Icon className="w-4 h-4 text-[#0B256B]" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scenario B: Security Guard Away from Post */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#E86A17]/10 text-[#E86A17] shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B256B]">
                Prosedur Jika Petugas Keamanan Tidak Berada di Pos
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Ikuti langkah berikut saat petugas sedang berkeliling patroli atau belum kembali ke pos agar barang tetap aman dan posisi Anda terlindungi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectMenu('lapor-temuan')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E86A17] hover:bg-[#CF590D] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start"
          >
            Lapor Barang Temuan
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {absentGuardSteps.map((step) => (
            <div
              key={step.num}
              className="p-5 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#0B256B]">
                  {step.num}
                </span>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {step.title}
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pl-7">
                {step.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#0B256B]" />
            Titik pos resmi: Pos Satpam Gerbang Depan Kampus Tengah, Pos FTK/FMIPA, dan Pos Kampus Jinengdalem.
          </span>
          <button
            type="button"
            onClick={() => onSelectMenu('kontak')}
            className="font-semibold text-[#0B256B] hover:text-[#E86A17] transition-colors cursor-pointer"
          >
            Lihat kontak Pos Satpam &amp; UPT TIK →
          </button>
        </div>
      </div>
    </motion.section>
  );
}
