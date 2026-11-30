'use client';

// ============================================================================
// Farmer Procurement Management System (SIH)
// Primary Top Navigation Bar
// ============================================================================

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import {
  Wheat,
  ShieldCheck,
  UserCheck,
  LogOut,
  Menu,
  X,
  Building2,
  Scale,
  Sparkles,
  ChevronDown,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { profile, role, logout, isDemoMode } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoDropdownOpen, setDemoDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-emerald-900/10 bg-white/95 backdrop-blur-md dark:border-emerald-800/30 dark:bg-slate-950/95">
      {/* Official Government / SIH Portal Top Strip */}
      <div className="bg-emerald-900 text-emerald-100 text-xs py-1.5 px-4 sm:px-8 flex flex-wrap justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-semibold tracking-wide">
            GOVERNMENT OF INDIA &bull; SMART INDIA HACKATHON INITIATIVE
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-emerald-200">
          <span>Kisan Toll-Free: <strong>1800-180-1551</strong></span>
          <span>&bull;</span>
          <span>Kharif & Rabi MSP 2024-25 Live</span>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Product Title */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 flex items-center justify-center text-white shadow-md shadow-emerald-700/20 group-hover:scale-105 transition-transform">
              <Wheat className="w-7 h-7 text-amber-300" />
            </div>
            <div>
              <span className="block text-lg font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                Farmer Procurement Management System (SIH)
              </span>
              <span className="block text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Pincode Load-Balanced Digital MSP Mandi & DBT Portal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <Link
              href="/#load-balancer"
              className="hover:text-emerald-600 transition-colors flex items-center gap-1.5"
            >
              <Building2 className="w-4 h-4 text-emerald-600" />
              Pincode Load Balancer
            </Link>
            <Link
              href="/#msp-rates"
              className="hover:text-emerald-600 transition-colors flex items-center gap-1.5"
            >
              <Scale className="w-4 h-4 text-emerald-600" />
              Live MSP Rates
            </Link>
            <Link
              href="/#how-it-works"
              className="hover:text-emerald-600 transition-colors"
            >
              How It Works
            </Link>
          </nav>

          {/* Right Action & Profile Area */}
          <div className="hidden md:flex items-center gap-3">
            {profile ? (
              <div className="flex items-center gap-3">
                {/* Role Badge */}
                <Link
                  href={role === 'officer' ? '/officer/dashboard' : '/farmer/dashboard'}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm font-medium hover:bg-emerald-100 transition-colors"
                >
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  <span>
                    {profile.full_name} ({role === 'officer' ? 'Mandi Officer' : 'Farmer'})
                  </span>
                  {isDemoMode && (
                    <span className="text-[10px] uppercase tracking-wider bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 px-1.5 py-0.5 rounded font-bold">
                      Demo
                    </span>
                  )}
                </Link>

                <Link
                  href={role === 'officer' ? '/officer/dashboard' : '/farmer/dashboard'}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-all"
                >
                  Dashboard
                </Link>

                <button
                  onClick={() => logout()}
                  title="Logout"
                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/auth/login"
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-all flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Farmer e-KYC Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-emerald-900/10 bg-white dark:bg-slate-950 px-4 pt-2 pb-6 space-y-3">
          <Link
            href="/#load-balancer"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-medium text-slate-700 dark:text-slate-200"
          >
            Pincode Load Balancer
          </Link>
          <Link
            href="/#msp-rates"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-medium text-slate-700 dark:text-slate-200"
          >
            Live MSP Rates
          </Link>
          <Link
            href="/#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-medium text-slate-700 dark:text-slate-200"
          >
            How It Works
          </Link>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            {profile ? (
              <div className="space-y-2">
                <div className="text-sm text-slate-600 dark:text-slate-300">
                  Signed in as: <strong>{profile.full_name}</strong>
                </div>
                <Link
                  href={role === 'officer' ? '/officer/dashboard' : '/farmer/dashboard'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full text-center py-2.5 bg-emerald-600 text-white rounded-lg font-semibold"
                >
                  Go to Dashboard
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-center py-2 text-red-600 font-medium"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 border border-slate-300 rounded-lg text-sm font-semibold"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
