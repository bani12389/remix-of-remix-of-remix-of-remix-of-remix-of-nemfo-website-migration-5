import { jeepBookingEstimate, jeepGarut } from "@/data/jeep-garut";

export type JeepTeamCostInput = {
  trip: string;
  people: number;
  addons: string[];
};

/** Perhitungan internal: modal vendor, tagihan klien, dan margin kotor Nempo. */
export function jeepTeamCost({ trip, people, addons }: JeepTeamCostInput) {
  const participantCount = Math.max(0, Math.floor(people) || 0);
  const route = jeepGarut.trips.find((item) => item.name === trip) ?? null;
  const selectedAddons = jeepGarut.addons.filter((item) => addons.includes(item.name));
  if (!route || participantCount === 0) {
    return { route: null, selectedAddons: [], participantCount, vendorTotal: 0, sellTotal: 0, margin: 0, marginPercent: 0 };
  }

  const vendorTotal = route.vendor * participantCount + selectedAddons.reduce(
    (sum, item) => sum + item.vendor * (item.perPerson ? participantCount : 1),
    0,
  );
  const sellTotal = jeepBookingEstimate({ trip, people: participantCount, addons });
  const margin = sellTotal - vendorTotal;
  return {
    route,
    selectedAddons,
    participantCount,
    vendorTotal,
    sellTotal,
    margin,
    marginPercent: sellTotal > 0 ? (margin / sellTotal) * 100 : 0,
  };
}
