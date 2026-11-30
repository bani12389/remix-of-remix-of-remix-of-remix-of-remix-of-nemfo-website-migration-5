CREATE TABLE public.team_client_packages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 120),
 client text NOT NULL CHECK (length(trim(client)) BETWEEN 1 AND 120),
 pax integer NOT NULL CHECK (pax BETWEEN 1 AND 2000),
 total numeric NOT NULL CHECK (total >= 0),
 facilities jsonb NOT NULL CHECK (jsonb_typeof(facilities) = 'array' AND jsonb_array_length(facilities) BETWEEN 1 AND 200),
 access_hash text NOT NULL UNIQUE CHECK (length(access_hash) = 64),
 active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_client_packages TO authenticated;
GRANT ALL ON public.team_client_packages TO service_role;
ALTER TABLE public.team_client_packages ENABLE ROW LEVEL SECURITY;
CREATE POLICY team_manage_client_packages ON public.team_client_packages FOR ALL TO authenticated USING (public.is_team_member()) WITH CHECK (public.is_team_member());
CREATE OR REPLACE FUNCTION public.open_team_client_package(code text)
RETURNS TABLE(id uuid, name text, client text, pax integer, total numeric, facilities jsonb)
LANGUAGE sql SECURITY DEFINER SET search_path = public
AS $$ SELECT p.id, p.name, p.client, p.pax, p.total, p.facilities FROM public.team_client_packages p WHERE p.active AND length(code) BETWEEN 8 AND 40 AND p.access_hash = encode(sha256(convert_to(trim(code), 'UTF8')), 'hex') LIMIT 1 $$;
REVOKE ALL ON FUNCTION public.open_team_client_package(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.open_team_client_package(text) TO anon, authenticated, service_role;