'use client';

// ============================================================================
// Farmer Procurement Management System (SIH)
// Sign In Page (Real Supabase Auth + Optional Demo Helper)
// ============================================================================

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { useAuth } from '@/lib/auth-context';
import {
  Wheat,
  Building2,
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { loginWithPassword, activateDemoRole, isConfigured, role: currentRole } = useAuth();

  const [activeTab, setActiveTab] = useState<'farmer' | 'officer'>('farmer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Real Supabase Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    const res = await loginWithPassword(email, password);
    setIsSubmitting(false);

    if (res.success) {
      if (activeTab === 'officer') {
        router.push('/officer/dashboard');
      } else {
        router.push('/farmer/dashboard');
      }
    } else {
      setErrorMessage(res.error || 'Invalid credentials.');
    }
  };

  // Optional Demo Helper for Evaluator
  const handlePreFillDemo = (type: 'farmer' | 'officer') => {
    if (type === 'farmer') {
      setEmail('farmer.ramesh@sih.gov.in');
      setPassword('Kisan@2024');
      setActiveTab('farmer');
    } else {
      setEmail('inspector.rajesh@fci.gov.in');
      setPassword('Officer@2024');
      setActiveTab('officer');
    }
  };

  // One-Click Fast Evaluation Trigger
  const handleFastDemoEvaluation = (type: 'farmer' | 'officer') => {
    activateDemoRole(type);
    if (type === 'officer') {
      router.push('/officer/dashboard');
    } else {
      router.push('/farmer/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 items-center justify-center text-white shadow-lg shadow-emerald-700/20">
              <Wheat className="w-8 h-8 text-amber-300" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Sign In to Your Account
            </h1>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Farmer Procurement Management System (SIH)
            </p>
          </div>

          {/* Role Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setActiveTab('farmer');
                setErrorMessage(null);
              }}
              className={`py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all ${
                activeTab === 'farmer'
                  ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Wheat className="w-4 h-4 text-emerald-600" />
              Farmer Portal
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('officer');
                setErrorMessage(null);
              }}
              className={`py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all ${
                activeTab === 'officer'
                  ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4 text-emerald-600" />
              Mandi Officer
            </button>
          </div>

          {/* Card Container */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5">
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Real Supabase Auth Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  {activeTab === 'farmer' ? 'Farmer Email / Aadhaar Login' : 'Government / FCI Email'}
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={activeTab === 'farmer' ? 'farmer@example.com' : 'officer@fci.gov.in'}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm shadow-md shadow-emerald-700/20 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? 'Authenticating with Supabase...' : `Sign In as ${activeTab === 'farmer' ? 'Farmer' : 'Officer'}`}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Optional Demo Evaluation Helper Box */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Prototype Evaluation Helper
                </span>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">Optional</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleFastDemoEvaluation('farmer')}
                  className="p-2.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-900 dark:text-emerald-200 font-bold text-left transition-colors flex items-center justify-between"
                >
                  <span>1-Click Farmer Demo</span>
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
                </button>

                <button
                  type="button"
                  onClick={() => handleFastDemoEvaluation('officer')}
                  className="p-2.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-900 dark:text-amber-200 font-bold text-left transition-colors flex items-center justify-between"
                >
                  <span>1-Click Officer Demo</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
                </button>
              </div>

              <div className="text-[11px] text-slate-500 text-center">
                Or pre-fill form fields:{' '}
                <button
                  type="button"
                  onClick={() => handlePreFillDemo('farmer')}
                  className="text-emerald-600 hover:underline font-medium"
                >
                  Farmer Credentials
                </button>{' '}
                |{' '}
                <button
                  type="button"
                  onClick={() => handlePreFillDemo('officer')}
                  className="text-emerald-600 hover:underline font-medium"
                >
                  Officer Credentials
                </button>
              </div>
            </div>
          </div>

          {/* Registration Redirect */}
          <div className="text-center text-xs text-slate-600 dark:text-slate-400">
            Don&apos;t have an account yet?{' '}
            <Link href="/auth/register" className="font-bold text-emerald-600 hover:underline">
              Register with e-KYC &amp; Pincode
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
