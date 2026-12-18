import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Compass,
  PackageCheck,
  PackageSearch,
  PhoneCall,
  PlusCircle,
  Search,
} from 'lucide-react';
import { HERO_CAMPUS_IMAGE } from '../data/sampleItems';
import { LostFoundItem, MenuKey } from '../types/lostFound';
import { ItemCard } from './ItemCard';

interface HeroAndStatsProps {
  items: LostFoundItem[];
  loading: boolean;
  onSelectMenu: (menu: MenuKey) => void;
  onSelectItem: (item: LostFoundItem) => void;
}

const heroContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const heroChild = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] as const },
  },
};

export function HeroAndStats({
  items,
  loading,
  onSelectMenu,
  onSelectItem,
}: HeroAndStatsProps) {
  const totalHilang = items.filter((i) => i.status_barang === 'Belum Ditemukan').length;
  const totalDitemukan = items.filter((i) => i.status_barang === 'Ditemukan').length;
  const totalDikembalikan = items.filter(
    (i) => i.status_barang === 'Telah Dikembalikan',
  ).length;
  const totalLaporan = items.length;

  const latestItems = items.slice(0, 6);

  const stats = [
    {
      label: 'Total Laporan Tercatat',
      value: totalLaporan,
      note: 'Seluruh laporan aktif & arsip',
      icon: ClipboardList,
      accent: 'text-[#0B256B]',
    },
    {
      label: 'Barang Belum Ditemukan',
      value: totalHilang,
      note: 'Dalam pencarian warga kampus',
      icon: PackageSearch,
      accent: 'text-[#E86A17]',
    },
    {
      label: 'Barang Ditemukan',
      value: totalDitemukan,
      note: 'Menunggu pengambilan pemilik',
      icon: PackageCheck,
      accent: 'text-[#0B256B]',
    },
    {
      label: 'Telah Dikembalikan',
      value: totalDikembalikan,
      note: 'Berhasil diserahkan kembali',
      icon: CheckCircle2,
      accent: 'text-emerald-700',
    },
  ];

  const quickShortcuts: {
    key: MenuKey;
    title: string;
    desc: string;
    icon: typeof Search;
  }[] = [
    {
      key: 'lapor-hilang',
      title: 'Lapor Barang Hilang',
      desc: 'Buat laporan kehilangan dengan ID otomatis.',
      icon: PackageSearch,
    },
    {
      key: 'lapor-temuan',
      title: 'Lapor Barang Temuan',
      desc: 'Catat barang temuan & lokasi penyimpanannya.',
      icon: PlusCircle,
    },
    {
      key: 'cari',
      title: 'Cari Barang',
      desc: 'Filter berdasarkan kata kunci, kategori, dan jenis.',
      icon: Search,
    },
    {
      key: 'status',
      title: 'Status Barang',
      desc: 'Pantau status penanganan dan pos penyimpanan.',
      icon: ClipboardList,
    },
    {
      key: 'panduan',
      title: 'Panduan Penyerahan',
      desc: 'Prosedur titip barang saat petugas tidak di pos.',
      icon: Compass,
    },
    {
      key: 'kontak',
      title: 'Informasi Kontak',
      desc: 'Hubungi Pos Satpam & bantuan penelusuran UPT TIK.',
      icon: PhoneCall,
    },
  ];

  return (
    <div className="space-y-14">
      {/* Split 2-Column Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <motion.div
          variants={heroContainer}
          initial="hidden"
          animate="show"
          className="lg:col-span-7 flex flex-col justify-center py-2"
        >
          <motion.p
            variants={heroChild}
            className="text-xs sm:text-sm font-semibold text-[#E86A17] tracking-wide mb-3"
          >
            Portal Terpusat Universitas Pendidikan Ganesha · Singaraja
          </motion.p>

          <motion.h1
            variants={heroChild}
            className="font-display font-extrabold text-[#0B256B] tracking-tight leading-[1.12] [text-wrap:balance]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3.2rem)' }}
          >
            Temukan Kembali Barang Hilang di Lingkungan Kampus UNDIKSHA
          </motion.h1>

          <motion.p
            variants={heroChild}
            className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl"
          >
            Media resmi pelaporan barang hilang, pencatatan barang temuan, dan pelacakan
            posisi penyimpanan di Pos Satpam maupun penemu. Terhubung dengan prosedur
            penyerahan kampus dan penelusuran identitas bersama UPT TIK UNDIKSHA.
          </motion.p>

          <motion.div
            variants={heroChild}
            className="mt-7 flex flex-wrap items-center gap-3.5"
          >
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => onSelectMenu('lapor-hilang')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#E86A17] hover:bg-[#CF590D] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Lapor Barang Hilang
              <ArrowRight className="w-4 h-4" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => onSelectMenu('lapor-temuan')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B256B] hover:bg-[#07194A] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Lapor Barang Temuan
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              transition={{ duration: 0.16 }}
              onClick={() => onSelectMenu('cari')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-300 bg-white hover:border-[#0B256B]/40 text-slate-700 hover:text-[#0B256B] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Search className="w-4 h-4" />
              Cari Barang
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Right Hero Campus Visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[260px] lg:min-h-[340px]"
        >
          <img
            src="/assets/halaman-undiksha.jpg"
            alt="Kawasan Kampus Tengah Universitas Pendidikan Ganesha di Singaraja"
            referrerPolicy="no-referrer"
            className="w-full h-full lg:h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07194A]/85 via-[#07194A]/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <p className="text-xs font-medium text-white/80">
              Kampus Tengah UNDIKSHA · Jl. Udayana No. 11
            </p>
            <p className="text-sm sm:text-base font-display font-semibold mt-0.5 leading-snug">
              Terintegrasi dengan Pos Satpam Kampus &amp; Layanan UPT TIK
            </p>
          </div>
        </motion.div>
      </section>

      {/* Full-Width 4-Column Real-Time Statistics Strip */}
      <section aria-label="Statistik real-time laporan">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.28,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                  <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
                    {loading ? '—' : stat.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{stat.note}</p>
                </div>
                <div className={`p-2.5 rounded-xl bg-slate-50 border border-slate-100 ${stat.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Quick Menu Directory (All 6 core actions) */}
      <section aria-label="Akses layanan utama">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B256B]">
              Layanan Sistem Informasi Lost &amp; Found
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Pilih layanan pelaporan, pencarian, atau panduan penyerahan barang temuan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickShortcuts.map((shortcut, idx) => {
            const Icon = shortcut.icon;
            return (
              <motion.button
                key={shortcut.key}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.25,
                  delay: idx * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -3 }}
                onClick={() => onSelectMenu(shortcut.key)}
                className="text-left bg-white border border-slate-200 hover:border-[#0B256B]/40 hover:shadow-sm rounded-2xl p-5 transition-all cursor-pointer flex items-start gap-4 group"
              >
                <div className="p-2.5 rounded-xl bg-[#0B256B]/6 text-[#0B256B] group-hover:bg-[#E86A17]/10 group-hover:text-[#E86A17] transition-colors shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-bold text-slate-900 group-hover:text-[#0B256B] transition-colors">
                    {shortcut.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {shortcut.desc}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Latest Reports Section */}
      <section aria-label="Daftar laporan terbaru">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B256B]">
              Laporan Terbaru di Kampus
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Klik kartu barang untuk melihat ciri lengkap, lokasi penyimpanan, dan akses kontak pelapor.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectMenu('cari')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E86A17] hover:text-[#CF590D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Lihat semua laporan
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {latestItems.map((item, idx) => (
            <ItemCard
              key={item.id_barang}
              item={item}
              index={idx}
              onSelect={onSelectItem}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
