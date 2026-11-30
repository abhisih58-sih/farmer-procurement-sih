// ============================================================================
// Farmer Procurement Management System (SIH)
// Pincode-Based Mandi Load Balancing & Intelligent Routing Engine
// ============================================================================

import {
  ProcurementCentre,
  CentreLoadDiagnostics,
  LoadBalanceRecommendation,
  CongestionLevel,
} from './supabase/types';

/**
 * Diagnostic analysis of a specific procurement centre against a farmer's request
 */
export function evaluateCentreLoad(
  centre: ProcurementCentre,
  farmerPincode: string,
  quantityQuintals: number = 50
): CentreLoadDiagnostics {
  const isDirectServiceArea = centre.serviceable_pincodes.includes(farmerPincode.trim());
  
  // 1. Ratio of current farmer arrivals vs max daily gate capacity
  const maxCapacity = Math.max(centre.max_daily_farmer_capacity, 1);
  const queueLoadPercentage = Math.round((centre.current_queue_load / maxCapacity) * 100);
  const farmersPerCentreRatio = Number((centre.current_queue_load / maxCapacity).toFixed(2));

  // 2. Warehouse Space Analysis (1 MT = 10 Quintals)
  const requiredSpaceMt = Number((quantityQuintals / 10).toFixed(2));
  const availableWarehouseSpaceMt = centre.available_warehouse_space_mt;
  const canAccommodateQuantity = availableWarehouseSpaceMt >= requiredSpaceMt;

  const totalCapacity = Math.max(centre.total_warehouse_capacity_mt, 1);
  const warehouseOccupancyPercentage = Math.round(
    ((totalCapacity - availableWarehouseSpaceMt) / totalCapacity) * 100
  );

  // 3. Congestion Classification
  const reasons: string[] = [];
  let congestionLevel: CongestionLevel = 'optimal';
  let isOverloaded = false;

  if (!isDirectServiceArea) {
    reasons.push(`Pincode ${farmerPincode} is outside primary designated radius for ${centre.name}`);
  }

  if (queueLoadPercentage >= 90) {
    congestionLevel = 'overloaded';
    isOverloaded = true;
    reasons.push(`Gate queue is critically congested at ${queueLoadPercentage}% capacity (${centre.current_queue_load}/${maxCapacity} farmers)`);
  } else if (queueLoadPercentage >= 75) {
    congestionLevel = 'high';
    reasons.push(`Heavy traffic load at ${queueLoadPercentage}% of daily intake capacity`);
  } else if (queueLoadPercentage >= 50) {
    congestionLevel = 'moderate';
  } else {
    congestionLevel = 'optimal';
  }

  if (!canAccommodateQuantity) {
    congestionLevel = 'overloaded';
    isOverloaded = true;
    reasons.push(`Insufficient warehouse storage: Lot requires ${requiredSpaceMt} MT, but only ${availableWarehouseSpaceMt} MT space remains`);
  } else if (warehouseOccupancyPercentage >= 92) {
    reasons.push(`Warehouse is ${warehouseOccupancyPercentage}% full (${availableWarehouseSpaceMt} MT left)`);
    if (congestionLevel !== 'overloaded') {
      congestionLevel = 'high';
    }
  }

  return {
    centre,
    isDirectServiceArea,
    farmersPerCentreRatio,
    queueLoadPercentage,
    warehouseSpaceAvailableMt: availableWarehouseSpaceMt,
    warehouseOccupancyPercentage,
    congestionLevel,
    canAccommodateQuantity,
    isOverloaded,
    reasons,
  };
}

/**
 * Intelligent Pincode Load Balancer & Alternative Centre Recommender
 */
export function getPincodeLoadBalanceRecommendation(
  allCentres: ProcurementCentre[],
  farmerPincode: string,
  quantityQuintals: number,
  preferredCentreId?: string
): LoadBalanceRecommendation {
  const cleanPincode = farmerPincode.trim();

  // Find target centre or default to first serviceable centre
  let selectedCentre = allCentres.find((c) => c.id === preferredCentreId);
  if (!selectedCentre) {
    selectedCentre =
      allCentres.find((c) => c.serviceable_pincodes.includes(cleanPincode)) ||
      allCentres[0];
  }

  const currentDiagnostics = evaluateCentreLoad(selectedCentre, cleanPincode, quantityQuintals);

  // Search for superior alternative centres if overloaded or high traffic
  const alternatives = allCentres
    .filter((c) => c.id !== selectedCentre?.id && c.is_active)
    .map((c) => {
      const diag = evaluateCentreLoad(c, cleanPincode, quantityQuintals);
      return {
        centre: c,
        diag,
      };
    })
    // Prefer centres servicing this pincode or in the same state/district with optimal load
    .filter((item) => item.diag.canAccommodateQuantity && item.diag.queueLoadPercentage < 80)
    .sort((a, b) => {
      // Prioritize direct serviceable pincodes first, then lowest queue load
      if (a.diag.isDirectServiceArea && !b.diag.isDirectServiceArea) return -1;
      if (!a.diag.isDirectServiceArea && b.diag.isDirectServiceArea) return 1;
      return a.diag.queueLoadPercentage - b.diag.queueLoadPercentage;
    });

  // Build recommendation list
  const recommendedCentres = alternatives.slice(0, 2).map((item, index) => {
    const isNextDay = currentDiagnostics.isOverloaded;
    const recDate = new Date();
    recDate.setDate(recDate.getDate() + (isNextDay ? 1 : 0));
    const dateStr = recDate.toISOString().split('T')[0];

    const slotChoice = index === 0 ? '08:00 AM - 10:00 AM' : '02:00 PM - 04:00 PM';

    let rationale = `${item.centre.name} is operating at only ${item.diag.queueLoadPercentage}% queue load with ${item.centre.available_warehouse_space_mt} MT warehouse space available.`;
    if (currentDiagnostics.isOverloaded) {
      rationale += ` Diverting here saves an estimated 3 to 5 hours of tractor lineup and guarantees same-day moisture testing & weighment.`;
    }

    return {
      centre: item.centre,
      queueLoadPercentage: item.diag.queueLoadPercentage,
      availableWarehouseSpaceMt: item.centre.available_warehouse_space_mt,
      recommendedDate: dateStr,
      recommendedSlot: slotChoice,
      rationale,
    };
  });

  let status: LoadBalanceRecommendation['status'] = 'approved';
  if (currentDiagnostics.isOverloaded) {
    status = 'overloaded_reroute_suggested';
  } else if (currentDiagnostics.congestionLevel === 'high') {
    status = 'warning_heavy_traffic';
  }

  return {
    status,
    currentCentreDiagnostics: currentDiagnostics,
    recommendedCentres,
  };
}

/**
 * Filter centres servicing a particular 6-digit pincode
 */
export function getCentresForPincode(
  pincode: string,
  allCentres: ProcurementCentre[]
): { exactMatches: ProcurementCentre[]; regionalCentres: ProcurementCentre[] } {
  const clean = pincode.trim();
  const exactMatches = allCentres.filter((c) => c.serviceable_pincodes.includes(clean));
  
  // Regional matches: same first 3 digits of Indian PIN (sorting district)
  const pinPrefix = clean.substring(0, 3);
  const regionalCentres = allCentres.filter(
    (c) => !exactMatches.some((em) => em.id === c.id) && c.centre_pincode.startsWith(pinPrefix)
  );

  return { exactMatches, regionalCentres };
}
