import { motion } from 'motion/react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  JenisLaporan,
  KATEGORI_LIST,
  LostFoundItem,
  STATUS_LIST,
} from '../types/lostFound';
import { ItemCard } from './ItemCard';

interface SearchSectionProps {
  items: LostFoundItem[];
  onSelectItem: (item: LostFoundItem) => void;
}

export function SearchSection({ items, onSelectItem }: SearchSectionProps) {
  const [keyword, setKeyword] = useState('');
  const [jenisFilter, setJenisFilter] = useState<'semua' | JenisLaporan>('semua');
  const [kategoriFilter, setKategoriFilter] = useState<string>('semua');
  const [statusFilter, setStatusFilter] = useState<string>('semua');

  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return items.filter((item) => {
      if (jenisFilter !== 'semua' && item.jenis_laporan !== jenisFilter) return false;
      if (kategoriFilter !== 'semua' && item.kategori !== kategoriFilter) return false;
      if (statusFilter !== 'semua' && item.status_barang !== statusFilter) return false;
      if (!q) return true;
      return (
        item.nama_barang.toLowerCase().includes(q) ||
        item.id_barang.toLowerCase().includes(q) ||
        item.deskripsi.toLowerCase().includes(q) ||
        item.lokasi.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q)
      );
    });
  }, [items, keyword, jenisFilter, kategoriFilter, statusFilter]);

  const hasActiveFilter =
    keyword.trim() !== '' ||
    jenisFilter !== 'semua' ||
    kategoriFilter !== 'semua' ||
    statusFilter !== 'semua';

  const resetFilters = () => {
    setKeyword('');
    setJenisFilter('semua');
    setKategoriFilter('semua');
    setStatusFilter('semua');
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B256B]">
          Cari Barang Hilang &amp; Temuan
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Telusuri laporan berdasarkan nama barang, ID laporan, lokasi kampus, kategori, atau status penanganan.
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center">
          {/* Keyword Input */}
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari nama barang, ID (LF-2026-...), atau lokasi..."
              aria-label="Kata kunci pencarian barang"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B256B] focus:ring-2 focus:ring-[#0B256B]/15"
            />
          </div>

          {/* Segmented Report Type Filter */}
          <div className="lg:col-span-3 flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
            {(
              [
                { val: 'semua', label: 'Semua' },
                { val: 'hilang', label: 'Hilang' },
                { val: 'temuan', label: 'Temuan' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => setJenisFilter(opt.val)}
                className={`flex-1 py-2 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  jenisFilter === opt.val
                    ? 'bg-white text-[#0B256B] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Category Dropdown */}
          <div className="lg:col-span-2">
            <select
              aria-label="Filter kategori barang"
              value={kategoriFilter}
              onChange={(e) => setKategoriFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:border-[#0B256B]"
            >
              <option value="semua">Semua Kategori</option>
              {KATEGORI_LIST.map((kat) => (
                <option key={kat} value={kat}>
                  {kat}
                </option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="lg:col-span-2">
            <select
              aria-label="Filter status barang"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:border-[#0B256B]"
            >
              <option value="semua">Semua Status</option>
              {STATUS_LIST.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Result Count & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            Menampilkan <strong className="text-slate-800">{filteredItems.length}</strong> dari{' '}
            <strong className="text-slate-800">{items.length}</strong> laporan
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 font-semibold text-[#E86A17] hover:text-[#CF590D] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Atur ulang filter
            </button>
          )}
        </div>
      </div>

      {/* Results Grid or Empty State */}
      {filteredItems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <Search className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display text-lg font-bold text-slate-900">
            Barang Tidak Ditemukan
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
            Tidak ada laporan yang sesuai dengan kata kunci atau kombinasi filter yang Anda pilih.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B256B] text-white text-xs font-semibold hover:bg-[#07194A] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Tampilkan Semua Laporan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, idx) => (
            <ItemCard
              key={item.id_barang}
              item={item}
              index={idx}
              onSelect={onSelectItem}
            />
          ))}
        </div>
      )}
    </motion.section>
  );
}
