import { motion } from 'motion/react';
import { Building2, Clock, Mail, MapPin, Phone, ShieldCheck, UserSearch } from 'lucide-react';

export function ContactSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-8"
    >
      <div className="max-w-3xl">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B256B]">
          Informasi Kontak Resmi Kampus
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
          Hubungi unit keamanan untuk penyerahan atau pengambilan barang, serta koordinasi dengan UPT TIK
          apabila barang temuan memuat kartu identitas pemilik.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pos Satpam Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="p-3 rounded-xl bg-[#0B256B]/8 text-[#0B256B]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold text-[#E86A17]">
                Penyimpanan &amp; Pengambilan Barang
              </span>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Pos Satpam UNDIKSHA
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Lokasi utama penitipan dan pengambilan barang temuan di lingkungan Kampus Tengah maupun unit kampus lainnya.
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0B256B] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">Pos Satpam Utama Gerbang Depan</p>
                  <p className="text-xs text-slate-600">
                    Jl. Udayana No. 11, Banyuasri, Kec. Buleleng, Singaraja, Bali 81116
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#0B256B] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">Jam Layanan Piket Keamanan</p>
                  <p className="text-xs text-slate-600">
                    Siaga 24 jam (piket bergilir). Jika pos sedang kosong saat petugas patroli, gunakan prosedur pelaporan sementara.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#0B256B] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">Telepon / Piket Pos Keamanan</p>
                  <p className="font-mono text-xs text-[#0B256B] font-semibold mt-0.5 tabular-nums">
                    (0362) 22570 · Ext. Pos Keamanan Kampus Tengah
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-800">Syarat Pengambilan Barang:</strong> Wajib membawa KTM atau KTP asli, menyebutkan nomor ID laporan (<span className="font-mono">LF-2026-xxx</span>), serta memverifikasi ciri barang bersama petugas.
          </div>
        </div>

        {/* UPT TIK Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="p-3 rounded-xl bg-[#E86A17]/10 text-[#E86A17]">
                <UserSearch className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold text-[#0B256B]">
                Penelusuran Identitas Pemilik
              </span>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                UPT TIK Universitas Pendidikan Ganesha
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Membantu petugas keamanan menelusuri data kontak pemilik apabila barang yang ditemukan memiliki identitas (seperti KTM, NIM, atau kartu akses kampus).
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-[#E86A17] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">Gedung UPT TIK UNDIKSHA</p>
                  <p className="text-xs text-slate-600">
                    Kawasan Kampus Tengah UNDIKSHA, Jl. Udayana No. 11, Singaraja
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#E86A17] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">Jam Operasional Layanan</p>
                  <p className="text-xs text-slate-600">
                    Senin – Jumat, pukul 08.00 – 16.00 WITA
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#E86A17] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">Layanan Bantuan &amp; Email Resmi</p>
                  <p className="font-mono text-xs text-[#0B256B] font-semibold mt-0.5">
                    upt.tik@undiksha.ac.id
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-800">Catatan Privasi Data:</strong> Penelusuran data mahasiswa/pegawai oleh UPT TIK dilakukan secara internal melalui koordinasi petugas keamanan dan tidak dipublikasikan secara terbuka.
          </div>
        </div>
      </div>
    </motion.section>
  );
}
