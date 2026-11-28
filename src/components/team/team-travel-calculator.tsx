import { useMemo, useState } from "react";
import { Calculator, Check, Plus, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JEEP_MARKUP, formatRupiah, jeepGarut, jeepSellPrice } from "@/data/jeep-garut";
import { jeepTeamCost } from "@/lib/jeep-team-cost";

export default function TeamTravelCalculator() {
  const [trip, setTrip] = useState(jeepGarut.trips.find((item) => item.recommended)?.name ?? jeepGarut.trips[0]?.name ?? "");
  const [people, setPeople] = useState("3");
  const [addons, setAddons] = useState<string[]>([]);
  const result = useMemo(() => jeepTeamCost({ trip, people: Number(people), addons }), [trip, people, addons]);
  const toggleAddon = (name: string) => setAddons((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);

  return <section className="mt-4">
    <div className="flex items-start gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Calculator className="size-5" /></span>
      <div><h2 className="text-xl font-semibold">Kalkulator Tour & Travel</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Hitung modal vendor, harga jual, dan margin kotor. Rincian ini hanya untuk tim, bukan halaman publik.</p></div>
    </div>

    <div className="mt-5 grid gap-3 sm:grid-cols-3">
      <div className="rounded-lg border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Modal vendor</p><p className="mt-1 text-lg font-bold">{formatRupiah(result.vendorTotal)}</p></div>
      <div className="rounded-lg border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Tagihan klien</p><p className="mt-1 text-lg font-bold text-primary">{formatRupiah(result.sellTotal)}</p></div>
      <div className="rounded-lg border border-primary/30 bg-primary/5 p-4"><p className="flex items-center gap-1 text-xs text-muted-foreground"><TrendingUp className="size-3.5" />Margin kotor</p><p className="mt-1 text-lg font-bold text-primary">{formatRupiah(result.margin)}</p><p className="mt-0.5 text-xs text-muted-foreground">{result.marginPercent.toLocaleString("id-ID", { maximumFractionDigits: 1 })}% dari tagihan</p></div>
    </div>

    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <label className="block"><span className="mb-2 block text-sm font-semibold">Rute jeep</span><select className="team-input" value={trip} onChange={(event) => setTrip(event.target.value)}>{jeepGarut.trips.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
      <label className="block"><span className="mb-2 block text-sm font-semibold">Jumlah peserta</span><input className="team-input" type="number" min={3} max={500} value={people} onChange={(event) => setPeople(event.target.value)} /></label>
    </div>

    <fieldset className="mt-5"><legend className="text-sm font-semibold">Tambahan</legend><p className="mt-1 text-xs text-muted-foreground">Pilih sesuai kebutuhan klien. Tambahan per orang mengikuti jumlah peserta.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">{jeepGarut.addons.map((item) => {
        const selected = addons.includes(item.name);
        return <button type="button" key={item.name} aria-pressed={selected} onClick={() => toggleAddon(item.name)} className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition ${selected ? "border-primary bg-primary/10" : "border-border bg-background hover:border-primary/40"}`}>
          <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"}`}>{selected ? <Check className="size-3" /> : <Plus className="size-3" />}</span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{item.name}</span><span className="mt-0.5 block text-xs text-muted-foreground">Modal {formatRupiah(item.vendor)} → jual {formatRupiah(jeepSellPrice(item.vendor))}{item.perPerson ? "/orang" : ""}</span></span>
        </button>;
      })}</div>
    </fieldset>

    <div className="mt-5 rounded-lg border border-border bg-card p-4">
      <h3 className="text-sm font-semibold">Rincian perhitungan</h3>
      {result.route ? <ul className="mt-3 divide-y divide-border text-sm">
        <li className="flex items-start justify-between gap-3 py-2"><span>{result.route.name} × {result.participantCount}</span><span className="shrink-0 font-semibold">{formatRupiah(jeepSellPrice(result.route.vendor) * result.participantCount)}</span></li>
        {result.selectedAddons.map((item) => <li key={item.name} className="flex items-start justify-between gap-3 py-2"><span>{item.name}{item.perPerson ? ` × ${result.participantCount}` : " × 1"}</span><span className="shrink-0 font-semibold">{formatRupiah(jeepSellPrice(item.vendor) * (item.perPerson ? result.participantCount : 1))}</span></li>)}
      </ul> : <p className="mt-3 text-sm text-muted-foreground">Isi jumlah peserta untuk melihat perhitungan.</p>}
      <p className="mt-3 border-t border-border pt-3 text-xs leading-5 text-muted-foreground">Harga jual = modal vendor + {JEEP_MARKUP * 100}%, dibulatkan ke atas ke kelipatan Rp 5.000. Margin belum termasuk biaya operasional lain.</p>
    </div>

    <details className="mt-4 rounded-lg border border-border p-4"><summary className="cursor-pointer text-sm font-semibold">Daftar modal dan harga jual semua rute</summary><ul className="mt-3 divide-y divide-border">{jeepGarut.trips.map((item) => <li key={item.name} className="grid gap-1 py-3 text-sm sm:grid-cols-[1fr_auto] sm:items-center"><span className="font-medium">{item.name}</span><span className="text-xs text-muted-foreground">Modal {formatRupiah(item.vendor)} → <b className="text-primary">Jual {formatRupiah(jeepSellPrice(item.vendor))}/orang</b></span></li>)}</ul></details>
    {addons.length > 0 && <Button type="button" variant="ghost" size="sm" className="mt-3" onClick={() => setAddons([])}>Hapus semua tambahan</Button>}
  </section>;
}
