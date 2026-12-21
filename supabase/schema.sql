-- Marchena Market: esquema fase 1 (catálogo público + solicitudes de alta).
-- Todas las tablas tienen RLS. El público solo lee lo publicado; escribe únicamente por funciones con validación.

create table public.negocios (
  id text primary key,
  name text not null check (char_length(name) between 2 and 80),
  cat text not null check (cat in ('Comer y beber','Compras','Servicios','Otro')),
  kind text, img text,
  discount int not null default 0 check (discount between 0 and 50),
  about text check (char_length(about) <= 300),
  days int[] not null default '{}',
  hours jsonb not null default '[]',
  estado text not null default 'pendiente' check (estado in ('pendiente','activo','suspendido')),
  licencia_hasta date,
  owner_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create table public.ofertas (
  id uuid primary key default gen_random_uuid(),
  negocio_id text not null references public.negocios(id) on delete cascade,
  title text not null check (char_length(title) <= 80),
  text text check (char_length(text) <= 200),
  until date, img text,
  activa boolean not null default true
);
create table public.avisos (
  id uuid primary key default gen_random_uuid(),
  negocio_id text not null references public.negocios(id) on delete cascade,
  texto text not null check (char_length(texto) <= 80),
  created_at timestamptz not null default now()
);
create table public.eventos (
  id text primary key,
  date date not null, time text, title text not null, place text, type text, img text, price text, about text,
  publicado boolean not null default true
);
create table public.farmacias (id text primary key, name text not null, phone text);
create table public.guardias (fecha date primary key, farmacia_id text not null references public.farmacias(id));
create table public.peliculas (
  id text primary key, title text not null, genre text, age text, min int, about text,
  times jsonb not null default '{}', activa boolean not null default true
);
create table public.solicitudes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  datos jsonb not null,
  tel text not null,
  estado text not null default 'nueva' check (estado in ('nueva','contactada','aprobada','descartada'))
);
create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);

create index on public.ofertas (negocio_id);
create index on public.avisos (negocio_id, created_at desc);
create index on public.eventos (date);
create index on public.solicitudes (tel, created_at desc);
create index on public.negocios (owner_id);

alter table public.negocios enable row level security;
alter table public.ofertas enable row level security;
alter table public.avisos enable row level security;
alter table public.eventos enable row level security;
alter table public.farmacias enable row level security;
alter table public.guardias enable row level security;
alter table public.peliculas enable row level security;
alter table public.solicitudes enable row level security;
alter table public.admins enable row level security;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Lectura pública solo de lo publicado
create policy negocios_publico on public.negocios for select to anon, authenticated
  using (estado = 'activo' and (licencia_hasta is null or licencia_hasta >= current_date));
create policy ofertas_publico on public.ofertas for select to anon, authenticated
  using (activa and exists (select 1 from public.negocios n where n.id = negocio_id));
create policy avisos_publico on public.avisos for select to anon, authenticated
  using (exists (select 1 from public.negocios n where n.id = negocio_id));
create policy eventos_publico on public.eventos for select to anon, authenticated using (publicado);
create policy farmacias_publico on public.farmacias for select to anon, authenticated using (true);
create policy guardias_publico on public.guardias for select to anon, authenticated using (true);
create policy peliculas_publico on public.peliculas for select to anon, authenticated using (activa);

-- Administración completa solo para administradores
create policy admin_negocios on public.negocios for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_ofertas on public.ofertas for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_avisos on public.avisos for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_eventos on public.eventos for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_farmacias on public.farmacias for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_guardias on public.guardias for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_peliculas on public.peliculas for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_solicitudes on public.solicitudes for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_propio on public.admins for select to authenticated using (user_id = (select auth.uid()));

-- Solicitud de alta: única vía de escritura anónima, con validación y límite por teléfono
create function public.enviar_solicitud(p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_tel text := regexp_replace(coalesce(p->>'tel',''), '[^0-9]', '', 'g');
  v_nombre text := btrim(coalesce(p->>'name',''));
  v_quien text := btrim(coalesce(p->>'who',''));
  v_datos jsonb := '{}'::jsonb;
  k text; v_id uuid;
begin
  if v_tel ~ '^34[6-9][0-9]{8}$' then v_tel := substr(v_tel, 3); end if;
  if v_tel !~ '^[6-9][0-9]{8}$' then raise exception 'telefono_invalido'; end if;
  if char_length(v_nombre) not between 2 and 80 or char_length(v_quien) not between 2 and 80 then raise exception 'datos_invalidos'; end if;
  if (select count(*) from public.solicitudes s where s.tel = v_tel and s.created_at > now() - interval '1 hour') >= 3
     or (select count(*) from public.solicitudes s where s.created_at > now() - interval '1 hour') >= 60 then
    raise exception 'demasiadas_solicitudes';
  end if;
  foreach k in array array['name','cat','about','addr','hours','who','mail','disc','disc2','offer'] loop
    if p ? k and jsonb_typeof(p->k) = 'string' then v_datos := v_datos || jsonb_build_object(k, left(btrim(p->>k), 300)); end if;
  end loop;
  insert into public.solicitudes (datos, tel) values (v_datos, v_tel) returning id into v_id;
  return v_id;
end $$;
revoke all on function public.enviar_solicitud(jsonb) from public;
grant execute on function public.enviar_solicitud(jsonb) to anon, authenticated;

-- Fase 2: acceso de comercios y cupones reales (aplicada como migración "fase_2_acceso_comercios_y_cupones")
-- negocios.email_acceso: correo con el que entra el comercio; mi_comercio() lo vincula a su cuenta la primera vez.
-- cupones: el cliente los pide con conseguir_cupon(negocio, dispositivo); solo el dueño del comercio los canjea con canjear_cupon().

-- Fase 3 (comercios nuevos, dirección, palabras de búsqueda, sellos y regalo de cumpleaños):
-- ver supabase/fase3.sql
-- Fase 4 (escritura de comercios y cartelera): ver supabase/fase4.sql
-- Fase 5 (subcategorías): ver supabase/fase5.sql
-- Fase 6 (categorías planas): ver supabase/fase6.sql
