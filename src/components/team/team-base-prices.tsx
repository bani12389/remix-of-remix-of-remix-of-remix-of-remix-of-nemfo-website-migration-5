import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, LoaderCircle, Pencil, Plus, Tag, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { applyMarkup, basePriceMultiplierLabel, basePriceSubtotal, crewCount, isEntertainmentItem, selectedBasePriceTotal, teamCurrency, TEAM_CREW_DEFAULT } from '@/lib/team-workspace';

type BasePriceRow = {
  id: string;
  sort_order: number;
  category: string;
  item: string;
  details: string;
  price: number | null;
  unit: string;
  notes: string;
};

function parseOptionalPrice(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n) || n < 0) throw new Error('Nominal harga harus berupa angka 0 atau lebih.');
  return Math.round(n);
}

export default function TeamBasePrices() {
  const qc = useQueryClient();
  const [paxInput, setPaxInput] = useState('150');
  const [markupInput, setMarkupInput] = useState('10');
  const [tlPeopleInput, setTlPeopleInput] = useState(String(TEAM_CREW_DEFAULT.people));
  const [tlDaysInput, setTlDaysInput] = useState(String(TEAM_CREW_DEFAULT.days));
  const [selectedIds, setSelectedIds] = useState<Set<string> | null>(null);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const query = useQuery({
    queryKey: ['team', 'team_base_prices'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('team_base_prices')
        .select('id, sort_order, category, item, details, price, unit, notes')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data ?? []) as BasePriceRow[];
    },
  });

  const rows = query.data ?? [];
  const entertainmentRows = rows.filter((r) => isEntertainmentItem(r.category, r.item));

  useEffect(() => {
    if (!rows.length || selectedIds !== null) return;
    const firstEntId = entertainmentRows[0]?.id;
    const initial = new Set<string>();
    for (const row of rows) {
      if (isEntertainmentItem(row.category, row.item)) {
        if (row.id === firstEntId) initial.add(row.id);
      } else {
        initial.add(row.id);
      }
    }
    setSelectedIds(initial);
  }, [rows.length, selectedIds]);

  const activeSet = selectedIds ?? new Set<string>();
  const parsedPax = Number(paxInput);
  const pax = Number.isFinite(parsedPax) && parsedPax > 0 ? Math.min(2000, Math.floor(parsedPax)) : 150;
  const parsedMarkup = Number(markupInput);
  const markupPercent = Number.isFinite(parsedMarkup) && markupInput.trim() !== '' && parsedMarkup >= 0 ? Math.min(200, parsedMarkup) : 0;
  const crew = crewCount({ people: Number(tlPeopleInput), days: Number(tlDaysInput) });
  const pricedCount = rows.filter((r) => r.price !== null).length;
  const emptyCount = rows.length - pricedCount;
  const grandTotal = selectedBasePriceTotal(rows, activeSet, pax, crew);
  const grandTotalMarkup = applyMarkup(grandTotal, markupPercent) ?? 0;

  function toggleRow(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev ?? []);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function pickEntertainment(chosenId: string | null) {
    setSelectedIds((prev) => {
      const next = new Set(prev ?? []);
      for (const ent of entertainmentRows) next.delete(ent.id);
      if (chosenId) next.add(chosenId);
      return next;
    });
  }

  const refresh = () => qc.invalidateQueries({ queryKey: ['team', 'team_base_prices'] });

  async function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const category = String(form.get('category') ?? '').trim();
      const item = String(form.get('item') ?? '').trim();
      if (!category || !item) throw new Error('Kategori dan nama item wajib diisi.');
      const price = parseOptionalPrice(String(form.get('price') ?? ''));
      const nextOrder = rows.length ? Math.max(...rows.map((r) => r.sort_order)) + 1 : 1;
      const { error } = await supabase.from('team_base_prices').insert({
        sort_order: nextOrder,
        category,
        item,
        details: String(form.get('details') ?? '').trim(),
        price,
        unit: String(form.get('unit') ?? '').trim(),
        notes: String(form.get('notes') ?? '').trim(),
      });
      if (error) throw new Error('Data belum bisa disimpan.');
      toast.success('Harga dasar ditambahkan');
      setAdding(false);
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Gagal menyimpan.');
    } finally {
      setBusy(false);
    }
  }

  function startEdit(row: BasePriceRow) {
    setEditingId(row.id);
    setEditPrice(row.price === null ? '' : String(row.price));
    setEditUnit(row.unit);
    setEditNotes(row.notes);
  }

  async function saveEdit(id: string) {
    setBusy(true);
    try {
      const price = parseOptionalPrice(editPrice);
      const { error } = await supabase
        .from('team_base_prices')
        .update({ price, unit: editUnit.trim(), notes: editNotes.trim(), updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw new Error('Perubahan belum bisa disimpan.');
      toast.success('Harga dasar diperbarui');
      setEditingId(null);
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Gagal memperbarui.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus item harga dasar ini?')) return;
    const { error } = await supabase.from('team_base_prices').delete().eq('id', id);
    if (error) return toast.error('Item belum bisa dihapus.');
    await refresh();
  }

  return (
    <section className="mt-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Tag className="size-5" />
          </span>
          <div>
            <h2 className="text-xl font-semibold">Harga Dasar Kegiatan</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Daftar harga dasar kebutuhan kegiatan tim. Harga yang kosong bisa diisi kapan saja.
            </p>
          </div>
        </div>
        <Button size="sm" variant={adding ? 'outline' : 'default'} onClick={() => setAdding((v) => !v)}>
          <Plus />
          {adding ? 'Tutup' : 'Tambah'}
        </Button>
      </div>

      {!query.isLoading && rows.length > 0 && (
        <div className="mt-4 space-y-3 rounded-lg border border-border bg-card px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {rows.length} item · {pricedCount} sudah ada harga · {emptyCount} belum diisi
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-sm">
                <span className="font-semibold">Jumlah pax:</span>
                <input type="number" inputMode="numeric" min={1} max={2000} value={paxInput} onChange={(e) => setPaxInput(e.target.value)} className="team-input h-9 w-24 px-2.5 text-right" />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <span className="font-semibold">Mark up (%):</span>
                <input type="number" inputMode="decimal" min={0} max={200} step="any" value={markupInput} onChange={(e) => setMarkupInput(e.target.value)} className="team-input h-9 w-20 px-2.5 text-right" />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <span className="font-semibold">Jumlah TL:</span>
                <input type="number" inputMode="numeric" min={1} max={200} value={tlPeopleInput} onChange={(e) => setTlPeopleInput(e.target.value)} className="team-input h-9 w-16 px-2.5 text-right" />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <span className="font-semibold">Hari TL:</span>
                <input type="number" inputMode="numeric" min={1} max={60} value={tlDaysInput} onChange={(e) => setTlDaysInput(e.target.value)} className="team-input h-9 w-16 px-2.5 text-right" />
              </label>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            TL (tour leader) dihitung per orang per hari: {crew.people} orang × {crew.days} hari × harga per orang per hari — bukan dikalikan jumlah pax.
          </p>
          {entertainmentRows.length > 0 && (
            <div className="border-t border-border pt-3">
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Pilih opsi hiburan (atau centang manual di tabel):</p>
              <div className="flex flex-wrap gap-1.5">
                {entertainmentRows.map((ent, idx) => {
                  const active = activeSet.has(ent.id);
                  return (
                    <Button key={ent.id} type="button" size="sm" variant={active ? 'default' : 'outline'} onClick={() => pickEntertainment(ent.id)}>
                      Opsi {idx + 1}: {ent.item}
                    </Button>
                  );
                })}
                <Button type="button" size="sm" variant={entertainmentRows.every((e) => !activeSet.has(e.id)) ? 'default' : 'ghost'} onClick={() => pickEntertainment(null)}>
                  Tanpa hiburan
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {adding && (
        <form onSubmit={handleAdd} className="mt-4 space-y-3 rounded-lg border border-border bg-card p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Kategori *</span>
              <input name="category" required placeholder="mis. Transportasi, Aktivitas" className="team-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Item / Kebutuhan *</span>
              <input name="item" required placeholder="mis. Bus, Rafting, MC" className="team-input" />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Rincian</span>
            <input name="details" placeholder="Keterangan singkat item" className="team-input" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Harga dasar (Rp, boleh kosong)</span>
              <input name="price" type="number" inputMode="numeric" min={0} step="1" placeholder="Kosongkan jika belum ada" className="team-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Satuan</span>
              <input name="unit" placeholder="mis. per pax, paket, per hari" className="team-input" />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Catatan</span>
            <input name="notes" placeholder="Catatan tambahan (opsional)" className="team-input" />
          </label>
          <Button type="submit" disabled={busy} className="w-full">
            {busy && <LoaderCircle className="animate-spin" />}
            Simpan
          </Button>
        </form>
      )}

      {query.isLoading && (
        <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" />
          Memuat daftar harga dasar…
        </p>
      )}

      {query.isError && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          Daftar harga dasar gagal dimuat.
        </p>
      )}

      {!query.isLoading && !query.isError && rows.length === 0 && (
        <p className="mt-6 text-sm text-muted-foreground">Belum ada data harga dasar. Tekan Tambah untuk mengisi.</p>
      )}

      {!query.isLoading && !query.isError && rows.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[840px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                <th className="w-10 px-3 py-2.5 text-center font-semibold">Pilih</th>
                <th className="px-3 py-2.5 font-semibold">Kategori</th>
                <th className="px-3 py-2.5 font-semibold">Item / Rincian</th>
                <th className="px-3 py-2.5 text-right font-semibold">Harga Dasar</th>
                <th className="px-3 py-2.5 font-semibold">Satuan</th>
                <th className="px-3 py-2.5 text-right font-semibold">Total ({pax} pax)</th>
                <th className="px-3 py-2.5 text-right font-semibold">Mark Up (+{markupPercent}%)</th>
                <th className="px-3 py-2.5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => {
                const showDetails = row.details && row.details.toLowerCase() !== row.item.toLowerCase();
                const isEditing = editingId === row.id;
                const isSelected = activeSet.has(row.id);
                const numericPrice = row.price === null ? null : Number(row.price);
                const subtotal = basePriceSubtotal(numericPrice, row.unit, pax, crew);
                const markedUp = applyMarkup(subtotal, markupPercent);
                const multiplierLabel = basePriceMultiplierLabel(row.unit, pax, crew);

                if (isEditing) {
                  return (
                    <tr key={row.id} className="bg-muted/20">
                      <td colSpan={8} className="p-3">
                        <div className="space-y-3">
                          <p className="text-sm font-semibold">
                            {row.category} · {row.item}
                            {showDetails ? ` — ${row.details}` : ''}
                          </p>
                          <div className="grid gap-3 sm:grid-cols-3">
                            <label className="block">
                              <span className="mb-1 block text-xs font-semibold text-muted-foreground">Harga dasar (Rp)</span>
                              <input type="number" inputMode="numeric" min={0} step="1" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} placeholder="Kosongkan jika belum ada" className="team-input" />
                            </label>
                            <label className="block">
                              <span className="mb-1 block text-xs font-semibold text-muted-foreground">Satuan</span>
                              <input value={editUnit} onChange={(e) => setEditUnit(e.target.value)} placeholder="mis. per pax, paket, per hari" className="team-input" />
                            </label>
                            <label className="block">
                              <span className="mb-1 block text-xs font-semibold text-muted-foreground">Catatan</span>
                              <input value={editNotes} onChange={(e) => setEditNotes(e.target.value)} className="team-input" />
                            </label>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" disabled={busy} onClick={() => saveEdit(row.id)}>
                              <Check className="size-4" />
                              Simpan
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                              <X className="size-4" />
                              Batal
                            </Button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={row.id} className={`align-top ${isSelected ? '' : 'opacity-50'}`}>
                    <td className="px-3 py-3 text-center">
                      <input type="checkbox" aria-label={`Sertakan ${row.item}`} checked={isSelected} onChange={() => toggleRow(row.id)} className="size-4 accent-primary" />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 font-medium text-muted-foreground">{row.category}</td>
                    <td className="px-3 py-3">
                      <p className="font-semibold text-foreground">{row.item}</p>
                      {showDetails && <p className="mt-0.5 text-xs text-muted-foreground">{row.details}</p>}
                      {row.notes && <p className="mt-0.5 text-xs text-muted-foreground">{row.notes}</p>}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right">
                      {numericPrice !== null ? (
                        <span className="font-medium">{teamCurrency(numericPrice)}</span>
                      ) : (
                        <span className="italic text-muted-foreground">Belum diisi</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">{row.unit || '—'}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-right">
                      {!isSelected ? (
                        <span className="text-xs italic text-muted-foreground">Tidak dihitung</span>
                      ) : subtotal !== null ? (
                        <div>
                          <p className="font-semibold text-foreground">{teamCurrency(subtotal)}</p>
                          {multiplierLabel && <p className="text-xs text-muted-foreground">{multiplierLabel}</p>}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right">
                      {!isSelected ? (
                        <span className="text-xs italic text-muted-foreground">—</span>
                      ) : markedUp !== null ? (
                        <span className="font-semibold text-primary">{teamCurrency(markedUp)}</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-right">
                      <div className="inline-flex items-center">
                        <Button size="icon" variant="ghost" aria-label={`Ubah ${row.item}`} onClick={() => startEdit(row)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button size="icon" variant="ghost" aria-label={`Hapus ${row.item}`} onClick={() => handleDelete(row.id)} className="text-muted-foreground">
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-border bg-muted/30 font-semibold">
                <td colSpan={5} className="px-3 py-3 text-right">
                  Total item terpilih ({pax} pax · TL {crew.people} orang × {crew.days} hari)
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-right">{teamCurrency(grandTotal)}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right text-primary">{teamCurrency(grandTotalMarkup)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}