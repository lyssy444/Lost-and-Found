import { motion } from 'motion/react';
import { Database, Eye, Loader2, MapPin, Package } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  formatTanggalIndonesia,
  LostFoundItem,
  STATUS_LIST,
} from '../types/lostFound';
import { getStatusVisual } from './ItemCard';

interface StatusTableSectionProps {
  items: LostFoundItem[];
  isAdmin: boolean;
  onSelectItem: (item: LostFoundItem) => void;
  onSeedSamples: () => Promise<void>;
}

export function StatusTableSection({
  items,
  isAdmin,
  onSelectItem,
  onSeedSamples,
}: StatusTableSectionProps) {
  const [statusTab, setStatusTab] = useState<'Semua' | LostFoundItem['status_barang']>('Semua');
  const [seeding, setSeeding] = useState(false);

  const hasUnsyncedSamples = items.some((i) => i.isSampleOnly);

  const filtered = useMemo(() => {
    if (statusTab === 'Semua') return items;
    return items.filter((item) => item.status_barang === statusTab);
  }, [items, statusTab]);

  const counts = useMemo(
    () => ({
      Semua: items.length,
      'Belum Ditemukan': items.filter((i) => i.status_barang === 'Belum Ditemukan').length,
      Ditemukan: items.filter((i) => i.status_barang === 'Ditemukan').length,
      'Telah Dikembalikan': items.filter((i) => i.status_barang === 'Telah Dikembalikan').length,
    }),
    [items],
  );

  const handleSeedClick = async () => {
    setSeeding(true);
    try {
      await onSeedSamples();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B256B]">
            Pelacakan Status &amp; Lokasi Penyimpanan
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pantau perkembangan penanganan barang beserta lokasi penyimpanan terkini di Pos Satpam atau penemu.
          </p>
        </div>

        {isAdmin && hasUnsyncedSamples && (
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedClick}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#0B256B]/25 bg-white hover:bg-slate-50 text-[#0B256B] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 self-start sm:self-auto whitespace-nowrap shrink-0"
          >
            {seeding ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Database className="w-3.5 h-3.5 text-[#E86A17]" />
            )}
            Simpan Data Contoh ke Firestore
          </button>
        )}
      </div>

      {/* Interactive Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 border border-slate-200 w-fit max-w-full">
        {(['Semua', ...STATUS_LIST] as const).map((tab) => {
          const active = statusTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                active
                  ? 'bg-white text-[#0B256B] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab} ({counts[tab]})
            </button>
          );
        })}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4 whitespace-nowrap">ID Laporan</th>
                <th className="py-3.5 px-4">Barang &amp; Kategori</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Jenis</th>
                <th className="py-3.5 px-4">Lokasi Penyimpanan Terbaru</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Status Penanganan</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Tanggal</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((item) => {
                const statusInfo = getStatusVisual(item.status_barang);
                const StatusIcon = statusInfo.icon;
                return (
                  <tr
                    key={item.id_barang}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#0B256B] whitespace-nowrap tabular-nums">
                      {item.id_barang}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900 line-clamp-1">
                        {item.nama_barang}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {item.kategori} · {item.lokasi}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          item.jenis_laporan === 'hilang'
                            ? 'text-[#E86A17]'
                            : 'text-[#0B256B]'
                        }`}
                      >
                        {item.jenis_laporan === 'hilang' ? 'Hilang' : 'Temuan'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{item.lokasi_penyimpanan}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusInfo.textClass}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                        {item.status_barang}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                      {formatTanggalIndonesia(item.tanggal_laporan)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#0B256B]/40 text-xs font-semibold text-[#0B256B] hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="p-10 text-center text-sm text-slate-500">
            <Package className="w-7 h-7 text-slate-300 mx-auto mb-2" />
            Belum ada laporan pada status ini.
          </div>
        )}
      </div>

      {/* Mobile Compact List Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((item) => {
          const statusInfo = getStatusVisual(item.status_barang);
          const StatusIcon = statusInfo.icon;
          return (
            <button
              key={item.id_barang}
              type="button"
              onClick={() => onSelectItem(item)}
              className="w-full text-left bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-[#0B256B] tabular-nums">
                  {item.id_barang}
                </span>
                <span className={`inline-flex items-center gap-1 font-semibold ${statusInfo.textClass}`}>
                  <StatusIcon className="w-3.5 h-3.5" />
                  {item.status_barang}
                </span>
              </div>
              <p className="font-display font-bold text-slate-900 text-sm">
                {item.nama_barang}
              </p>
              <div className="text-xs text-slate-600 space-y-1">
                <p>Penyimpanan: <strong className="text-slate-800">{item.lokasi_penyimpanan}</strong></p>
                <p className="text-slate-500">
                  {item.jenis_laporan === 'hilang' ? 'Hilang' : 'Temuan'} · {formatTanggalIndonesia(item.tanggal_laporan)}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </motion.section>
  );
}
