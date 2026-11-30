# Farmer Procurement Management System (SIH)

A next-generation, transparent digital procurement and direct-benefit-transfer platform developed for the **Smart India Hackathon (SIH)**. The system solves mandi congestion, middlemen exploitation, and procurement opacity through **Pincode-Based Load Balancing**, digitized quality assessment, automated weighbridge integration, and direct bank transfer (DBT via PFMS) tracking.

---

## 🌾 Problem Statement & SIH Solution

In conventional grain procurement, agricultural mandis experience severe bottlenecks during peak harvest seasons (Kharif & Rabi). Farmers face days of tractor lineup, arbitrary moisture deductions, inaccurate manual weighing, and delayed payments.

The **Farmer Procurement Management System (SIH)** transforms this workflow:
1. **Intelligent Pincode Load Balancing**: Balances farmer deliveries based on registered pincodes, centre capacity, real-time gate queues, and available warehouse storage (MT), automatically recommending alternative mandis when a centre is overloaded.
2. **Transparent MSP Guarantee**: Enforces official Government MSP rates (e.g. Wheat ₹2,275/qtl, Paddy ₹2,320/qtl) with standardized Fair Average Quality (FAQ) moisture rules.
3. **Digital Weighbridge & Gate Pass**: Generates verified QR tokens, records vehicle gross and tare weights electronically, and calculates exact net quintals.
4. **Simulated DBT / PFMS Payout**: Eliminates payment friction through direct-to-bank settlement tracking with simulated PFMS transaction audits.

---

## 🚀 Key Modules & Capabilities

### 1. Pincode-Based Mandi Load Balancing Engine
- **Farmer Pincode Verification**: Matches 6-digit Indian PIN codes against procurement centres' designated serviceable pincode zones.
- **Farmers-per-Centre Ratio**: Monitors live gate queue volume against the centre's maximum daily throughput.
- **Warehouse Capacity (MT)**: Converts farmer quintals to Metric Tonnes (`Quintals / 10`) and ensures sufficient storage exists before issuing a gate pass.
- **Overload Detection & Smart Re-Routing**:
  - If a mandi exceeds 85% queue capacity or runs low on warehouse space, the engine flags it as **Overloaded**.
  - Automatically suggests the nearest low-traffic alternative centre, optimal date, and off-peak slot (e.g. 08:00–10:00 AM) with estimated wait-time savings.

### 2. Real Supabase Authentication
- Primary key: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- Optional fallback: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Real email/password registration and login with session persistence.
- Profile synchronization with the Supabase `profiles` table capturing farmer pincode, district, state, Aadhaar hash, and landholding acres.
- **Prototype Evaluation Helper**: Includes optional 1-click demo helpers on the login screen for quick grading without bypassing the authentic auth pipeline.

### 3. Farmer Portal (`/farmer/dashboard`)
- **Interactive Slot Booking**: Real-time load balance checks, crop selector, and instant Gate Pass generation.
- **Digital Gate Pass Slip & QR Token**: Printable entry permit with token ID and scheduled arrival window.
- **Procurement Tracker**: 5-step live stepper (`Booked` &rarr; `Gate In` &rarr; `Quality Inspected` &rarr; `Weighed` &rarr; `DBT Disbursed`).
- **Simulated DBT Passbook**: Transaction ledger recording net quintals, moisture adjustments, and PFMS reference IDs.
- **Kisan Grievance Redressal**: Direct dispute lodging to district nodal officers.

### 4. Mandi Officer & Inspection Terminal (`/officer/dashboard`)
- **Centre Telemetry Control**: Real-time monitor of daily arrivals, queue load percentage, and warehouse space.
- **Gate-In Scanner**: Validates arriving tokens and origin pincodes.
- **Digital Moisture & Quality Lab**: Moisture meter input (&le;12% FAQ, statutory deduction preview, Grade A/B/Reject classification).
- **Electronic Weighbridge Slip**: Vehicle gross and tare weight entry with automatic net weight and MSP tally.
- **Simulated DBT Disbursement**: 1-click payment authorization generating simulated PFMS transfer numbers.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16.3.4 (App Router & Turbopack)
- **UI & Runtime**: React 19.2.8 & TypeScript 5
- **Styling**: Tailwind CSS v4 with bespoke Indian agricultural color palette (Forest Emerald, Saffron Amber, Slate)
- **Database & Auth**: Supabase (PostgreSQL with Row Level Security)
- **Icons**: Lucide React

---

## 🗄️ Database Setup (Supabase SQL Schema)

All tables, constraints, indexes, and Row Level Security (RLS) policies are defined in [`supabase/schema.sql`](supabase/schema.sql).

### Steps to Run Migration:
1. Log in to your [Supabase Dashboard](https://supabase.com/dashboard).
2. Open the **SQL Editor** tab from the left sidebar.
3. Open [`supabase/schema.sql`](supabase/schema.sql) from this project and paste its contents into the SQL Editor.
4. Click **Run**.
5. The following tables will be created with active RLS policies:
   - `public.profiles`: Extends `auth.users` with role, pincode, district, state, and land area.
   - `public.procurement_centres`: Stores centre codes, serviceable pincode arrays, gate capacity, queue load, and warehouse space (MT).
   - `public.crops`: Government MSP rates and maximum permissible moisture percentages.
   - `public.procurement_slots`: Daily booking windows per centre.
   - `public.slot_bookings`: Comprehensive procurement lots from booking to weighment and simulated DBT.
   - `public.grievances`: Dispute and support ticketing.

---

## ⚙️ Environment Configuration

Create a `.env.local` file in the root of the project (or reference [`.env.local.example`](.env.local.example)):

```env
# Supabase Project URL
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co

# Primary Supabase Publishable Key
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key-here

# Optional Fallback Key
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

> **Note**: Do not overwrite or commit production secrets.

---

## 💻 Local Setup & Running (Windows PowerShell)

Because PowerShell restricts execution of `npm.ps1`, **always use `npm.cmd`**:

### 1. Install Dependencies
```powershell
npm.cmd install
```

### 2. Run the Development Server
```powershell
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build & Validation
```powershell
npm.cmd run build
```

---

## 🧪 Testing Guide

1. **Test Pincode Load Balancer**:
   - Go to the Landing Page ([http://localhost:3000](http://localhost:3000)) or click **Pincode Load Balancer**.
   - Enter `132001` (Karnal Mandi). Notice the centre is marked **OVERLOADED** (95% queue load, 340 MT remaining space).
   - Observe the recommendation engine suggesting **Taraori Agro Procurement Hub** (25% queue load, 5,400 MT space).
   - Try other sample pincodes: `141401` (Khanna Asia Grain Market), `324005` (Bhamashah Mandi Kota).

2. **Test Authentication**:
   - Go to [http://localhost:3000/auth/login](http://localhost:3000/auth/login).
   - Switch between **Farmer Portal** and **Mandi Officer**.
   - Use real Supabase credentials or the **1-Click Prototype Demo Helper** for fast evaluation.

3. **Test Complete Procurement Lifecycle**:
   - As a Farmer: Book a slot &rarr; view the generated Digital Gate Pass Slip &amp; QR Token.
   - As a Mandi Officer: Locate the token in the Inward Queue &rarr; Mark Gate-In &rarr; Conduct Moisture Test &rarr; Record Weighbridge Slip &rarr; Approve simulated DBT Payout.
   - Switch back to Farmer: View the completed status and new record in the Simulated DBT Passbook!

---

## 📄 License & Attribution

Developed as part of the **Smart India Hackathon (SIH)**. Designed in compliance with Ministry of Agriculture & Farmers Welfare Fair Average Quality (FAQ) procurement guidelines.
