'use client';

// ============================================================================
// Farmer Procurement Management System (SIH)
// Registration & e-KYC Page (Real Supabase Auth + Pincode Capture)
// ============================================================================

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { useAuth } from '@/lib/auth-context';
import { MOCK_CENTRES } from '@/lib/mock-data';
import {
  Wheat,
  Building2,
  ShieldCheck,
  Lock,
  Mail,
  User,
  Phone,
  MapPin,
  FileSpreadsheet,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { signUpFarmer, signUpOfficer, activateDemoRole } = useAuth();

  const [role, setRole] = useState<'farmer' | 'officer'>('farmer');

  // Shared Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [pincode, setPincode] = useState('132001');
  const [district, setDistrict] = useState('Karnal');
  const [state, setState] = useState('Haryana');

  // Farmer Specific
  const [aadhaarHash, setAadhaarHash] = useState('');
  const [landArea, setLandArea] = useState('10.5');

  // Officer Specific
  const [assignedCentreId, setAssignedCentreId] = useState(MOCK_CENTRES[0].id);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (pincode.length !== 6) {
      setErrorMessage('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    setIsSubmitting(true);

    if (role === 'farmer') {
      const res = await signUpFarmer({
        email,
        password,
        fullName,
        phone,
        pincode,
        district,
        state,
        aadhaarHash,
        landAreaAcres: Number(landArea) || 0,
      });
      setIsSubmitting(false);

      if (res.success) {
        setSuccessMessage('Registration completed! Redirecting to your Farmer Dashboard...');
        setTimeout(() => router.push('/farmer/dashboard'), 1200);
      } else {
        setErrorMessage(res.error || 'Registration could not be completed.');
      }
    } else {
      const res = await signUpOfficer({
        email,
        password,
        fullName,
        phone,
        pincode,
        district,
        state,
        assignedCentreId,
      });
      setIsSubmitting(false);

      if (res.success) {
        setSuccessMessage('Officer credentials registered! Redirecting to Mandi Terminal...');
        setTimeout(() => router.push('/officer/dashboard'), 1200);
      } else {
        setErrorMessage(res.error || 'Officer registration could not be completed.');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl w-full space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 items-center justify-center text-white shadow-lg shadow-emerald-700/20">
              <ShieldCheck className="w-8 h-8 text-amber-300" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              e-KYC &amp; Portal Registration
            </h1>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Farmer Procurement Management System (SIH)
            </p>
          </div>

          {/* Role Switcher */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setRole('farmer');
                setErrorMessage(null);
              }}
              className={`py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all ${
                role === 'farmer'
                  ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Wheat className="w-4 h-4 text-emerald-600" />
              Register as Farmer
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('officer');
                setErrorMessage(null);
              }}
              className={`py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all ${
                role === 'officer'
                  ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4 text-emerald-600" />
              Register as Mandi Officer
            </button>
          </div>

          {/* Registration Form Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5">
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ramesh Patel"
                      className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Mobile Phone
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Account Email
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="user@example.com"
                      className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>
              </div>

              {/* Pincode & Geography (Mandatory for Load Balancing) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-emerald-50/60 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 mb-1">
                    Pincode (6-Digit) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="132001"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono font-bold text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400">Used for load balancing</span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 mb-1">
                    District
                  </label>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Karnal"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Haryana"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Role Specific Additional Fields */}
              {role === 'farmer' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                      Aadhaar Number (Last 4 Digits or Hash)
                    </label>
                    <input
                      type="text"
                      value={aadhaarHash}
                      onChange={(e) => setAadhaarHash(e.target.value)}
                      placeholder="XXXX-XXXX-8912"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                      Land Holding (Acres)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={landArea}
                      onChange={(e) => setLandArea(e.target.value)}
                      placeholder="12.5"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Assigned Procurement Centre
                  </label>
                  <select
                    value={assignedCentreId}
                    onChange={(e) => setAssignedCentreId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    {MOCK_CENTRES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.code} - PIN: {c.centre_pincode})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm shadow-md shadow-emerald-700/20 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting
                  ? 'Registering with Supabase...'
                  : `Complete ${role === 'farmer' ? 'Farmer' : 'Officer'} Registration`}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="text-center text-xs text-slate-600 dark:text-slate-400">
            Already have an account?{' '}
            <Link href="/auth/login" className="font-bold text-emerald-600 hover:underline">
              Sign In here
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
