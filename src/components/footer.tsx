// ============================================================================
// Farmer Procurement Management System (SIH)
// Official Portal Footer
// ============================================================================

import React from 'react';
import Link from 'next/link';
import { Wheat, PhoneCall, Mail, ShieldAlert, Award, FileText } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Column 1: Identity & Description */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
                <Wheat className="w-6 h-6 text-amber-300" />
              </div>
              <span className="font-extrabold text-white text-base leading-tight">
                Farmer Procurement Management System (SIH)
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              An intelligent, transparent e-procurement platform empowering Indian farmers with pincode-based load balancing, direct mandi slot booking, digital moisture testing, automated weighbridge integration, and direct bank transfers (DBT).
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-semibold">
              <Award className="w-3.5 h-3.5" />
              Smart India Hackathon 2024
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Procurement Services
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/#load-balancer" className="hover:text-emerald-400 transition-colors">
                  Pincode Load Balancer & Centre Locator
                </Link>
              </li>
              <li>
                <Link href="/#msp-rates" className="hover:text-emerald-400 transition-colors">
                  Official 2024-25 MSP Rates & Quality Norms
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className="hover:text-emerald-400 transition-colors">
                  Farmer Slot Booking Portal
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className="hover:text-emerald-400 transition-colors">
                  Mandi Officer & Inspection Terminal
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-emerald-400 transition-colors">
                  5-Step Mandi Intake Workflow
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Policy & MSP Standards */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Statutory Guidelines
            </h3>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-emerald-500" />
                <span>Wheat Permissible Moisture: 12.0%</span>
              </li>
              <li className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-emerald-500" />
                <span>Paddy Permissible Moisture: 17.0%</span>
              </li>
              <li className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-emerald-500" />
                <span>Zero Deductions on Fair Average Quality (FAQ)</span>
              </li>
              <li className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-emerald-500" />
                <span>Simulated Direct Bank Transfer (DBT via PFMS)</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Kisan Grievance & Helpdesk */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Farmer Assistance & Grievance
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2">
                <PhoneCall className="w-4 h-4 text-emerald-400 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">National Kisan Call Centre</div>
                  <div className="text-emerald-400 font-bold text-sm">1800-180-1551 (Toll-Free)</div>
                  <div className="text-slate-400 text-[11px]">Mon–Sat: 06:00 AM to 10:00 PM</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400" />
                <span>procurement-support@sih.nic.in</span>
              </div>

              <div className="flex items-center gap-2 text-amber-300">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>Zero Tolerance on Middlemen & Bribery</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="pt-8 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>
            &copy; {new Date().getFullYear()} Farmer Procurement Management System (SIH). Developed for Smart India Hackathon.
          </p>
          <div className="flex gap-4">
            <span className="text-slate-400">Pincode Smart Balancing</span>
            <span>&bull;</span>
            <span className="text-slate-400">Transparent MSP</span>
            <span>&bull;</span>
            <span className="text-slate-400">Simulated DBT / PFMS</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
