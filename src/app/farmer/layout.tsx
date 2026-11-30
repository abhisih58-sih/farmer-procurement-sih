'use client';

// ============================================================================
// Farmer Procurement Management System (SIH)
// Farmer Dashboard Layout
// ============================================================================

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  Wheat,
  LayoutDashboard,
  CalendarCheck,
  Scale,
  Receipt,
  HelpCircle,
  LogOut,
  User,
  MapPin,
  Sparkles,
} from 'lucide-react';

export default function FarmerLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { profile, logout, isDemoMode } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 flex items-center justify-center text-white shadow-md">
              <Wheat className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <span className="block font-black text-slate-900 dark:text-white text-base leading-tight">
                Farmer Procurement Management System (SIH)
              </span>
              <span className="block text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Kisan e-Procurement &amp; Mandi Slot Portal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-300">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                PIN: <strong>{profile?.pincode || '132001'}</strong> ({profile?.district || 'Karnal'})
              </span>
              {isDemoMode && (
                <span className="text-[10px] bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 px-1.5 py-0.2 rounded font-bold uppercase">
                  Demo
                </span>
              )}
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </div>
    </div>
  );
}
