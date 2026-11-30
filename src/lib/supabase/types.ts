// ============================================================================
// Farmer Procurement Management System (SIH)
// TypeScript Data Models & Database Interfaces
// ============================================================================

export type UserRole = 'farmer' | 'officer' | 'admin';

export type BookingStatus = 
  | 'booked' 
  | 'gate_in' 
  | 'quality_inspected' 
  | 'weighed' 
  | 'dbt_approved' 
  | 'completed' 
  | 'rejected';

export type PaymentStatus = 'pending' | 'processing' | 'disbursed' | 'failed';

export type QualityGrade = 'Grade A' | 'Grade B' | 'Rejected';

export type CongestionLevel = 'optimal' | 'moderate' | 'high' | 'overloaded';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  phone?: string | null;
  pincode: string;
  district: string;
  state: string;
  aadhaar_hash?: string | null;
  land_area_acres?: number;
  assigned_centre_id?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface ProcurementCentre {
  id: string;
  code: string;
  name: string;
  district: string;
  state: string;
  centre_pincode: string;
  serviceable_pincodes: string[];
  max_daily_farmer_capacity: number;
  current_queue_load: number;
  total_warehouse_capacity_mt: number;
  available_warehouse_space_mt: number;
  contact_person?: string;
  contact_phone?: string;
  is_active: boolean;
  created_at?: string;
}

export interface Crop {
  id: string;
  name: string;
  category: 'Cereal' | 'Pulse' | 'Oilseed' | 'Millet';
  season: 'Kharif' | 'Rabi' | 'Zaid';
  msp_per_quintal: number;
  max_moisture_percentage: number;
  is_active: boolean;
}

export interface ProcurementSlot {
  id: string;
  centre_id: string;
  slot_date: string;
  slot_time: string;
  max_capacity: number;
  booked_count: number;
  is_available: boolean;
}

export interface SlotBooking {
  id: string;
  token_number: string;
  farmer_id: string;
  farmer_name?: string;
  centre_id: string;
  centre_name?: string;
  crop_id: string;
  crop_name: string;
  farmer_pincode: string;
  estimated_quantity_quintals: number;
  preferred_date: string;
  slot_time: string;
  
  // Load Balancing Metrics
  load_status: 'optimal' | 'moderate' | 'high' | 'rerouted_overload';
  original_centre_id?: string | null;
  rebalancing_notes?: string | null;
  
  // Workflow Status
  status: BookingStatus;
  
  // Quality Grading
  moisture_percentage?: number | null;
  foreign_matter_percentage?: number | null;
  quality_grade?: QualityGrade | null;
  quality_notes?: string | null;
  inspected_by?: string | null;
  inspected_at?: string | null;
  
  // Weighbridge
  gross_weight_kg?: number | null;
  tare_weight_kg?: number | null;
  net_weight_quintals?: number | null;
  weighed_by?: string | null;
  weighed_at?: string | null;
  
  // Simulated DBT / PFMS
  msp_rate_per_quintal?: number | null;
  moisture_deduction_inr?: number | null;
  total_payout_inr?: number | null;
  payment_status: PaymentStatus;
  pfms_transaction_id?: string | null;
  disbursed_at?: string | null;
  
  created_at: string;
}

export interface Grievance {
  id: string;
  booking_id?: string | null;
  user_id: string;
  title: string;
  category: 'Payment Delay' | 'Moisture Dispute' | 'Weighbridge Discrepancy' | 'Slot Reallocation' | 'Other';
  description: string;
  status: 'open' | 'in_review' | 'resolved';
  resolution_notes?: string | null;
  created_at: string;
}

// Load Balancer Diagnostic & Recommendation Structure
export interface CentreLoadDiagnostics {
  centre: ProcurementCentre;
  isDirectServiceArea: boolean;
  farmersPerCentreRatio: number;
  queueLoadPercentage: number;
  warehouseSpaceAvailableMt: number;
  warehouseOccupancyPercentage: number;
  congestionLevel: CongestionLevel;
  canAccommodateQuantity: boolean;
  isOverloaded: boolean;
  reasons: string[];
}

export interface LoadBalanceRecommendation {
  status: 'approved' | 'warning_heavy_traffic' | 'overloaded_reroute_suggested';
  currentCentreDiagnostics: CentreLoadDiagnostics;
  recommendedCentres: {
    centre: ProcurementCentre;
    estimatedDistanceKm?: number;
    queueLoadPercentage: number;
    availableWarehouseSpaceMt: number;
    recommendedDate: string;
    recommendedSlot: string;
    rationale: string;
  }[];
}
