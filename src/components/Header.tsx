import { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, LogIn, LogOut, Menu, PlusCircle, Search, ShieldCheck, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MenuKey } from '../types/lostFound';

interface HeaderProps {
  activeMenu: MenuKey;
  onSelectMenu: (menu: MenuKey) => void;
  user: User | null;
  authLoading: boolean;
  isAdmin: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const DESKTOP_NAV_ITEMS: { key: MenuKey; label: string }[] = [
  { key: 'beranda', label: 'Beranda' },
  { key: 'cari', label: 'Cari Barang' },
  { key: 'status', label: 'Status Barang' },
  { key: 'panduan', label: 'Panduan' },
  { key: 'kontak', label: 'Kontak' },
];

const MOBILE_MENU_ITEMS: { key: MenuKey; label: string }[] = [
  { key: 'beranda', label: 'Beranda' },
  { key: 'lapor-hilang', label: 'Lapor Barang Hilang' },
  { key: 'lapor-temuan', label: 'Lapor Barang Temuan' },
  { key: 'cari', label: 'Cari Barang' },
  { key: 'status', label: 'Status Barang' },
  { key: 'panduan', label: 'Panduan Penyerahan Barang' },
  { key: 'kontak', label: 'Informasi Kontak' },
];

export function Header({
  activeMenu,
  onSelectMenu,
  user,
  authLoading,
  isAdmin,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleNavClick = (key: MenuKey) => {
    onSelectMenu(key);
    setMobileOpen(false);
    setAccountOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Title */}
        <button
          type="button"
          onClick={() => handleNavClick('beranda')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B256B] rounded-lg"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M16 2L28 7V15.5C28 22.8 22.9 28.9 16 30.5C9.1 28.9 4 22.8 4 15.5V7L16 2Z"
              fill="#0B256B"
            />
            <path
              d="M16 6.5L23.5 9.8V15.5C23.5 20.4 20.3 24.6 16 26C11.7 24.6 8.5 20.4 8.5 15.5V9.8L16 6.5Z"
              stroke="#E86A17"
              strokeWidth="2"
            />
            <circle cx="15" cy="15" r="3.2" stroke="#FFFFFF" strokeWidth="1.8" />
            <path d="M17.5 17.5L20 20" stroke="#E86A17" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#0B256B]">
            Lost &amp; Found UNDIKSHA
          </span>
        </button>

        {/* Zone 2: Concise single-line desktop nav links */}
        <nav aria-label="Menu utama" className="hidden lg:flex items-center gap-6">
          {DESKTOP_NAV_ITEMS.map((item) => {
            const isActive = activeMenu === item.key;
            return (
              <motion.button
                key={item.key}
                type="button"
                whileHover={{ y: -1 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => handleNavClick(item.key)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B256B] rounded ${
                  isActive
                    ? 'text-[#0B256B] font-semibold'
                    : 'text-slate-600 hover:text-[#0B256B]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-x-0 -bottom-px h-0.5 bg-[#E86A17] rounded-full"
                  />
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (Google Sign In or User Menu) + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:block relative" ref={dropdownRef}>
            {authLoading ? (
              <div className="h-9 w-32 rounded-xl bg-slate-100 animate-pulse" />
            ) : user ? (
              <>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => setAccountOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-[#0B256B]/30 hover:shadow-sm transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Profil Pengguna'}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-lg object-cover border border-slate-200"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-lg bg-[#0B256B] text-white text-xs font-bold flex items-center justify-center">
                      {(user.displayName || user.email || 'U')[0].toUpperCase()}
                    </span>
                  )}
                  <span className="text-sm font-medium text-slate-800 max-w-[140px] truncate">
                    {user.displayName?.split(' ')[0] || 'Akun'}
                  </span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </motion.button>

                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.97 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-50"
                    >
                      <div className="px-3 py-2 border-b border-slate-100 mb-1">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {user.displayName || 'Pengguna UNDIKSHA'}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        {isAdmin && (
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B256B]">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#E86A17]" />
                            Admin Pengelola Kampus
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleNavClick('lapor-hilang')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B256B] rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <Search className="w-4 h-4 text-[#E86A17]" />
                        Lapor Barang Hilang
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavClick('lapor-temuan')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B256B] rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <PlusCircle className="w-4 h-4 text-[#0B256B]" />
                        Lapor Barang Temuan
                      </button>
                      <div className="my-1 border-t border-slate-100" />
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          onSignOut();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Keluar Akun
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16 }}
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B256B] hover:bg-[#07194A] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4" />
                Masuk UNDIKSHA
              </motion.button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 shadow-md"
          >
            <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
              {MOBILE_MENU_ITEMS.map((item) => {
                const isActive = activeMenu === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNavClick(item.key)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#0B256B]/8 text-[#0B256B] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 pt-3 border-t border-slate-200">
              {user ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {user.displayName || 'Pengguna UNDIKSHA'}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onSignOut();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 cursor-pointer shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Keluar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onSignIn();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B256B] text-white text-sm font-semibold hover:bg-[#07194A] transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  Masuk Akun UNDIKSHA
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
