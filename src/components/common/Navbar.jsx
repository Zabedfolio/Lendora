'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, LogOut, Menu, Shield, User, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { notificationService } from '../../services/notificationService';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }
    notificationService.getUnreadCount().then(setUnreadCount).catch(() => {});
  }, [isAuthenticated, pathname]);

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <header
      className={`sticky top-0 z-50 bg-white/95 backdrop-blur-md transition-all duration-200 border-b ${
        isScrolled ? 'border-slate-200 shadow-xs' : 'border-slate-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8 lg:gap-10">
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group focus:outline-none">
              <img
                src="/Lendora-icon.png"
                alt="Lendora"
                className="h-8 w-8 sm:h-9 sm:w-9 object-contain rounded-xl shadow-[0_2px_10px_rgba(125,207,0,0.3)] transition-transform group-hover:scale-105 shrink-0"
              />
              <span className="font-bold text-xl tracking-tight text-slate-900">Lendora</span>
            </Link>

            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
              <Link href="/browse" className="hover:text-slate-900 transition-colors whitespace-nowrap">
                Explore Gear
              </Link>
              {isAuthenticated && (
                <>
                  <Link href="/my-bookings" className="hover:text-slate-900 transition-colors whitespace-nowrap">
                    My Bookings
                  </Link>
                  <Link href="/my-listings" className="hover:text-slate-900 transition-colors whitespace-nowrap">
                    My Listings
                  </Link>
                  <Link href="/saved" className="hover:text-slate-900 transition-colors whitespace-nowrap">
                    Saved
                  </Link>
                  {(user?.role === 'lister' || user?.role === 'admin') && (
                    <Link href="/lister/dashboard" className="hover:text-slate-900 transition-colors whitespace-nowrap">
                      Lister Stats
                    </Link>
                  )}
                  {user?.role === 'admin' && (
                    <Link
                      href="/admin"
                      className="inline-flex items-center gap-1 text-slate-900 font-bold hover:text-[#457300] whitespace-nowrap"
                    >
                      <Shield className="w-3.5 h-3.5" /> Admin
                    </Link>
                  )}
                </>
              )}
              {!isAuthenticated && (
                <Link href="/about" className="hover:text-slate-900 transition-colors whitespace-nowrap">
                  About
                </Link>
              )}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Link
              href="/listings/new"
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-[#457300] bg-[#F2FCE2] hover:bg-[#E5F9C9] border border-[#7DCF00]/40 rounded-xl transition-all whitespace-nowrap shrink-0"
            >
              <span>List Your Gear</span>
              <span className="bg-[#7DCF00] text-slate-950 text-[10px] font-black px-1.5 py-0.5 rounded-md">
                Earn
              </span>
            </Link>

            <div className="h-4 w-px bg-slate-200 mx-0.5 shrink-0" />

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/notifications"
                  aria-label="Notifications"
                  className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#7DCF00] text-slate-950 text-[10px] font-black flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                <Link
                  href="/profile"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="max-w-[100px] truncate">{user?.name}</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-slate-700 hover:text-slate-950 transition-colors whitespace-nowrap px-2"
                >
                  Sign In
                </Link>
                <Link
                  href="/browse"
                  className="btn-primary-glow px-4 sm:px-5 py-2 rounded-xl text-sm font-bold text-slate-950 tracking-tight whitespace-nowrap inline-flex items-center justify-center"
                >
                  Rent Now
                </Link>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            {isAuthenticated && (
              <Link href="/notifications" className="relative p-2 text-slate-600">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#7DCF00]" />
                )}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-2">
          <Link href="/browse" className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Explore Gear
          </Link>
          <Link href="/listings/new" className="block px-3 py-2 rounded-xl text-sm font-bold text-[#457300] bg-[#F2FCE2]">
            List Your Gear
          </Link>
          {isAuthenticated ? (
            <>
              <Link href="/my-bookings" className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-700">
                My Bookings
              </Link>
              <Link href="/my-listings" className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-700">
                My Listings
              </Link>
              <Link href="/saved" className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-700">
                Saved
              </Link>
              {(user?.role === 'lister' || user?.role === 'admin') && (
                <Link href="/lister/dashboard" className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-700">
                  Lister Dashboard
                </Link>
              )}
              {user?.role === 'admin' && (
                <Link href="/admin" className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-900">
                  Admin Dashboard
                </Link>
              )}
              <Link href="/profile" className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-700">
                Profile ({user?.name})
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-rose-600"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-700">
                Sign In
              </Link>
              <Link href="/register" className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-950 bg-[#7DCF00] text-center">
                Create Account
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
