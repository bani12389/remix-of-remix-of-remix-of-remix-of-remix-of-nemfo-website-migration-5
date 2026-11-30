import { z } from 'zod';
import { applyMarkup, basePriceRowSubtotal, isMcItem, isPerPersonPerDayUnit, isPerPaxUnit, mcPeople, type CrewCount, type McCount } from './team-workspace';

export type PackageSourceRow = { id: string; category: string; item: string; details: string; price: number | null; unit: string };
export type ClientPackage = { id: string; name: string; client: string; pax: number; total: number; facilities: string[] };
export const packageInputSchema = z.object({
  name: z.string().trim().min(1).max(120), client: z.string().trim().min(1).max(120),
  code: z.string().trim().min(8).max(40), pax: z.number().int().min(1).max(2000),
  markup: z.number().min(0).max(200),
  crew: z.object({ people: z.number().int().min(1).max(200), days: z.number().int().min(1).max(60) }),
  mc: z.object({ men: z.number().int().min(0).max(200), women: z.number().int().min(0).max(200) }),
  selectedIds: z.array(z.string().uuid()).min(1).max(200),
  facilities: z.array(z.string().trim().min(1).max(2000)).min(1).max(200),
});

export function packageFacilities(rows: PackageSourceRow[], pax: number, crew: CrewCount, mc: McCount) {
  return rows.filter(row => !isMcItem(row.item) || mcPeople(mc) > 0).map(row => {
    if (isPerPersonPerDayUnit(row.unit) && /^(tl|tour leader)$/i.test(row.item.trim())) return `Pendampingan tour leader (${crew.people} orang selama ${crew.days} hari)`;
    const detail = row.details && row.details.toLowerCase() !== row.item.toLowerCase() ? ` — ${row.details}` : '';
    const quantity = isMcItem(row.item) ? `${mc.men} pria + ${mc.women} wanita` : isPerPersonPerDayUnit(row.unit) ? `${crew.people} orang selama ${crew.days} hari` : isPerPaxUnit(row.unit) ? `${pax} peserta` : '';
    return `${row.item}${detail}${quantity ? ` (${quantity})` : ''}`;
  });
}

export function packageSellingTotal(rows: PackageSourceRow[], pax: number, crew: CrewCount, mc: McCount, markup: number) {
  const included = rows.filter(row => !isMcItem(row.item) || mcPeople(mc) > 0);
  if (!included.length) throw new Error('Pilih layanan paket terlebih dahulu.');
  if (included.some(row => row.price === null)) throw new Error('Isi harga layanan terpilih atau keluarkan layanan yang belum memiliki harga.');
  const base = included.reduce((sum, row) => sum + (basePriceRowSubtotal(row, pax, crew, mc) ?? 0), 0);
  return applyMarkup(base, markup) ?? 0;
}