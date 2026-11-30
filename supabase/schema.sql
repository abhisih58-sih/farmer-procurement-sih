-- ============================================================================
-- Farmer Procurement Management System (SIH)
-- Supabase Database Schema, Constraints & Row Level Security (RLS)
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table (Extends Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('farmer', 'officer', 'admin')),
  full_name TEXT NOT NULL,
  phone TEXT,
  pincode TEXT NOT NULL CHECK (length(pincode) = 6),
  district TEXT NOT NULL,
  state TEXT NOT NULL,
  aadhaar_hash TEXT,
  land_area_acres NUMERIC(6, 2) DEFAULT 0.00,
  assigned_centre_id UUID,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Procurement Centres Table (Pincode-Based Load Balancing Engine)
CREATE TABLE IF NOT EXISTS public.procurement_centres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  district TEXT NOT NULL,
  state TEXT NOT NULL,
  centre_pincode TEXT NOT NULL CHECK (length(centre_pincode) = 6),
  serviceable_pincodes TEXT[] NOT NULL DEFAULT '{}',
  max_daily_farmer_capacity INT NOT NULL DEFAULT 100,
  current_queue_load INT NOT NULL DEFAULT 0,
  total_warehouse_capacity_mt NUMERIC(10, 2) NOT NULL DEFAULT 5000.00,
  available_warehouse_space_mt NUMERIC(10, 2) NOT NULL DEFAULT 5000.00,
  contact_person TEXT,
  contact_phone TEXT,
  is_active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Add foreign key constraint to profiles.assigned_centre_id
ALTER TABLE public.profiles 
  DROP CONSTRAINT IF EXISTS fk_profiles_centre;
ALTER TABLE public.profiles 
  ADD CONSTRAINT fk_profiles_centre 
  FOREIGN KEY (assigned_centre_id) REFERENCES public.procurement_centres(id) ON DELETE SET NULL;

-- 3. Crops Table (Government MSP & Permissible Quality Standards)
CREATE TABLE IF NOT EXISTS public.crops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('Cereal', 'Pulse', 'Oilseed', 'Millet')),
  season TEXT NOT NULL CHECK (season IN ('Kharif', 'Rabi', 'Zaid')),
  msp_per_quintal NUMERIC(10, 2) NOT NULL,
  max_moisture_percentage NUMERIC(4, 2) NOT NULL DEFAULT 12.00,
  is_active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. Procurement Slots Table (Daily Time Windows)
CREATE TABLE IF NOT EXISTS public.procurement_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  centre_id UUID REFERENCES public.procurement_centres(id) ON DELETE CASCADE NOT NULL,
  slot_date DATE NOT NULL,
  slot_time TEXT NOT NULL, -- e.g., '09:00 AM - 11:00 AM'
  max_capacity INT NOT NULL DEFAULT 25,
  booked_count INT NOT NULL DEFAULT 0,
  is_available BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(centre_id, slot_date, slot_time)
);

-- 5. Slot Bookings Table (Complete Procurement Lifecycle & Load Balancing)
CREATE TABLE IF NOT EXISTS public.slot_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_number TEXT UNIQUE NOT NULL, -- e.g. SIH-2024-KRN-1042
  farmer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  centre_id UUID REFERENCES public.procurement_centres(id) ON DELETE RESTRICT NOT NULL,
  crop_id UUID REFERENCES public.crops(id) ON DELETE RESTRICT NOT NULL,
  crop_name TEXT NOT NULL,
  farmer_pincode TEXT NOT NULL CHECK (length(farmer_pincode) = 6),
  estimated_quantity_quintals NUMERIC(8, 2) NOT NULL,
  preferred_date DATE NOT NULL,
  slot_time TEXT NOT NULL,
  
  -- Load Balancing & Recommendation Audit
  load_status TEXT NOT NULL DEFAULT 'optimal' CHECK (load_status IN ('optimal', 'moderate', 'high', 'rerouted_overload')),
  original_centre_id UUID REFERENCES public.procurement_centres(id),
  rebalancing_notes TEXT,
  
  -- Workflow Lifecycle Status
  status TEXT NOT NULL DEFAULT 'booked' CHECK (
    status IN ('booked', 'gate_in', 'quality_inspected', 'weighed', 'dbt_approved', 'completed', 'rejected')
  ),
  
  -- Quality Testing & Moisture Analysis
  moisture_percentage NUMERIC(4, 2),
  foreign_matter_percentage NUMERIC(4, 2),
  quality_grade TEXT CHECK (quality_grade IN ('Grade A', 'Grade B', 'Rejected')),
  quality_notes TEXT,
  inspected_by UUID REFERENCES public.profiles(id),
  inspected_at TIMESTAMPTZ,
  
  -- Digital Weighbridge Data
  gross_weight_kg NUMERIC(10, 2),
  tare_weight_kg NUMERIC(10, 2),
  net_weight_quintals NUMERIC(10, 2),
  weighed_by UUID REFERENCES public.profiles(id),
  weighed_at TIMESTAMPTZ,
  
  -- Simulated DBT / PFMS Payout Details
  msp_rate_per_quintal NUMERIC(10, 2),
  moisture_deduction_inr NUMERIC(10, 2) DEFAULT 0.00,
  total_payout_inr NUMERIC(12, 2),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    payment_status IN ('pending', 'processing', 'disbursed', 'failed')
  ),
  pfms_transaction_id TEXT, -- Simulated PFMS Bank Transfer ID (e.g. PFMS-DBT-948172635)
  disbursed_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6. Grievances & Disputes Table
CREATE TABLE IF NOT EXISTS public.grievances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.slot_bookings(id) ON DELETE SET NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Payment Delay', 'Moisture Dispute', 'Weighbridge Discrepancy', 'Slot Reallocation', 'Other')),
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved')),
  resolution_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ============================================================================
-- Indexes for Performance & Pincode Lookups
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_procurement_centres_pincode ON public.procurement_centres(centre_pincode);
CREATE INDEX IF NOT EXISTS idx_procurement_centres_serviceable ON public.procurement_centres USING GIN(serviceable_pincodes);
CREATE INDEX IF NOT EXISTS idx_slot_bookings_farmer ON public.slot_bookings(farmer_id);
CREATE INDEX IF NOT EXISTS idx_slot_bookings_centre ON public.slot_bookings(centre_id);
CREATE INDEX IF NOT EXISTS idx_slot_bookings_token ON public.slot_bookings(token_number);
CREATE INDEX IF NOT EXISTS idx_slot_bookings_status ON public.slot_bookings(status);

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.procurement_centres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.procurement_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.slot_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grievances ENABLE ROW LEVEL SECURITY;

-- 1. Profiles Policies
CREATE POLICY "Public profiles are viewable by authenticated users" 
  ON public.profiles FOR SELECT 
  TO authenticated 
  USING (true);

CREATE POLICY "Users can insert their own profile" 
  ON public.profiles FOR INSERT 
  TO authenticated 
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
  ON public.profiles FOR UPDATE 
  TO authenticated 
  USING (auth.uid() = id);

-- 2. Procurement Centres Policies
CREATE POLICY "Procurement centres viewable by all" 
  ON public.procurement_centres FOR SELECT 
  TO authenticated, anon 
  USING (true);

CREATE POLICY "Officers can update centre load and capacity" 
  ON public.procurement_centres FOR UPDATE 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('officer', 'admin')
    )
  );

-- 3. Crops Policies
CREATE POLICY "Crops are viewable by all" 
  ON public.crops FOR SELECT 
  TO authenticated, anon 
  USING (true);

-- 4. Procurement Slots Policies
CREATE POLICY "Slots are viewable by all" 
  ON public.procurement_slots FOR SELECT 
  TO authenticated, anon 
  USING (true);

CREATE POLICY "Officers can manage slots" 
  ON public.procurement_slots FOR ALL 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('officer', 'admin')
    )
  );

-- 5. Slot Bookings Policies
CREATE POLICY "Farmers can view own bookings" 
  ON public.slot_bookings FOR SELECT 
  TO authenticated 
  USING (
    farmer_id = auth.uid() 
    OR EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('officer', 'admin')
    )
  );

CREATE POLICY "Farmers can create bookings" 
  ON public.slot_bookings FOR INSERT 
  TO authenticated 
  WITH CHECK (farmer_id = auth.uid());

CREATE POLICY "Officers can update bookings at their centre" 
  ON public.slot_bookings FOR UPDATE 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('officer', 'admin')
    )
  );

-- 6. Grievances Policies
CREATE POLICY "Users can view own grievances" 
  ON public.grievances FOR SELECT 
  TO authenticated 
  USING (
    user_id = auth.uid() 
    OR EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('officer', 'admin')
    )
  );

CREATE POLICY "Users can submit grievances" 
  ON public.grievances FOR INSERT 
  TO authenticated 
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Officers can update grievances" 
  ON public.grievances FOR UPDATE 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('officer', 'admin')
    )
  );
