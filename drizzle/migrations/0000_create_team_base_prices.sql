CREATE TABLE public.team_base_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sort_order INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL,
  item TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  price NUMERIC(14, 0),
  unit TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT team_base_prices_price_non_negative CHECK (price IS NULL OR price >= 0)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_base_prices TO authenticated;
GRANT ALL ON public.team_base_prices TO service_role;

ALTER TABLE public.team_base_prices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active team members manage base prices"
  ON public.team_base_prices
  FOR ALL
  TO authenticated
  USING (public.is_team_member())
  WITH CHECK (public.is_team_member());

INSERT INTO public.team_base_prices (sort_order, category, item, details, price, unit, notes) VALUES
  (1, 'Transportasi', 'Bus', 'Bus biasa', NULL, '', 'Pilihan jenis bus; harga belum dicantumkan.'),
  (2, 'Transportasi', 'Bus', 'Bus dengan legrest', NULL, '', 'Pilihan jenis bus; harga belum dicantumkan.'),
  (3, 'Akomodasi', 'Hotel', 'Sabda Alam', NULL, '', 'Pilihan hotel; harga belum dicantumkan.'),
  (4, 'Akomodasi', 'Hotel', 'Cahaya Villa', NULL, '', 'Pilihan hotel; harga belum dicantumkan.'),
  (5, 'Aktivitas', 'Rafting', 'Rafting', 250000, 'per pax', ''),
  (6, 'Aktivitas', 'Jeep', 'Gunung Guntur (Guntur)', 150000, 'per pax', ''),
  (7, 'Aktivitas', 'Fun Game', 'Fun game', 40000, 'per orang', ''),
  (8, 'Dokumentasi', 'Dokumentasi', 'Dokumentasi kegiatan', 5000000, 'paket', ''),
  (9, 'Gala Dinner', 'Dekorasi', 'Dekorasi gala dinner', NULL, '', 'Harga belum dicantumkan.'),
  (10, 'Gala Dinner', 'MC', 'MC gala dinner', 500000, '', ''),
  (11, 'Gala Dinner', 'Band', 'Band', 6000000, 'paket', ''),
  (12, 'Gala Dinner', 'Bajidor Etnik', 'Penari (5 orang), Terompet, Kecapi, Kendang, Perkusi, Kentrung, Juru kawih (2 orang), MC (1 orang)', 6000000, 'paket', 'Bagian dari penampilan Bajidor Etnik.'),
  (13, 'Gala Dinner', 'Dangdut', 'Penyanyi (4 orang), MC (1 orang), Organ, Kendang, Kentrung, Gobras, Terompet', 6000000, 'paket', 'Bagian dari penampilan dangdut.'),
  (14, 'Hiburan', 'Akustik', 'Penampilan akustik', 3000000, 'paket', ''),
  (15, 'Operasional', 'TL', 'TL', 250000, 'per hari', '');