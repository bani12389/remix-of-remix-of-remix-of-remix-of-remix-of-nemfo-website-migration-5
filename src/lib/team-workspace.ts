export const TEAM_UPLOAD_LIMIT = 10 * 1024 * 1024;
export const TEAM_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'];

export function validateTeamFile(file: { size: number; type: string }) {
  if (!TEAM_FILE_TYPES.includes(file.type)) throw new Error('Format file tidak didukung.');
  if (file.size === 0 || file.size > TEAM_UPLOAD_LIMIT) throw new Error('Ukuran file harus di antara 1 byte dan 10 MB.');
}
export function kpiProgress(actual: number, target: number) {
  return target > 0 && actual >= 0 ? Math.round(actual / target * 100) : 0;
}
export function payrollNet(base: number, allowance: number, deduction: number) {
  if ([base, allowance, deduction].some(value => !Number.isFinite(value) || value < 0) || deduction > base + allowance) throw new Error('Nilai penggajian tidak valid.');
  return base + allowance - deduction;
}
export const TEAM_STATUS_LABELS: Record<string, string> = { todo: 'Belum mulai', doing: 'Dikerjakan', done: 'Selesai', low: 'Rendah', normal: 'Normal', high: 'Tinggi', active: 'Aktif', inactive: 'Nonaktif', pending: 'Belum dibayar', paid: 'Sudah dibayar' };

export function teamDate(value: unknown, withTime = false) {
  if (!value) return '—';
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', ...(withTime ? { timeStyle: 'short' as const } : {}), timeZone: 'Asia/Jakarta' }).format(date);
}
export function teamCurrency(value: number) { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value); }

export function isPerPaxUnit(unit: string) {
  return /\b(pax|orang)\b/i.test(unit);
}

export function basePriceSubtotal(price: number | null, unit: string, pax: number) {
  if (price === null || !Number.isFinite(price) || price < 0) return null;
  const count = Number.isFinite(pax) && pax > 0 ? Math.floor(pax) : 1;
  return isPerPaxUnit(unit) ? price * count : price;
}

export function isEntertainmentItem(category: string, item: string) {
  return /hiburan/i.test(category) || /^(band|bajidor etnik|dangdut|akustik)$/i.test(item.trim());
}

export function selectedBasePriceTotal(
  rows: { id: string; price: number | null; unit: string }[],
  selectedIds: Set<string>,
  pax: number,
) {
  return rows.reduce((sum, row) => {
    if (!selectedIds.has(row.id)) return sum;
    return sum + (basePriceSubtotal(row.price === null ? null : Number(row.price), row.unit, pax) ?? 0);
  }, 0);
}

export function applyMarkup(amount: number | null, markupPercent: number) {
  if (amount === null || !Number.isFinite(amount) || amount < 0) return null;
  const pct = Number.isFinite(markupPercent) && markupPercent >= 0 ? markupPercent : 0;
  return Math.round(amount * (1 + pct / 100));
}