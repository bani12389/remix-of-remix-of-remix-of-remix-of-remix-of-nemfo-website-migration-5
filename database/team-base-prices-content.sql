-- Safe built-in price data only; no credentials, user identities or private files.
-- Restore after remix via the database tool. Never overwrite existing prices.
INSERT INTO public.team_base_prices (sort_order, category, item, details, price, unit, notes)
SELECT v.* FROM (VALUES
  (1, 'Transportasi', 'Bus', 'Bus biasa', NULL::numeric, '', 'Pilihan jenis bus; harga belum dicantumkan.'),
  (2, 'Transportasi', 'Bus', 'Bus dengan legrest', NULL::numeric, '', 'Pilihan jenis bus; harga belum dicantumkan.'),
  (3, 'Akomodasi', 'Hotel', 'Sabda Alam', NULL::numeric, '', 'Pilihan hotel; harga belum dicantumkan.'),
  (4, 'Akomodasi', 'Hotel', 'Cahaya Villa', NULL::numeric, '', 'Pilihan hotel; harga belum dicantumkan.'),
  (5, 'Aktivitas', 'Rafting', 'Rafting', 250000, 'per pax', ''),
  (6, 'Aktivitas', 'Jeep', 'Gunung Guntur (Guntur)', 150000, 'per pax', ''),
  (7, 'Aktivitas', 'Fun Game', 'Fun game', 40000, 'per orang', ''),
  (8, 'Dokumentasi', 'Dokumentasi', 'Dokumentasi kegiatan', 5000000, 'paket', ''),
  (9, 'Gala Dinner', 'Dekorasi', 'Dekorasi gala dinner', NULL::numeric, '', 'Harga belum dicantumkan.'),
  (10, 'Gala Dinner', 'MC', 'MC gala dinner', 500000, 'per MC', ''),
  (11, 'Gala Dinner', 'Band', 'Band', 6000000, 'paket', ''),
  (12, 'Gala Dinner', 'Bajidor Etnik', 'Penari (5 orang), Terompet, Kecapi, Kendang, Perkusi, Kentrung, Juru kawih (2 orang), MC (1 orang)', 6000000, 'paket', 'Bagian dari penampilan Bajidor Etnik.'),
  (13, 'Gala Dinner', 'Dangdut', 'Penyanyi (4 orang), MC (1 orang), Organ, Kendang, Kentrung, Gobras, Terompet', 6000000, 'paket', 'Bagian dari penampilan dangdut.'),
  (14, 'Hiburan', 'Akustik', 'Penampilan akustik', 3000000, 'paket', ''),
  (15, 'Operasional', 'TL', 'Tour leader (gaji per orang per hari)', 250000, 'per orang per hari', 'Dihitung: jumlah tour leader × hari kerja × harga per orang per hari.')
) AS v(sort_order, category, item, details, price, unit, notes)
WHERE NOT EXISTS (
  SELECT 1 FROM public.team_base_prices p
  WHERE p.category = v.category AND p.item = v.item AND p.details = v.details
);