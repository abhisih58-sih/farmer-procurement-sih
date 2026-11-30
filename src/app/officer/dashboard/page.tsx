'use client';

// ============================================================================
// Farmer Procurement Management System (SIH)
// Officer Dashboard - Mandi Queue, Quality Testing, Weighbridge & Simulated DBT
// ============================================================================

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { MOCK_CENTRES, MOCK_BOOKINGS, MOCK_CROPS } from '@/lib/mock-data';
import { SlotBooking, QualityGrade, ProcurementCentre } from '@/lib/supabase/types';
import { evaluateCentreLoad } from '@/lib/load-balancer';
import {
  Building2,
  Users,
  Warehouse,
  Scale,
  QrCode,
  Search,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Banknote,
  Sparkles,
  Eye,
  Sliders,
  X,
  Printer,
} from 'lucide-react';

export default function OfficerDashboardPage() {
  const { profile } = useAuth();

  // Centre telemetry state
  const [centre, setCentre] = useState<ProcurementCentre>(MOCK_CENTRES[0]);

  // Queue of lots
  const [lotQueue, setLotQueue] = useState<SlotBooking[]>(MOCK_BOOKINGS);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Active lot being processed in Quality / Weighbridge modal
  const [activeModalLot, setActiveModalLot] = useState<SlotBooking | null>(null);
  const [modalMode, setModalMode] = useState<'inspect' | 'weigh' | 'dbt_approve' | 'view_slip' | null>(null);

  // Quality Inspection Form State
  const [moistureVal, setMoistureVal] = useState<number>(11.8);
  const [foreignMatterVal, setForeignMatterVal] = useState<number>(0.6);
  const [selectedGrade, setSelectedGrade] = useState<QualityGrade>('Grade A');
  const [inspectionNotes, setInspectionNotes] = useState<string>('Grain meets Fair Average Quality (FAQ) standards.');

  // Weighbridge Form State
  const [grossWeightKg, setGrossWeightKg] = useState<number>(12800);
  const [tareWeightKg, setTareWeightKg] = useState<number>(3300);

  // Notification Banner
  const [alertMsg, setAlertMsg] = useState<{ text: string; type: 'success' | 'warn' } | null>(null);

  // Centre Load Diagnostics
  const centreDiagnostics = evaluateCentreLoad(centre, centre.centre_pincode, 50);

  // Filtered Queue
  const filteredQueue = lotQueue.filter((b) => {
    const matchesSearch =
      b.token_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.farmer_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.farmer_pincode.includes(searchQuery) ||
      b.crop_name.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (statusFilter === 'all') return true;
    return b.status === statusFilter;
  });

  // Action 1: Mark Gate In
  const handleMarkGateIn = (lotId: string) => {
    setLotQueue((prev) =>
      prev.map((lot) =>
        lot.id === lotId ? { ...lot, status: 'gate_in' } : lot
      )
    );
    setAlertMsg({
      text: 'Gate Pass verified! Farmer tractor marked as Gate-In. Ready for digital moisture testing.',
      type: 'success',
    });
    setTimeout(() => setAlertMsg(null), 4000);
  };

  // Action 2: Open Quality Inspection Modal
  const handleOpenInspection = (lot: SlotBooking) => {
    setActiveModalLot(lot);
    setModalMode('inspect');
    setMoistureVal(lot.moisture_percentage || 11.5);
    setForeignMatterVal(lot.foreign_matter_percentage || 0.5);
    setSelectedGrade(lot.quality_grade || 'Grade A');
  };

  // Submit Quality Inspection
  const handleSubmitInspection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalLot) return;

    // Automatic deduction rule check
    let deductionInr = 0;
    if (moistureVal > 12.0 && moistureVal <= 14.0) {
      deductionInr = 25.0; // ₹25/qtl statutory deduction for moisture
    }

    setLotQueue((prev) =>
      prev.map((lot) =>
        lot.id === activeModalLot.id
          ? {
              ...lot,
              status: selectedGrade === 'Rejected' ? 'rejected' : 'quality_inspected',
              moisture_percentage: moistureVal,
              foreign_matter_percentage: foreignMatterVal,
              quality_grade: selectedGrade,
              quality_notes: inspectionNotes,
              moisture_deduction_inr: deductionInr,
            }
          : lot
      )
    );

    setModalMode(null);
    setActiveModalLot(null);
    setAlertMsg({
      text: `Quality inspection recorded for ${activeModalLot.token_number}: ${selectedGrade} (Moisture: ${moistureVal}%).`,
      type: 'success',
    });
    setTimeout(() => setAlertMsg(null), 4000);
  };

  // Action 3: Open Weighbridge Modal
  const handleOpenWeighbridge = (lot: SlotBooking) => {
    setActiveModalLot(lot);
    setModalMode('weigh');
    const estimatedQuintals = lot.estimated_quantity_quintals || 50;
    const estimatedGrossKg = estimatedQuintals * 100 + 3200;
    setGrossWeightKg(lot.gross_weight_kg || estimatedGrossKg);
    setTareWeightKg(lot.tare_weight_kg || 3200);
  };

  // Submit Weighbridge
  const handleSubmitWeighbridge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalLot) return;

    const netKg = Math.max(0, grossWeightKg - tareWeightKg);
    const netQuintals = Number((netKg / 100).toFixed(2));
    const mspRate = activeModalLot.msp_rate_per_quintal || 2275;
    const moistureDeduction = activeModalLot.moisture_deduction_inr || 0;
    const netRate = Math.max(0, mspRate - moistureDeduction);
    const totalPayout = Number((netQuintals * netRate).toFixed(2));

    setLotQueue((prev) =>
      prev.map((lot) =>
        lot.id === activeModalLot.id
          ? {
              ...lot,
              status: 'weighed',
              gross_weight_kg: grossWeightKg,
              tare_weight_kg: tareWeightKg,
              net_weight_quintals: netQuintals,
              total_payout_inr: totalPayout,
            }
          : lot
      )
    );

    // Update centre available warehouse space
    const netMt = netQuintals / 10;
    setCentre((prev) => ({
      ...prev,
      available_warehouse_space_mt: Math.max(0, Number((prev.available_warehouse_space_mt - netMt).toFixed(1))),
    }));

    setModalMode(null);
    setActiveModalLot(null);
    setAlertMsg({
      text: `Weighbridge slip generated: Net ${netQuintals} Quintals. Total MSP Payout: ₹${totalPayout.toLocaleString('en-IN')}. Ready for simulated DBT sign-off.`,
      type: 'success',
    });
    setTimeout(() => setAlertMsg(null), 4000);
  };

  // Action 4: Approve Simulated DBT
  const handleApproveSimulatedDBT = (lot: SlotBooking) => {
    const pfmsId = `PFMS-DBT-20260903-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();

    setLotQueue((prev) =>
      prev.map((item) =>
        item.id === lot.id
          ? {
              ...item,
              status: 'dbt_approved',
              payment_status: 'disbursed',
              pfms_transaction_id: pfmsId,
              disbursed_at: now,
            }
          : item
      )
    );

    setAlertMsg({
      text: `Simulated DBT Disbursed! Ref: ${pfmsId}. Amount: ₹${lot.total_payout_inr?.toLocaleString('en-IN')} approved for direct bank credit.`,
      type: 'success',
    });
    setTimeout(() => setAlertMsg(null), 5000);
  };

  // Toggle Capacity to demonstrate load balancing change
  const handleSimulateCapacityToggle = () => {
    if (centre.current_queue_load >= 110) {
      // Reduce queue to 45 (optimal)
      setCentre((prev) => ({
        ...prev,
        current_queue_load: 45,
        available_warehouse_space_mt: 3800.0,
      }));
      setAlertMsg({
        text: 'Telemetry updated: Queue load reduced to 38% (Optimal Capacity). Load balancer will now direct incoming traffic here.',
        type: 'success',
      });
    } else {
      // Increase queue to 114 (overloaded)
      setCentre((prev) => ({
        ...prev,
        current_queue_load: 114,
        available_warehouse_space_mt: 340.0,
      }));
      setAlertMsg({
        text: 'Telemetry updated: Centre simulated at 95% Queue Load & Low Storage. Load balancer will now reroute farmers to adjacent mandis.',
        type: 'warn',
      });
    }
    setTimeout(() => setAlertMsg(null), 5000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Mandi Top Control Banner */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-md flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Farmer Procurement Management System (SIH)
          </div>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">
            {centre.name}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mt-1 font-medium">
            <span>Code: <strong>{centre.code}</strong></span>
            <span>&bull;</span>
            <span>PIN: <strong>{centre.centre_pincode}</strong></span>
            <span>&bull;</span>
            <span>District: <strong>{centre.district}, {centre.state}</strong></span>
            <span>&bull;</span>
            <span>Serviceable PINs: <strong>{centre.serviceable_pincodes.join(', ')}</strong></span>
          </div>
        </div>

        {/* Capacity Demonstration Toggle */}
        <button
          onClick={handleSimulateCapacityToggle}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 transition-colors flex items-center gap-2"
        >
          <Sliders className="w-4 h-4 text-emerald-400" />
          <span>Toggle Load Simulation ({centreDiagnostics.queueLoadPercentage}%)</span>
        </button>
      </div>

      {/* Alert Banner */}
      {alertMsg && (
        <div
          className={`p-4 rounded-xl border text-sm font-semibold flex items-center justify-between shadow-sm animate-fade-in ${
            alertMsg.type === 'warn'
              ? 'bg-amber-50 dark:bg-amber-950/80 border-amber-300 text-amber-900 dark:text-amber-200'
              : 'bg-emerald-100 dark:bg-emerald-950/80 border-emerald-300 text-emerald-900 dark:text-emerald-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {alertMsg.type === 'warn' ? (
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            )}
            <span>{alertMsg.text}</span>
          </div>
          <button onClick={() => setAlertMsg(null)} className="text-slate-600 hover:text-slate-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Telemetry Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Daily Intake Queue</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1">
            {centre.current_queue_load} / {centre.max_daily_farmer_capacity}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Farmers-per-centre ratio: <strong>{centreDiagnostics.farmersPerCentreRatio}</strong>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full ${
                centreDiagnostics.queueLoadPercentage > 85 ? 'bg-red-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(centreDiagnostics.queueLoadPercentage, 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Warehouse Storage</span>
            <Warehouse className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black font-mono text-amber-500 mt-1">
            {centre.available_warehouse_space_mt} MT
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Available of <strong>{centre.total_warehouse_capacity_mt} MT</strong> total
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Pincode Load Status</span>
            <Building2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-1">
            {centreDiagnostics.isOverloaded ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 font-bold text-xs">
                <AlertTriangle className="w-3.5 h-3.5" /> Overloaded ({centreDiagnostics.queueLoadPercentage}%)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-xs">
                <CheckCircle2 className="w-3.5 h-3.5" /> Optimal Load ({centreDiagnostics.queueLoadPercentage}%)
              </span>
            )}
          </div>
          <div className="text-xs text-slate-500 mt-2">
            Rerouting advice active for overloaded traffic.
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Simulated DBT Ready</span>
            <Banknote className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1">
            {lotQueue.filter((l) => l.status === 'weighed').length} Lots
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Weighed &amp; awaiting officer authorization
          </div>
        </div>
      </div>

      {/* Main Queue Management Section */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Farmer Inward Procurement Queue
            </h2>
            <p className="text-xs text-slate-500">
              Verify incoming gate tokens, conduct digital moisture tests, record vehicle weighbridge slips, and disburse simulated DBT payments.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Token, Farmer, Pincode..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>
        </div>

        {/* Status Filters */}
        <div className="flex overflow-x-auto space-x-2 text-xs font-bold border-b border-slate-200 dark:border-slate-800 pb-2">
          {['all', 'booked', 'gate_in', 'quality_inspected', 'weighed', 'dbt_approved'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg uppercase tracking-wider transition-colors ${
                statusFilter === st
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Lots Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 uppercase tracking-wider font-semibold text-xs">
              <tr>
                <th className="p-3.5">Token / QR</th>
                <th className="p-3.5">Farmer &amp; Origin PIN</th>
                <th className="p-3.5">Crop &amp; Quantity</th>
                <th className="p-3.5">Quality Grade</th>
                <th className="p-3.5">Net Weight / Payout</th>
                <th className="p-3.5">Stage Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredQueue.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 text-xs">
                    No lots matching this filter or search query.
                  </td>
                </tr>
              ) : (
                filteredQueue.map((lot) => (
                  <tr key={lot.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      {lot.token_number}
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {lot.farmer_name || 'Ramesh Patel'}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        PIN: {lot.farmer_pincode} &bull; {lot.slot_time}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold">{lot.crop_name}</div>
                      <div className="text-xs text-slate-500 font-mono">
                        {lot.estimated_quantity_quintals} Qtl est.
                      </div>
                    </td>
                    <td className="p-3.5">
                      {lot.quality_grade ? (
                        <span
                          className={`px-2 py-0.5 rounded font-bold text-xs ${
                            lot.quality_grade === 'Grade A'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : lot.quality_grade === 'Grade B'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                          }`}
                        >
                          {lot.quality_grade} ({lot.moisture_percentage}%)
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs italic">Pending Inspection</span>
                      )}
                    </td>
                    <td className="p-3.5">
                      {lot.net_weight_quintals ? (
                        <div>
                          <div className="font-mono font-bold">{lot.net_weight_quintals} Qtl</div>
                          <div className="text-emerald-600 font-mono font-bold text-xs">
                            ₹{lot.total_payout_inr?.toLocaleString('en-IN')}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs italic">Pending Weighbridge</span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                          lot.status === 'booked'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                            : lot.status === 'gate_in'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                            : lot.status === 'quality_inspected'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : lot.status === 'weighed'
                            ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                            : lot.status === 'dbt_approved'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {lot.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-2">
                      {lot.status === 'booked' && (
                        <button
                          onClick={() => handleMarkGateIn(lot.id)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                        >
                          Verify Gate In
                        </button>
                      )}

                      {lot.status === 'gate_in' && (
                        <button
                          onClick={() => handleOpenInspection(lot)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                        >
                          Moisture Test
                        </button>
                      )}

                      {lot.status === 'quality_inspected' && (
                        <button
                          onClick={() => handleOpenWeighbridge(lot)}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs"
                        >
                          Weighbridge
                        </button>
                      )}

                      {lot.status === 'weighed' && (
                        <button
                          onClick={() => handleApproveSimulatedDBT(lot)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow"
                        >
                          Approve DBT
                        </button>
                      )}

                      {lot.status === 'dbt_approved' && (
                        <span className="text-emerald-600 font-bold text-xs font-mono">
                          ✓ Settled
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: QUALITY & MOISTURE TESTING TERMINAL */}
      {modalMode === 'inspect' && activeModalLot && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex justify-between items-start pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-600">
                  Digital Grain Quality Lab
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Moisture &amp; Quality Analysis
                </h3>
                <div className="text-xs text-slate-500 font-mono mt-0.5">
                  Lot Token: {activeModalLot.token_number} &bull; {activeModalLot.crop_name}
                </div>
              </div>
              <button onClick={() => setModalMode(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitInspection} className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Moisture Meter Reading (%)
                  </label>
                  <span
                    className={`font-mono font-bold text-sm ${
                      moistureVal > 14.0 ? 'text-red-500' : 'text-emerald-600'
                    }`}
                  >
                    {moistureVal}% (Permissible: &le; 12%)
                  </span>
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="5"
                  max="25"
                  required
                  value={moistureVal}
                  onChange={(e) => setMoistureVal(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold text-base focus:ring-2 focus:ring-emerald-500"
                />
                {moistureVal > 12.0 && moistureVal <= 14.0 && (
                  <div className="text-[11px] text-amber-600 mt-1 font-semibold">
                    Moisture above 12%: Statutory ₹25/Qtl drying deduction will apply.
                  </div>
                )}
                {moistureVal > 14.0 && (
                  <div className="text-[11px] text-red-600 mt-1 font-semibold">
                    Moisture exceeds 14%: Grain requires re-drying or rejection.
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Foreign Matter / Impurities (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  required
                  value={foreignMatterVal}
                  onChange={(e) => setForeignMatterVal(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Official Grade Classification
                </label>
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value as QualityGrade)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold"
                >
                  <option value="Grade A">Grade A (Fair Average Quality - Full MSP)</option>
                  <option value="Grade B">Grade B (Marginal - Permitted Deductions)</option>
                  <option value="Rejected">Rejected (Moisture/Damaged Exceeded)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Inspector Observation Notes
                </label>
                <textarea
                  rows={2}
                  value={inspectionNotes}
                  onChange={(e) => setInspectionNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow"
              >
                Sign &amp; Certify Quality Test
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: DIGITAL WEIGHBRIDGE TERMINAL */}
      {modalMode === 'weigh' && activeModalLot && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex justify-between items-start pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-600">
                  Electronic Weighbridge Slip
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Vehicle Weight Recording
                </h3>
                <div className="text-xs text-slate-500 font-mono mt-0.5">
                  Token: {activeModalLot.token_number}
                </div>
              </div>
              <button onClick={() => setModalMode(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitWeighbridge} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Gross Weight (Tractor + Loaded Grain in Kg)
                </label>
                <input
                  type="number"
                  step="10"
                  required
                  value={grossWeightKg}
                  onChange={(e) => setGrossWeightKg(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold text-base"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Tare Weight (Empty Tractor in Kg)
                </label>
                <input
                  type="number"
                  step="10"
                  required
                  value={tareWeightKg}
                  onChange={(e) => setTareWeightKg(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold text-base"
                />
              </div>

              {/* Calculated Weight Card */}
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600 dark:text-slate-300">Net Grain Weight (Kg)</span>
                  <span className="font-mono font-bold">{Math.max(0, grossWeightKg - tareWeightKg)} Kg</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600 dark:text-slate-300">Net Grain in Quintals</span>
                  <span className="font-mono font-black text-emerald-700 dark:text-emerald-300 text-sm">
                    {((Math.max(0, grossWeightKg - tareWeightKg)) / 100).toFixed(2)} Quintals
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-emerald-200">
                  <span className="font-bold">Calculated Total MSP</span>
                  <span className="font-mono font-black text-amber-500 text-base">
                    ₹
                    {(
                      ((Math.max(0, grossWeightKg - tareWeightKg)) / 100) *
                      (activeModalLot.msp_rate_per_quintal || 2275)
                    ).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow"
              >
                Confirm Weighbridge Slip
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
