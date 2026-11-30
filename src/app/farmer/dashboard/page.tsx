'use client';

// ============================================================================
// Farmer Procurement Management System (SIH)
// Farmer Dashboard - Slot Booking, Pincode Load Balancer & DBT Passbook
// ============================================================================

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { MOCK_CROPS, MOCK_CENTRES, MOCK_BOOKINGS } from '@/lib/mock-data';
import { SlotBooking, ProcurementCentre } from '@/lib/supabase/types';
import {
  getPincodeLoadBalanceRecommendation,
  evaluateCentreLoad,
} from '@/lib/load-balancer';
import {
  Wheat,
  Calendar,
  Clock,
  MapPin,
  Scale,
  ShieldCheck,
  Building2,
  AlertTriangle,
  CheckCircle2,
  PlusCircle,
  QrCode,
  FileText,
  Banknote,
  Sparkles,
  ArrowRight,
  TrendingUp,
  HelpCircle,
  Send,
  X,
} from 'lucide-react';

export default function FarmerDashboardPage() {
  const { profile } = useAuth();

  // Local state for bookings (initialized with mock bookings)
  const [bookings, setBookings] = useState<SlotBooking[]>(MOCK_BOOKINGS);

  // Active View Tab: 'overview' | 'book-slot' | 'tokens' | 'passbook' | 'grievance'
  const [activeTab, setActiveTab] = useState<'overview' | 'book-slot' | 'tokens' | 'passbook' | 'grievance'>('overview');

  // Slot Booking Form State
  const farmerPincode = profile?.pincode || '132001';
  const [selectedCropId, setSelectedCropId] = useState(MOCK_CROPS[0].id);
  const [quantityQuintals, setQuantityQuintals] = useState<number>(85);
  const [selectedCentreId, setSelectedCentreId] = useState<string>(MOCK_CENTRES[0].id);
  const [preferredDate, setPreferredDate] = useState<string>('2026-09-06');
  const [preferredSlot, setPreferredSlot] = useState<string>('09:00 AM - 11:00 AM');

  // Modal State for Viewing Gate Pass Slip
  const [viewingBooking, setViewingBooking] = useState<SlotBooking | null>(null);

  // Success Notification
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Grievance State
  const [grievanceTitle, setGrievanceTitle] = useState('');
  const [grievanceCategory, setGrievanceCategory] = useState('Payment Delay');
  const [grievanceDesc, setGrievanceDesc] = useState('');
  const [grievanceSubmitted, setGrievanceSubmitted] = useState(false);

  // Load Balancer Diagnostics for Selected Centre
  const selectedCentre =
    MOCK_CENTRES.find((c) => c.id === selectedCentreId) || MOCK_CENTRES[0];

  const loadRecommendation = getPincodeLoadBalanceRecommendation(
    MOCK_CENTRES,
    farmerPincode,
    quantityQuintals,
    selectedCentreId
  );

  const currentDiagnostics = loadRecommendation.currentCentreDiagnostics;

  // 1-Click Load Balancing Switcher
  const handleApplyAlternativeRecommendation = (
    altCentre: ProcurementCentre,
    altDate: string,
    altSlot: string
  ) => {
    setSelectedCentreId(altCentre.id);
    setPreferredDate(altDate);
    setPreferredSlot(altSlot);
    setSuccessBanner(
      `Load Balancing applied! Re-routed to ${altCentre.name} (only ${
        evaluateCentreLoad(altCentre, farmerPincode, quantityQuintals).queueLoadPercentage
      }% queue load).`
    );
    setTimeout(() => setSuccessBanner(null), 5000);
  };

  // Submit Booking
  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();

    const crop = MOCK_CROPS.find((c) => c.id === selectedCropId) || MOCK_CROPS[0];
    const centre = MOCK_CENTRES.find((c) => c.id === selectedCentreId) || MOCK_CENTRES[0];

    const newTokenNumber = `SIH-2024-${centre.code.split('-')[1] || 'MND'}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const isRerouted = selectedCentreId !== MOCK_CENTRES[0].id && currentDiagnostics.isOverloaded;

    const newBooking: SlotBooking = {
      id: `booking-${Date.now()}`,
      token_number: newTokenNumber,
      farmer_id: profile?.id || 'farmer-demo-1',
      farmer_name: profile?.full_name || 'Ramesh Patel',
      centre_id: centre.id,
      centre_name: centre.name,
      crop_id: crop.id,
      crop_name: crop.name,
      farmer_pincode: farmerPincode,
      estimated_quantity_quintals: quantityQuintals,
      preferred_date: preferredDate,
      slot_time: preferredSlot,
      load_status: isRerouted ? 'rerouted_overload' : 'optimal',
      rebalancing_notes: isRerouted
        ? 'Load balanced to low-traffic centre for zero mandi wait time'
        : 'Direct scheduled slot',
      status: 'booked',
      msp_rate_per_quintal: crop.msp_per_quintal,
      total_payout_inr: quantityQuintals * crop.msp_per_quintal,
      payment_status: 'pending',
      created_at: new Date().toISOString(),
    };

    setBookings([newBooking, ...bookings]);
    setViewingBooking(newBooking);
    setActiveTab('tokens');
    setSuccessBanner(
      `Slot booked successfully! Gate Pass Token: ${newTokenNumber}. View your digital slip below.`
    );
  };

  // Grievance Submit
  const handleGrievanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGrievanceSubmitted(true);
    setTimeout(() => {
      setGrievanceTitle('');
      setGrievanceDesc('');
      setGrievanceSubmitted(false);
    }, 4000);
  };

  // Calculations for KPI Cards
  const totalQuintalsSold = bookings
    .filter((b) => b.status === 'completed' || b.status === 'dbt_approved')
    .reduce((acc, b) => acc + (b.net_weight_quintals || b.estimated_quantity_quintals), 0);

  const totalEarnings = bookings
    .filter((b) => b.payment_status === 'disbursed')
    .reduce((acc, b) => acc + (b.total_payout_inr || 0), 0);

  const activeToken = bookings.find(
    (b) => b.status !== 'completed' && b.status !== 'rejected'
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Product Title & Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-900 to-slate-900 rounded-2xl p-6 text-white shadow-md flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Farmer Procurement Management System (SIH)
          </div>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">
            Welcome, {profile?.full_name || 'Ramesh Patel'}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-emerald-200 mt-1.5 font-medium">
            <span>Kisan ID: <strong>KISAN-HR-2024-8912</strong></span>
            <span>&bull;</span>
            <span>Aadhaar: <strong>XXXX-XXXX-8912</strong></span>
            <span>&bull;</span>
            <span>Pincode: <strong>{farmerPincode}</strong> ({profile?.district || 'Karnal'})</span>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('book-slot')}
          className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-md transition-all flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          Book New Mandi Slot
        </button>
      </div>

      {/* Global Success Notification */}
      {successBanner && (
        <div className="p-4 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-sm font-semibold flex items-center justify-between shadow-sm animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successBanner}</span>
          </div>
          <button onClick={() => setSuccessBanner(null)} className="text-emerald-700 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex overflow-x-auto space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2 text-xs sm:text-sm font-bold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl transition-colors whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          Dashboard Overview
        </button>
        <button
          onClick={() => setActiveTab('book-slot')}
          className={`px-4 py-2 rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'book-slot'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Book Mandi Slot (Load Balanced)
        </button>
        <button
          onClick={() => setActiveTab('tokens')}
          className={`px-4 py-2 rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'tokens'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          <QrCode className="w-4 h-4" />
          My Tokens &amp; Gate Passes ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab('passbook')}
          className={`px-4 py-2 rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'passbook'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          <Banknote className="w-4 h-4" />
          Simulated DBT Passbook
        </button>
        <button
          onClick={() => setActiveTab('grievance')}
          className={`px-4 py-2 rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'grievance'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          Grievance Desk
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Total Procured &amp; Sold
              </div>
              <div className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1">
                {totalQuintalsSold} Quintals
              </div>
              <div className="text-xs text-emerald-600 mt-1 font-semibold">
                {(totalQuintalsSold / 10).toFixed(1)} Metric Tonnes
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Simulated DBT Received
              </div>
              <div className="text-2xl font-black font-mono text-amber-500 mt-1">
                ₹{totalEarnings.toLocaleString('en-IN')}
              </div>
              <div className="text-xs text-slate-500 mt-1">100% PFMS Disbursed</div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Active Mandi Slot
              </div>
              <div className="text-base font-bold font-mono text-slate-900 dark:text-white mt-1 truncate">
                {activeToken ? activeToken.token_number : 'None active'}
              </div>
              <div className="text-xs text-emerald-600 mt-1 font-semibold">
                {activeToken ? `${activeToken.preferred_date} (${activeToken.status})` : 'All slots cleared'}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Local Mandi Load Status
              </div>
              <div className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                Load Balanced
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Serviceable Mandis: <strong>3 Active</strong>
              </div>
            </div>
          </div>

          {/* Active Booking Banner if exists */}
          {activeToken && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border-2 border-emerald-500 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded">
                    Current Scheduled Lot
                  </span>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                    Token: {activeToken.token_number}
                  </h3>
                  <div className="text-xs text-slate-500">
                    Mandi: <strong>{activeToken.centre_name}</strong> &bull; Crop: {activeToken.crop_name}
                  </div>
                </div>

                <button
                  onClick={() => setViewingBooking(activeToken)}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow transition-colors flex items-center gap-1.5"
                >
                  <QrCode className="w-4 h-4" />
                  View Gate Pass Slip
                </button>
              </div>

              {/* Status Stepper */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="grid grid-cols-5 gap-2 text-center text-[11px] font-bold">
                  <div
                    className={`p-2 rounded-lg ${
                      ['booked', 'gate_in', 'quality_inspected', 'weighed', 'dbt_approved'].includes(
                        activeToken.status
                      )
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    1. Booked
                  </div>
                  <div
                    className={`p-2 rounded-lg ${
                      ['gate_in', 'quality_inspected', 'weighed', 'dbt_approved'].includes(
                        activeToken.status
                      )
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    2. Gate In
                  </div>
                  <div
                    className={`p-2 rounded-lg ${
                      ['quality_inspected', 'weighed', 'dbt_approved'].includes(activeToken.status)
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    3. Quality Tested
                  </div>
                  <div
                    className={`p-2 rounded-lg ${
                      ['weighed', 'dbt_approved'].includes(activeToken.status)
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    4. Weighed
                  </div>
                  <div
                    className={`p-2 rounded-lg ${
                      activeToken.status === 'dbt_approved'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    5. DBT Disbursed
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-600" />
                Nearest Serviceable Mandis
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Centres assigned to your pincode (<strong>{farmerPincode}</strong>) with real-time queue congestion monitoring:
              </p>
              <div className="space-y-2 pt-2">
                {MOCK_CENTRES.slice(0, 3).map((centre) => {
                  const diag = evaluateCentreLoad(centre, farmerPincode, 50);
                  return (
                    <div
                      key={centre.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex justify-between items-center text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{centre.name}</div>
                        <div className="text-[11px] text-slate-500">
                          Avail Space: <strong>{centre.available_warehouse_space_mt} MT</strong>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-1 rounded font-bold font-mono ${
                          diag.isOverloaded
                            ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        }`}
                      >
                        {diag.queueLoadPercentage}% Queue
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-emerald-600" />
                Current Season MSP Standards
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-800">
                  <span>Wheat (Sharbati/Common)</span>
                  <span className="font-bold text-emerald-600 font-mono">₹2,275/Qtl (Moisture &le; 12%)</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-800">
                  <span>Paddy (Grade A)</span>
                  <span className="font-bold text-emerald-600 font-mono">₹2,320/Qtl (Moisture &le; 17%)</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-800">
                  <span>Mustard (Sarson)</span>
                  <span className="font-bold text-emerald-600 font-mono">₹5,650/Qtl (Moisture &le; 8%)</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-800">
                  <span>Gram (Chana)</span>
                  <span className="font-bold text-emerald-600 font-mono">₹5,440/Qtl (Moisture &le; 10%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BOOK MANDI SLOT (WITH PINCODE LOAD BALANCING) */}
      {activeTab === 'book-slot' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Booking Form */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div>
              <div className="text-xs uppercase tracking-wider text-emerald-600 font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Farmer Procurement Management System (SIH)
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                Book Procurement Slot
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Your registered farmer pincode is <strong>{farmerPincode}</strong>.
              </p>
            </div>

            <form onSubmit={handleCreateBooking} className="space-y-5">
              {/* Crop Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Harvest Crop to Deliver
                </label>
                <select
                  value={selectedCropId}
                  onChange={(e) => setSelectedCropId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {MOCK_CROPS.map((crop) => (
                    <option key={crop.id} value={crop.id}>
                      {crop.name} &bull; MSP: ₹{crop.msp_per_quintal}/Qtl (Max Moisture: {crop.max_moisture_percentage}%)
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Estimated Quantity (Quintals)
                  </label>
                  <span className="text-sm font-bold text-emerald-600 font-mono">
                    {quantityQuintals} Quintals ({(quantityQuintals / 10).toFixed(1)} MT)
                  </span>
                </div>
                <input
                  type="number"
                  min="5"
                  max="1000"
                  step="5"
                  value={quantityQuintals}
                  onChange={(e) => setQuantityQuintals(Math.max(1, Number(e.target.value)))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Mandi Centre Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Select Procurement Centre / Mandi
                </label>
                <select
                  value={selectedCentreId}
                  onChange={(e) => setSelectedCentreId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {MOCK_CENTRES.map((c) => {
                    const diag = evaluateCentreLoad(c, farmerPincode, quantityQuintals);
                    return (
                      <option key={c.id} value={c.id}>
                        {c.name} ({diag.queueLoadPercentage}% queue &bull; {c.available_warehouse_space_mt} MT space) {diag.isOverloaded ? '⚠️ OVERLOADED' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Overload Alert & 1-Click Alternative Recommendation */}
              {currentDiagnostics.isOverloaded && loadRecommendation.recommendedCentres.length > 0 && (
                <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border-2 border-red-400 dark:border-red-800 space-y-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-red-900 dark:text-red-200">
                        {selectedCentre.name} is Currently Overloaded!
                      </h4>
                      <p className="text-xs text-red-700 dark:text-red-300 mt-0.5">
                        Queue load is at <strong>{currentDiagnostics.queueLoadPercentage}%</strong> and warehouse space is critically low ({currentDiagnostics.warehouseSpaceAvailableMt} MT remaining). Expected wait time: 4 to 6 hours.
                      </p>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-lg border border-red-200 dark:border-red-900 space-y-2">
                    <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      Recommended Load-Balanced Alternative:
                    </div>
                    <div className="text-xs text-slate-700 dark:text-slate-300">
                      <strong>{loadRecommendation.recommendedCentres[0].centre.name}</strong> has only{' '}
                      <strong>{loadRecommendation.recommendedCentres[0].queueLoadPercentage}% queue load</strong> and{' '}
                      <strong>{loadRecommendation.recommendedCentres[0].availableWarehouseSpaceMt} MT</strong> free warehouse space.
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleApplyAlternativeRecommendation(
                          loadRecommendation.recommendedCentres[0].centre,
                          loadRecommendation.recommendedCentres[0].recommendedDate,
                          loadRecommendation.recommendedCentres[0].recommendedSlot
                        )
                      }
                      className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <span>1-Click Switch to {loadRecommendation.recommendedCentres[0].centre.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Date and Slot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    Time Window
                  </label>
                  <select
                    value={preferredSlot}
                    onChange={(e) => setPreferredSlot(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="08:00 AM - 10:00 AM">08:00 AM - 10:00 AM (Early Slot)</option>
                    <option value="10:00 AM - 12:00 PM">10:00 AM - 12:00 PM (Morning Slot)</option>
                    <option value="01:00 PM - 03:00 PM">01:00 PM - 03:00 PM (Afternoon Slot)</option>
                    <option value="03:00 PM - 05:00 PM">03:00 PM - 05:00 PM (Evening Slot)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5 text-amber-300" />
                Generate Gate Pass &amp; Reserve Mandi Slot
              </button>
            </form>
          </div>

          {/* Right Column: Live Mandi Load Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-600" />
                Selected Mandi Live Telemetry
              </h3>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Mandi Name</span>
                  <span className="font-bold text-slate-900 dark:text-white">{selectedCentre.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Serviceable Pincodes</span>
                  <span className="font-mono font-bold">{selectedCentre.serviceable_pincodes.join(', ')}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Farmers-per-Centre Ratio</span>
                  <span className="font-mono font-bold">{currentDiagnostics.farmersPerCentreRatio}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Gate Queue Load</span>
                  <span
                    className={`font-mono font-bold ${
                      currentDiagnostics.isOverloaded ? 'text-red-600' : 'text-emerald-600'
                    }`}
                  >
                    {currentDiagnostics.queueLoadPercentage}% ({selectedCentre.current_queue_load}/{selectedCentre.max_daily_farmer_capacity})
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Free Warehouse Storage</span>
                  <span className="font-mono font-bold text-amber-500">
                    {currentDiagnostics.warehouseSpaceAvailableMt} MT / {selectedCentre.total_warehouse_capacity_mt} MT
                  </span>
                </div>
              </div>

              {/* Statutory Note */}
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-900 dark:text-emerald-300 space-y-1">
                <div className="font-bold">Important Gate Pass Instructions:</div>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li>Tractor trolley must arrive within 30 minutes of scheduled window.</li>
                  <li>Carry original Aadhaar and verified land 7/12 extract.</li>
                  <li>Moisture testing will be executed digitally upon entry.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MY TOKENS & GATE PASSES */}
      {activeTab === 'tokens' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              My Mandi Tokens &amp; Gate Passes
            </h2>
            <button
              onClick={() => setActiveTab('book-slot')}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
            >
              + Book Another Slot
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 uppercase tracking-wider font-semibold text-xs border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-4">Token Number</th>
                  <th className="p-4">Crop &amp; Quantity</th>
                  <th className="p-4">Centre &amp; Date</th>
                  <th className="p-4">Workflow Status</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      {booking.token_number}
                      {booking.load_status === 'rerouted_overload' && (
                        <span className="block text-[10px] text-amber-600 font-sans font-bold">
                          Load-Balanced Reroute
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-slate-900 dark:text-white">{booking.crop_name}</div>
                      <div className="text-xs text-slate-500">
                        {booking.estimated_quantity_quintals} Qtl (Est. ₹{booking.total_payout_inr?.toLocaleString('en-IN')})
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-slate-900 dark:text-white">{booking.centre_name}</div>
                      <div className="text-xs text-slate-500">
                        {booking.preferred_date} &bull; {booking.slot_time}
                      </div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          booking.status === 'booked'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                            : booking.status === 'gate_in'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                            : booking.status === 'quality_inspected'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : booking.status === 'weighed'
                            ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                            : booking.status === 'dbt_approved'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {booking.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-semibold">
                      {booking.payment_status === 'disbursed' ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                          ✓ DBT Disbursed
                        </span>
                      ) : (
                        <span className="text-slate-400">Pending Weighment</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => setViewingBooking(booking)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 border border-slate-300 dark:border-slate-700 text-emerald-800 dark:text-emerald-300 font-bold text-xs"
                      >
                        View Gate Pass
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SIMULATED DBT PASSBOOK */}
      {activeTab === 'passbook' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-slate-900 to-emerald-950 rounded-2xl p-6 text-white border border-emerald-800/40 shadow-lg flex flex-wrap justify-between items-center gap-4">
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-amber-300">
                Simulated PFMS / DBT Direct Benefit Transfer
              </span>
              <h2 className="text-3xl font-black mt-1">₹{totalEarnings.toLocaleString('en-IN')}</h2>
              <p className="text-xs text-emerald-200 mt-1">
                Settled to Aadhaar-Linked Bank Account (Punjab National Bank &bull; A/C ending 4910)
              </p>
            </div>
            <div className="text-right">
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold">
                SIH Prototype Mode
              </span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 uppercase tracking-wider font-semibold text-xs border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-4">Disbursed Date</th>
                  <th className="p-4">PFMS Ref Number</th>
                  <th className="p-4">Crop &amp; Lot</th>
                  <th className="p-4">Net Weight</th>
                  <th className="p-4 text-right">Net Payout</th>
                  <th className="p-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {bookings
                  .filter((b) => b.payment_status === 'disbursed')
                  .map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-4 text-slate-500 font-mono">
                        {b.disbursed_at ? new Date(b.disbursed_at).toLocaleDateString() : '2026-08-29'}
                      </td>
                      <td className="p-4 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {b.pfms_transaction_id || 'PFMS-DBT-20260828-9841'}
                      </td>
                      <td className="p-4 font-semibold text-slate-900 dark:text-white">
                        {b.crop_name} ({b.token_number})
                      </td>
                      <td className="p-4 font-mono font-bold">{b.net_weight_quintals} Qtl</td>
                      <td className="p-4 text-right font-mono font-black text-amber-500 text-base">
                        ₹{b.total_payout_inr?.toLocaleString('en-IN')}
                      </td>
                      <td className="p-4 text-right">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          Credited (DBT)
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: GRIEVANCE DESK */}
      {activeTab === 'grievance' && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <div className="text-xs uppercase tracking-wider text-emerald-600 font-bold">
              Kisan Redressal Desk
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              File a Grievance or Dispute
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Disputes regarding moisture deductions, weighbridge accuracy, or DBT delays are routed directly to the District Procurement Nodal Officer.
            </p>
          </div>

          {grievanceSubmitted ? (
            <div className="p-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h3 className="font-bold text-emerald-900 dark:text-emerald-200 text-base">
                Grievance Lodged Successfully!
              </h3>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                Ticket Reference: <strong>GRV-SIH-2024-9120</strong>. Statutory SLA for resolution is 48 hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleGrievanceSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Grievance Category
                </label>
                <select
                  value={grievanceCategory}
                  onChange={(e) => setGrievanceCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
                >
                  <option value="Payment Delay">Payment Delay (DBT &gt; 48 Hrs)</option>
                  <option value="Moisture Dispute">Moisture Content Testing Dispute</option>
                  <option value="Weighbridge Discrepancy">Weighbridge Weight Discrepancy</option>
                  <option value="Slot Reallocation">Mandi Slot Queue &amp; Reallocation</option>
                  <option value="Other">Other Operational Issue</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Subject / Summary
                </label>
                <input
                  type="text"
                  required
                  value={grievanceTitle}
                  onChange={(e) => setGrievanceTitle(e.target.value)}
                  placeholder="e.g. Moisture test reading dispute for Wheat lot"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Detailed Explanation
                </label>
                <textarea
                  rows={4}
                  required
                  value={grievanceDesc}
                  onChange={(e) => setGrievanceDesc(e.target.value)}
                  placeholder="Describe what occurred at the mandi..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow transition-colors flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                Submit Grievance to Nodal Officer
              </button>
            </form>
          )}
        </div>
      )}

      {/* MODAL: VIEW DIGITAL GATE PASS SLIP */}
      {viewingBooking && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5">
            <div className="flex justify-between items-start pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-600">
                  Farmer Procurement Management System (SIH)
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
                  Official Gate Pass Slip
                </h3>
              </div>
              <button
                onClick={() => setViewingBooking(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* QR Simulation Card */}
            <div className="bg-emerald-50 dark:bg-emerald-950/40 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
              <div className="w-32 h-32 mx-auto bg-white p-2 rounded-xl shadow border border-emerald-300 flex items-center justify-center">
                <QrCode className="w-28 h-28 text-slate-900" />
              </div>
              <div>
                <div className="font-mono font-black text-lg text-emerald-900 dark:text-emerald-200">
                  {viewingBooking.token_number}
                </div>
                <div className="text-[11px] text-slate-500 font-semibold">
                  Scan at Mandi Gate for Verified Inward Entry
                </div>
              </div>
            </div>

            {/* Slip Details Grid */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Farmer Name:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {viewingBooking.farmer_name || profile?.full_name || 'Ramesh Patel'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Farmer Pincode:</span>
                <span className="font-mono font-bold">{viewingBooking.farmer_pincode}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Procurement Centre:</span>
                <span className="font-bold text-slate-900 dark:text-white">{viewingBooking.centre_name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Scheduled Date &amp; Slot:</span>
                <span className="font-semibold text-emerald-600">
                  {viewingBooking.preferred_date} ({viewingBooking.slot_time})
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Crop &amp; Quantity:</span>
                <span className="font-bold">
                  {viewingBooking.crop_name} &bull; {viewingBooking.estimated_quantity_quintals} Quintals
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Official MSP Rate:</span>
                <span className="font-mono font-bold">₹{viewingBooking.msp_rate_per_quintal}/Qtl</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Estimated Total Payout:</span>
                <span className="font-mono font-black text-amber-500 text-sm">
                  ₹{viewingBooking.total_payout_inr?.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                window.print();
              }}
              className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs shadow transition-opacity hover:opacity-90 flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              Print / Save Gate Pass Slip
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
