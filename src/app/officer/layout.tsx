'use client';

// ============================================================================
// Farmer Procurement Management System (SIH)
// Mandi Procurement Officer Layout
// ============================================================================

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  Building2,
  ShieldCheck,
  LogOut,
  MapPin,
  Sparkles,
} from 'lucide-react';

export default function OfficerLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { profile, logout, isDemoMode } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100">
      {/* Officer Portal Top Header */}
      <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow-md">
              <Building2 className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <span className="block font-black text-white text-base leading-tight">
                Farmer Procurement Management System (SIH)
              </span>
              <span className="block text-xs font-semibold text-emerald-400">
                Mandi Officer &amp; Quality Inspector Terminal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>
                Officer: <strong>{profile?.full_name || 'Inspector Rajesh Sharma'}</strong>
              </span>
              {isDemoMode && (
                <span className="text-[10px] bg-amber-400 text-slate-950 px-1.5 py-0.2 rounded font-bold uppercase">
                  Demo
                </span>
              )}
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-red-400 hover:bg-slate-800 transition-colors"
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
