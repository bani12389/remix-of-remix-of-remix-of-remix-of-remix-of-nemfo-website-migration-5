import { describe, expect, it } from "vitest";
import { jeepTeamCost } from "./jeep-team-cost";

describe("perhitungan internal Tour and Travel", () => {
  it("memisahkan modal vendor, tagihan klien, dan margin untuk 5 peserta", () => {
    const result = jeepTeamCost({ trip: "Gunung Guntur", people: 5, addons: ["Snack", "Fotografer"] });
    expect(result.vendorTotal).toBe(150000 * 5 + 15000 * 5 + 600000);
    expect(result.sellTotal).toBe(180000 * 5 + 20000 * 5 + 720000);
    expect(result.margin).toBe(295000);
  });

  it("menghitung tambahan flat satu kali dan tambahan per orang sesuai jumlah peserta", () => {
    const result = jeepTeamCost({ trip: "Curug Cihanyawar", people: 3, addons: ["Snack", "Fotografer"] });
    expect(result.vendorTotal).toBe(1215000);
    expect(result.sellTotal).toBe(1470000);
    expect(result.margin).toBe(255000);
  });

  it("tidak membuat tagihan saat peserta kosong", () => {
    expect(jeepTeamCost({ trip: "Gunung Guntur", people: 0, addons: ["Fotografer"] }).sellTotal).toBe(0);
  });
});
