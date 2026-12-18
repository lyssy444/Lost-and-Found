import { motion } from 'motion/react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Package,
  SearchCheck,
} from 'lucide-react';
import { useState } from 'react';
import { formatTanggalIndonesia, LostFoundItem } from '../types/lostFound';

interface ItemCardProps {
  item: LostFoundItem;
  index?: number;
  onSelect: (item: LostFoundItem) => void;
}

export function getStatusVisual(status: LostFoundItem['status_barang']) {
  if (status === 'Telah Dikembalikan') {
    return {
      icon: CheckCircle2,
      textClass: 'text-emerald-700',
      surfaceClass: 'bg-emerald-50 border-emerald-200',
    };
  }
  if (status === 'Ditemukan') {
    return {
      icon: SearchCheck,
      textClass: 'text-[#0B256B]',
      surfaceClass: 'bg-blue-50 border-blue-200',
    };
  }
  return {
    icon: Clock,
    textClass: 'text-[#B45309]',
    surfaceClass: 'bg-amber-50 border-amber-200',
  };
}

export function ItemCard({ item, index = 0, onSelect }: ItemCardProps) {
  const [imgError, setImgError] = useState(false);
  const statusInfo = getStatusVisual(item.status_barang);
  const StatusIcon = statusInfo.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -4 }}
      className="group bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md hover:border-slate-300 transition-shadow duration-200 flex flex-col"
    >
      <button
        type="button"
        onClick={() => onSelect(item)}
        className="text-left flex flex-col flex-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B256B]"
      >
        {/* 4:3 Image or Styled Fallback */}
        <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden border-b border-slate-100">
          {item.foto_url && !imgError ? (
            <img
              src={item.foto_url}
              alt={item.nama_barang}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#0B256B]/8 via-slate-100 to-[#E86A17]/10 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#0B256B] mb-2.5 shadow-xs">
                <Package className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium text-slate-600 line-clamp-1">
                {item.kategori}
              </span>
              <span className="text-[11px] text-slate-400 mt-0.5">
                Foto tidak dilampirkan
              </span>
            </div>
          )}
        </div>

        {/* Card Content with Zero-Pill Metadata Discipline */}
        <div className="p-5 flex-1 flex flex-col">
          {/* Quiet 1-line unboxed kicker */}
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
            <span className="font-mono font-medium text-[#0B256B] tabular-nums">
              {item.id_barang}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={
                item.jenis_laporan === 'hilang'
                  ? 'font-semibold text-[#E86A17]'
                  : 'font-semibold text-[#0B256B]'
              }
            >
              {item.jenis_laporan === 'hilang' ? 'Barang Hilang' : 'Barang Temuan'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{item.kategori}</span>
          </div>

          <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-[#0B256B] transition-colors line-clamp-1">
            {item.nama_barang}
          </h3>

          <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 leading-relaxed flex-1">
            {item.deskripsi}
          </p>

          {/* Location & Date Metadata */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{item.lokasi}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-slate-500 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {formatTanggalIndonesia(item.tanggal_laporan)}
              </span>
              <span className={`inline-flex items-center gap-1 font-semibold ${statusInfo.textClass}`}>
                <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                {item.status_barang}
              </span>
            </div>
          </div>

          {/* Privacy-safe contact notice */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              Kontak dilindungi
            </span>
            <span className="font-semibold text-[#0B256B] group-hover:text-[#E86A17] transition-colors">
              Lihat detail →
            </span>
          </div>
        </div>
      </button>
    </motion.article>
  );
}
