'use client';

// ============================================================================
// Farmer Procurement Management System (SIH)
// Public Landing Page with Pincode Load Balancer, Live MSP & Workflow
// ============================================================================

import React, { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { MOCK_CROPS, MOCK_CENTRES } from '@/lib/mock-data';
import { getPincodeLoadBalanceRecommendation, evaluateCentreLoad } from '@/lib/load-balancer';
import {
  Wheat,
  Scale,
  ShieldCheck,
  Building2,
  ArrowRight,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Calculator,
  Search,
  Users,
  Warehouse,
  Sparkles,
  MapPin,
  Banknote,
  FileCheck,
} from 'lucide-react';

export default function LandingPage() {
  // Pincode Load Balancer State
  const [testPincode, setTestPincode] = useState('132001'); // Default to Karnal (overloaded demo)
  const [testQuantity, setTestQuantity] = useState(80);
  const [selectedCropId, setSelectedCropId] = useState(MOCK_CROPS[0].id);

  // Calculator State
  const [calcCropId, setCalcCropId] = useState(MOCK_CROPS[0].id);
  const [calcQuantity, setCalcQuantity] = useState(100);

  const selectedCrop = MOCK_CROPS.find((c) => c.id === calcCropId) || MOCK_CROPS[0];
  const calculatedPayout = calcQuantity * selectedCrop.msp_per_quintal;

  // Run Load Balancer
  const loadBalancingResult = getPincodeLoadBalanceRecommendation(
    MOCK_CENTRES,
    testPincode,
    testQuantity
  );

  const currentDiagnostics = loadBalancingResult.currentCentreDiagnostics;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-emerald-900 via-emerald-950 to-slate-950 text-white pt-16 pb-24 px-4 sm:px-6 lg:px-8">
          {/* Subtle Ambient Background Gradients */}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute top-20 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="max-w-7xl mx-auto relative z-10">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-800/60 border border-emerald-600/40 text-emerald-300 text-xs sm:text-sm font-semibold mb-6 shadow-inner backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Smart India Hackathon 2024 Project &bull; Verified MSP & DBT Portal</span>
            </div>

            {/* Main Headline */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15] text-white">
                  Farmer Procurement Management System <span className="text-amber-400">(SIH)</span>
                </h1>
                <p className="text-lg sm:text-xl text-emerald-100/90 leading-relaxed max-w-2xl font-normal">
                  End-to-end digital procurement for Indian farmers. Eliminate mandi traffic jams with{' '}
                  <strong className="text-white font-semibold">Pincode-Based Load Balancing</strong>, transparent quality grading, automated weighbridge integration, and direct bank transfer (DBT) tracking.
                </p>

                {/* Primary Action Buttons */}
                <div className="flex flex-wrap gap-4 pt-2">
                  <Link
                    href="/auth/register"
                    className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white text-base font-bold shadow-lg shadow-emerald-900/40 flex items-center gap-2 transition-all hover:scale-[1.02]"
                  >
                    <Wheat className="w-5 h-5 text-amber-300" />
                    Book Mandi Slot (Farmer)
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    href="/auth/login"
                    className="px-6 py-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-emerald-500/30 text-emerald-200 text-base font-semibold backdrop-blur-md transition-all flex items-center gap-2"
                  >
                    <Building2 className="w-5 h-5 text-emerald-400" />
                    Mandi Officer Portal
                  </Link>
                </div>

                {/* Micro Metrics Banner */}
                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-emerald-800/40">
                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-amber-300">100%</div>
                    <div className="text-xs text-emerald-200/80 font-medium">MSP Guaranteed</div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-emerald-300">0%</div>
                    <div className="text-xs text-emerald-200/80 font-medium">Middlemen Deductions</div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-emerald-300">&lt; 48 Hrs</div>
                    <div className="text-xs text-emerald-200/80 font-medium">DBT Settlement</div>
                  </div>
                </div>
              </div>

              {/* Quick Hero Card: Live National Procurement Snapshot */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-6 shadow-2xl text-white space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping"></span>
                      <span className="font-bold text-sm uppercase tracking-wider text-emerald-200">
                        Live National Inward Ticker
                      </span>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                      TODAY
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                      <div className="text-xs text-slate-300 font-medium">Total Procurement Today</div>
                      <div className="text-3xl font-black text-white mt-1">4,28,450 Quintals</div>
                      <div className="text-xs text-emerald-400 mt-1 flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" /> +14.2% across 842 Active Mandis
                      </div>
                    </div>

                    <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                      <div className="text-xs text-slate-300 font-medium">Total Simulated DBT Disbursed</div>
                      <div className="text-3xl font-black text-amber-300 mt-1">₹ 97.46 Crores</div>
                      <div className="text-xs text-emerald-300 mt-1">
                        Direct to Aadhaar-Linked Bank Accounts via PFMS
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-emerald-200/80 pt-2">
                      <span>Live Load Balancer: <strong>Active</strong></span>
                      <span>Average Mandi Wait: <strong>22 Mins</strong></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature 1: Interactive Pincode-Based Load Balancer */}
        <section id="load-balancer" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
              <Building2 className="w-3.5 h-3.5" />
              Smart Mandi Allocation Engine
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Pincode-Based Mandi Load Balancing
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300 text-base">
              Test our intelligent routing algorithm in real-time. Enter your agricultural pincode and crop quantity to see how the system balances queue wait times, warehouse storage capacity, and reroutes traffic when a mandi is overloaded.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Pincode Test Input Controls */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Search className="w-5 h-5 text-emerald-600" />
                Simulate Farmer Booking
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                    Enter Farmer Pincode (6-Digit)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      maxLength={6}
                      value={testPincode}
                      onChange={(e) => setTestPincode(e.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 132001"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-lg font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <MapPin className="w-5 h-5 text-slate-400 absolute left-3 top-3.5" />
                  </div>
                  {/* Quick sample pills */}
                  <div className="flex flex-wrap gap-2 mt-2 text-xs">
                    <span className="text-slate-500 font-medium">Try Samples:</span>
                    <button
                      type="button"
                      onClick={() => setTestPincode('132001')}
                      className={`px-2 py-0.5 rounded font-mono font-semibold transition-colors ${
                        testPincode === '132001'
                          ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 font-bold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                      }`}
                    >
                      132001 (Karnal - Overloaded)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTestPincode('141401')}
                      className={`px-2 py-0.5 rounded font-mono font-semibold transition-colors ${
                        testPincode === '141401'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-bold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                      }`}
                    >
                      141401 (Khanna)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTestPincode('324005')}
                      className={`px-2 py-0.5 rounded font-mono font-semibold transition-colors ${
                        testPincode === '324005'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-bold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                      }`}
                    >
                      324005 (Kota)
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Estimated Grain Quantity
                    </label>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                      {testQuantity} Quintals ({(testQuantity / 10).toFixed(1)} MT)
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="500"
                    step="10"
                    value={testQuantity}
                    onChange={(e) => setTestQuantity(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>
              </div>

              {/* Algorithm Explanation Box */}
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 space-y-2">
                <div className="font-bold flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Pincode Load Balancer Algorithm Rules:
                </div>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                  <li>Checks if farmer pincode is in centre&apos;s registered serviceable pincodes list.</li>
                  <li>Monitors real-time <strong>Farmers-per-Centre Ratio</strong> &amp; daily gate capacity.</li>
                  <li>Checks <strong>Warehouse Storage Space</strong> (converts quintals to MT).</li>
                  <li>If queue &gt; 90% or space &lt; required MT, triggers automatic diversion recommendations.</li>
                </ul>
              </div>
            </div>

            {/* Right Column: Live Load Diagnostics & Recommendations */}
            <div className="lg:col-span-7 space-y-6">
              {/* Target / Primary Centre Diagnostic Card */}
              <div
                className={`rounded-2xl p-6 border shadow-sm transition-all ${
                  currentDiagnostics.isOverloaded
                    ? 'bg-red-50/70 dark:bg-red-950/30 border-red-200 dark:border-red-900'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-500 font-bold">
                      Designated Primary Mandi
                    </div>
                    <h4 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {currentDiagnostics.centre.name}
                    </h4>
                    <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>Code: {currentDiagnostics.centre.code}</span>
                      <span>&bull;</span>
                      <span>PIN: {currentDiagnostics.centre.centre_pincode}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {currentDiagnostics.isOverloaded ? (
                      <span className="px-3 py-1.5 rounded-full bg-red-600 text-white text-xs font-bold flex items-center gap-1.5 animate-pulse">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        OVERLOADED
                      </span>
                    ) : (
                      <span className="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        OPTIMAL CAPACITY
                      </span>
                    )}
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
                  <div className="bg-white/80 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-500 font-medium">Queue Load</div>
                    <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                      {currentDiagnostics.queueLoadPercentage}%
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div
                        className={`h-full ${
                          currentDiagnostics.queueLoadPercentage > 85 ? 'bg-red-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(currentDiagnostics.queueLoadPercentage, 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="bg-white/80 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-500 font-medium">Farmers / Day</div>
                    <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                      {currentDiagnostics.centre.current_queue_load} / {currentDiagnostics.centre.max_daily_farmer_capacity}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">Ratio: {currentDiagnostics.farmersPerCentreRatio}</div>
                  </div>

                  <div className="bg-white/80 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-500 font-medium">Avail. Warehouse</div>
                    <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                      {currentDiagnostics.warehouseSpaceAvailableMt} MT
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">
                      of {currentDiagnostics.centre.total_warehouse_capacity_mt} MT
                    </div>
                  </div>

                  <div className="bg-white/80 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-500 font-medium">Direct Service</div>
                    <div className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                      {currentDiagnostics.isDirectServiceArea ? 'Yes' : 'Adjacent'}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">Pincode Match</div>
                  </div>
                </div>

                {/* Overload Notice & Diagnostics Reasons */}
                {currentDiagnostics.reasons.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
                    {currentDiagnostics.reasons.map((r, i) => (
                      <div key={i} className="text-xs text-red-700 dark:text-red-400 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recommended Alternative Centres (Load Balancing Active) */}
              {loadBalancingResult.recommendedCentres.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      Recommended Alternative Centres (Smart Load Balancing)
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {loadBalancingResult.recommendedCentres.map((alt, idx) => (
                      <div
                        key={idx}
                        className="bg-white dark:bg-slate-900 rounded-2xl p-5 border-2 border-emerald-500/60 dark:border-emerald-500/40 shadow-md space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
                              Top Recommendation #{idx + 1}
                            </span>
                            <h5 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                              {alt.centre.name}
                            </h5>
                            <div className="text-xs text-slate-500">
                              District: {alt.centre.district} &bull; Mandi Code: {alt.centre.code}
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/80 px-2.5 py-1 rounded-full">
                              Only {alt.queueLoadPercentage}% Queue Load
                            </span>
                            <div className="text-xs text-slate-500 mt-1">
                              Warehouse Space: <strong>{alt.availableWarehouseSpaceMt} MT</strong>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                          <strong>Smart Rationale:</strong> {alt.rationale}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                            <div>
                              Suggested Date: <strong>{alt.recommendedDate}</strong>
                            </div>
                            <div>
                              Optimal Slot: <strong>{alt.recommendedSlot}</strong>
                            </div>
                          </div>

                          <Link
                            href="/auth/register"
                            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
                          >
                            Book Slot at this Centre
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Feature 2: 5-Step Digital Procurement Workflow */}
        <section id="how-it-works" className="py-16 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
                <FileCheck className="w-3.5 h-3.5" />
                Transparency &amp; Governance
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                How Procurement Works (SIH Model)
              </h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300 text-base">
                A tamper-proof digital workflow from farm registration to direct bank payout, leaving zero room for middlemen deductions or delays.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
              {/* Step 1 */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-black text-lg flex items-center justify-center mb-4">
                    1
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">e-KYC &amp; Registration</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    Farmer registers with Aadhaar hash, agricultural pincode, land records, and verified bank account.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-emerald-600">
                  Instant Verification
                </div>
              </div>

              {/* Step 2 */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-black text-lg flex items-center justify-center mb-4">
                    2
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">Load-Balanced Slot Booking</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    System verifies warehouse space &amp; queue traffic, books optimal mandi slot, and generates a digital Gate Pass with QR Token.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-emerald-600">
                  Zero Mandi Lineup
                </div>
              </div>

              {/* Step 3 */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-black text-lg flex items-center justify-center mb-4">
                    3
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">Digital Moisture Testing</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    Mandi Inspector records moisture meter readings. Automated rules grade crop as Grade A or apply statutory deductions transparently.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-emerald-600">
                  Moisture FAQ Norms
                </div>
              </div>

              {/* Step 4 */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-black text-lg flex items-center justify-center mb-4">
                    4
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">Automated Weighbridge</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    Tractor gross and tare weights recorded digitally. Net weight calculated in quintals with automated MSP rate multiplier.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-emerald-600">
                  Digital Weight Slip
                </div>
              </div>

              {/* Step 5 */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black text-lg flex items-center justify-center mb-4">
                    5
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">Simulated DBT Transfer</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    Mandi Officer approves lot. Funds are simulated via Direct Bank Transfer (DBT/PFMS) directly into the farmer&apos;s account.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                  PFMS Transaction ID
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature 3: Live 2024-25 MSP Schedule & Payout Calculator */}
        <section id="msp-rates" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left: Official MSP Rate Directory */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2">
                  <Scale className="w-3.5 h-3.5" />
                  Government of India Gazetted Rates
                </div>
                <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Official 2024–25 MSP Rate Card
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Procurement prices per quintal fixed by the Ministry of Agriculture &amp; Farmers Welfare.
                </p>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 uppercase tracking-wider font-semibold text-xs border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-3.5">Crop Name</th>
                      <th className="p-3.5">Season</th>
                      <th className="p-3.5">Category</th>
                      <th className="p-3.5 text-right">MSP Rate (₹/Qtl)</th>
                      <th className="p-3.5 text-right">Max Moisture</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {MOCK_CROPS.map((crop) => (
                      <tr key={crop.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="p-3.5 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <Wheat className="w-4 h-4 text-emerald-600" />
                          {crop.name}
                        </td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                            {crop.season}
                          </span>
                        </td>
                        <td className="p-3.5 text-slate-600 dark:text-slate-400">{crop.category}</td>
                        <td className="p-3.5 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400 text-base">
                          ₹{crop.msp_per_quintal.toLocaleString('en-IN')}
                        </td>
                        <td className="p-3.5 text-right font-mono text-slate-600 dark:text-slate-300 font-semibold">
                          {crop.max_moisture_percentage}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right: Interactive MSP Payout Calculator */}
            <div className="lg:col-span-5 bg-gradient-to-br from-emerald-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-700/30 space-y-6">
              <div className="flex items-center gap-2 text-amber-300">
                <Calculator className="w-6 h-6" />
                <h3 className="text-xl font-black tracking-tight text-white">
                  MSP Earnings Estimator
                </h3>
              </div>
              <p className="text-xs text-emerald-200">
                Calculate your direct bank payout before arriving at the procurement centre.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-emerald-200 uppercase tracking-wider mb-2">
                    Select Your Harvest Crop
                  </label>
                  <select
                    value={calcCropId}
                    onChange={(e) => setCalcCropId(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-emerald-500/40 text-white font-semibold focus:ring-2 focus:ring-emerald-400 focus:outline-none"
                  >
                    {MOCK_CROPS.map((c) => (
                      <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                        {c.name} (MSP: ₹{c.msp_per_quintal}/Qtl)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-semibold text-emerald-200 uppercase tracking-wider">
                      Quantity (in Quintals)
                    </label>
                    <span className="text-sm font-bold text-amber-300 font-mono">
                      {calcQuantity} Quintals
                    </span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="2000"
                    value={calcQuantity}
                    onChange={(e) => setCalcQuantity(Math.max(1, Number(e.target.value)))}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-emerald-500/40 text-white font-mono text-lg font-bold focus:ring-2 focus:ring-emerald-400 focus:outline-none"
                  />
                </div>

                {/* Calculation Output Card */}
                <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-3">
                  <div className="flex justify-between items-center text-xs text-emerald-200">
                    <span>Base Government MSP</span>
                    <span className="font-mono font-bold">₹{selectedCrop.msp_per_quintal} / Quintal</span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-emerald-200">
                    <span>Max Moisture Tolerance</span>
                    <span className="font-mono font-bold">{selectedCrop.max_moisture_percentage}%</span>
                  </div>
                  <div className="pt-3 border-t border-white/15 flex justify-between items-end">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
                        Estimated Direct DBT Payout
                      </div>
                      <div className="text-3xl font-black text-white font-mono mt-0.5">
                        ₹{calculatedPayout.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  href="/auth/register"
                  className="block w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 text-center font-bold text-sm transition-all shadow-md"
                >
                  Proceed to e-KYC Slot Booking
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="bg-emerald-800 text-white py-14 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto text-center space-y-6">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Ready to experience modern, fair grain procurement?
            </h2>
            <p className="text-emerald-100 max-w-2xl mx-auto text-sm sm:text-base">
              Join thousands of farmers across Punjab, Haryana, Rajasthan, and MP who book slots online, skip mandi traffic jams, and receive instant direct bank transfers.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Link
                href="/auth/register"
                className="px-8 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-emerald-900 font-bold text-base shadow-lg transition-transform hover:scale-105"
              >
                Register as Farmer
              </Link>
              <Link
                href="/auth/login"
                className="px-8 py-3.5 rounded-xl bg-emerald-950/70 hover:bg-emerald-950 text-white border border-emerald-600 font-semibold text-base transition-colors"
              >
                Procurement Officer Login
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
