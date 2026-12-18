import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import Lenis from 'lenis';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GuideSection } from './components/GuideSection';
import { Header } from './components/Header';
import { HeroAndStats } from './components/HeroAndStats';
import { ItemDetailModal } from './components/ItemDetailModal';
import { ReportForm } from './components/ReportForm';
import { SearchSection } from './components/SearchSection';
import { StatusTableSection } from './components/StatusTableSection';
import { ToastContainer, ToastMessage } from './components/Toast';
import { SAMPLE_ITEMS } from './data/sampleItems';
import { auth, googleProvider } from './lib/firebase';
import {
  isAdminUser,
  seedSampleItemsToFirestore,
  subscribePublicItems,
  syncUserProfile,
} from './services/itemsService';
import { isUndikshaEmail, LostFoundItem, MenuKey } from './types/lostFound';

function LostFoundApp() {
  const [activeMenu, setActiveMenu] = useState<MenuKey>('beranda');
  const [items, setItems] = useState<LostFoundItem[]>(SAMPLE_ITEMS);
  const [loadingItems, setLoadingItems] = useState(true);
  const [selectedItem, setSelectedItem] = useState<LostFoundItem | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const lenisRef = useRef<Lenis | null>(null);

  const addToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Initialize Lenis Smooth Scroll (respects prefers-reduced-motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis background scroll while detail modal is open
  useEffect(() => {
    if (selectedItem) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [selectedItem]);

  // Auth State Subscription (strictly allows @student.undiksha.ac.id / @undiksha.ac.id)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser && !isUndikshaEmail(currentUser.email)) {
        await signOut(auth).catch(() => {});
        setUser(null);
        setAuthLoading(false);
        addToast(
          'error',
          'Wajib Menggunakan Akun UNDIKSHA',
          'Akun di luar domain @student.undiksha.ac.id atau @undiksha.ac.id tidak diperbolehkan masuk untuk mencegah penyalahgunaan klaim barang.',
        );
        return;
      }
      setUser(currentUser);
      setAuthLoading(false);
      if (currentUser) {
        syncUserProfile(currentUser).catch((err) => {
          console.warn('Sinkronisasi profil pengguna gagal:', err);
        });
      }
    });
    return unsub;
  }, [addToast]);

  // Real-time Firestore Subscription for Public Campus Items
  useEffect(() => {
    const unsub = subscribePublicItems(
      (mergedItems) => {
        setItems(mergedItems);
        setLoadingItems(false);
      },
      (err) => {
        console.error('Gagal memuat daftar barang dari Firestore:', err);
        setLoadingItems(false);
      },
    );
    return unsub;
  }, []);

  const handleSelectMenu = useCallback((menu: MenuKey) => {
    setActiveMenu(menu);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 0.45 });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (!isUndikshaEmail(result.user.email)) {
        await signOut(auth).catch(() => {});
        addToast(
          'error',
          'Gunakan Akun Google UNDIKSHA',
          `Email ${result.user.email || ''} ditolak. Masuk wajib memakai akun @student.undiksha.ac.id atau @undiksha.ac.id.`,
        );
        return;
      }
      addToast(
        'success',
        'Berhasil Masuk Akun UNDIKSHA',
        `Selamat datang, ${result.user.displayName || result.user.email}.`,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      if (!message.includes('popup-closed-by-user')) {
        addToast('error', 'Gagal Masuk Akun UNDIKSHA', message);
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      addToast('info', 'Anda Telah Keluar', 'Sesi akun Google berhasil ditutup.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal keluar dari akun.';
      addToast('error', 'Gagal Keluar', message);
    }
  };

  const handleSeedSamples = async () => {
    if (!user) return;
    try {
      const count = await seedSampleItemsToFirestore(user);
      if (count > 0) {
        addToast(
          'success',
          `${count} Data Contoh Disimpan`,
          'Data awal UNDIKSHA kini tersimpan permanen di Firebase Firestore.',
        );
      } else {
        addToast('info', 'Sudah Tersinkron', 'Seluruh data contoh sudah berada di Firestore.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyinkronkan data.';
      addToast('error', 'Sinkronisasi Gagal', msg);
    }
  };

  const isAdmin = isAdminUser(user);

  const subNavMenus: { key: MenuKey; label: string }[] = [
    { key: 'beranda', label: 'Beranda' },
    { key: 'lapor-hilang', label: 'Lapor Barang Hilang' },
    { key: 'lapor-temuan', label: 'Lapor Barang Temuan' },
    { key: 'cari', label: 'Cari Barang' },
    { key: 'status', label: 'Status Barang' },
    { key: 'panduan', label: 'Panduan Penyerahan' },
    { key: 'kontak', label: 'Informasi Kontak' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        activeMenu={activeMenu}
        onSelectMenu={handleSelectMenu}
        user={user}
        authLoading={authLoading}
        isAdmin={isAdmin}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {/* Secondary Context Bar for Quick Switching Across All 7 Menus on Desktop */}
      {activeMenu !== 'beranda' && (
        <div className="hidden lg:block bg-white border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto">
            {subNavMenus.map((m) => {
              const active = activeMenu === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => handleSelectMenu(m.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0B256B] text-white'
                      : 'text-slate-600 hover:text-[#0B256B] hover:bg-slate-100'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <AnimatePresence mode="wait">
          {activeMenu === 'beranda' && (
            <motion.div
              key="beranda"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <HeroAndStats
                items={items}
                loading={loadingItems}
                onSelectMenu={handleSelectMenu}
                onSelectItem={setSelectedItem}
              />
            </motion.div>
          )}

          {(activeMenu === 'lapor-hilang' || activeMenu === 'lapor-temuan') && (
            <motion.div
              key="pelaporan"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <ReportForm
                mode={activeMenu === 'lapor-hilang' ? 'hilang' : 'temuan'}
                onChangeMode={(newMode) =>
                  handleSelectMenu(newMode === 'hilang' ? 'lapor-hilang' : 'lapor-temuan')
                }
                user={user}
                onSignIn={handleSignIn}
                onSuccess={() => {
                  handleSelectMenu('status');
                }}
                onNotify={addToast}
              />
            </motion.div>
          )}

          {activeMenu === 'cari' && (
            <motion.div
              key="cari"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <SearchSection items={items} onSelectItem={setSelectedItem} />
            </motion.div>
          )}

          {activeMenu === 'status' && (
            <motion.div
              key="status"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <StatusTableSection
                items={items}
                isAdmin={isAdmin}
                onSelectItem={setSelectedItem}
                onSeedSamples={handleSeedSamples}
              />
            </motion.div>
          )}

          {activeMenu === 'panduan' && (
            <motion.div
              key="panduan"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <GuideSection onSelectMenu={handleSelectMenu} />
            </motion.div>
          )}

          {activeMenu === 'kontak' && (
            <motion.div
              key="kontak"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <ContactSection />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Quiet Campus Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="font-display font-bold text-sm text-[#0B256B]">
              Sistem Informasi Lost and Found · Universitas Pendidikan Ganesha
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Kampus Tengah Jl. Udayana No. 11, Singaraja, Bali · Pos Satpam &amp; UPT TIK UNDIKSHA
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => handleSelectMenu('lapor-hilang')}
              className="hover:text-[#0B256B] cursor-pointer"
            >
              Lapor Hilang
            </button>
            <button
              type="button"
              onClick={() => handleSelectMenu('lapor-temuan')}
              className="hover:text-[#0B256B] cursor-pointer"
            >
              Lapor Temuan
            </button>
            <button
              type="button"
              onClick={() => handleSelectMenu('panduan')}
              className="hover:text-[#0B256B] cursor-pointer"
            >
              Panduan Penyerahan
            </button>
            <button
              type="button"
              onClick={() => handleSelectMenu('kontak')}
              className="hover:text-[#0B256B] cursor-pointer"
            >
              Kontak Satpam &amp; UPT TIK
            </button>
          </div>
        </div>
      </footer>

      <ItemDetailModal
        item={selectedItem}
        user={user}
        isAdmin={isAdmin}
        onClose={() => setSelectedItem(null)}
        onSignIn={handleSignIn}
        onNotify={addToast}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <LostFoundApp />
      </MotionConfig>
    </ErrorBoundary>
  );
}
