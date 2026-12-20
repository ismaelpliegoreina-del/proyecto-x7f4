-- Fase 4: los comercios escriben sus propios datos (ofertas, última hora, horario, fidelización) y el cine su cartelera.
-- Todo se hace por funciones que comprueban quién es el dueño del comercio; las tablas siguen sin escritura directa.

alter table public.negocios
  add column tipo text not null default 'comercio' check (tipo in ('comercio','cine')),
  add column autopublica boolean not null default false;

alter table public.ofertas
  add column estado text not null default 'publicada' check (estado in ('pendiente','publicada','retirada')),
  add column created_at timestamptz not null default now();

drop policy ofertas_publico on public.ofertas;
create policy ofertas_publico on public.ofertas for select to anon, authenticated
  using (activa and estado = 'publicada' and exists (select 1 from public.negocios n where n.id = ofertas.negocio_id));
create policy ofertas_propio on public.ofertas for select to authenticated
  using (exists (select 1 from public.negocios n where n.id = ofertas.negocio_id and n.owner_id = (select auth.uid())));

create table public.ultima_hora (
  id uuid primary key default gen_random_uuid(),
  negocio_id text not null references public.negocios(id) on delete cascade,
  title text not null check (char_length(title) between 4 and 50),
  price text not null check (char_length(price) between 1 and 20),
  until timestamptz not null,
  created_at timestamptz not null default now(),
  retirada boolean not null default false
);
create index on public.ultima_hora (negocio_id, created_at desc);
alter table public.ultima_hora enable row level security;
create policy ultima_publico on public.ultima_hora for select to anon, authenticated
  using (not retirada and until > now() and exists (select 1 from public.negocios n where n.id = ultima_hora.negocio_id));
create policy ultima_propio on public.ultima_hora for select to authenticated
  using (exists (select 1 from public.negocios n where n.id = ultima_hora.negocio_id and n.owner_id = (select auth.uid())));
create policy admin_ultima on public.ultima_hora for all to authenticated using (public.is_admin()) with check (public.is_admin());

alter table public.peliculas add column negocio_id text references public.negocios(id) default 'cine';
insert into public.negocios (id,name,cat,kind,img,discount,about,days,hours,estado,tipo,orden)
  values ('cine','Cine Los Arcos','Otro','Cine','market',0,'Cartelera semanal del cine.','{}','[]'::jsonb,'activo','cine',99);

-- Comercio (o cine) del usuario con sesión
create or replace function public.mi_negocio(p_tipo text default 'comercio') returns text
language plpgsql stable security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid()); v_id text;
begin
  if v_uid is null then raise exception 'sin_sesion'; end if;
  select id into v_id from public.negocios where owner_id = v_uid and tipo = p_tipo limit 1;
  if v_id is null then raise exception 'sin_comercio'; end if;
  return v_id;
end $$;

-- Ofertas: pasan por revisión salvo que el comercio tenga autopublica
create or replace function public.proponer_oferta(p_title text, p_text text, p_until date) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_neg text := public.mi_negocio(); v_auto boolean; v_img text; v_id uuid; v_estado text;
  v_t text := btrim(coalesce(p_title, '')); v_x text := btrim(coalesce(p_text, ''));
begin
  if char_length(v_t) not between 4 and 80 then raise exception 'titulo_invalido'; end if;
  if char_length(v_x) > 200 then raise exception 'texto_largo'; end if;
  if p_until is null or p_until < current_date or p_until > current_date + 180 then raise exception 'fecha_invalida'; end if;
  if (select count(*) from public.ofertas where negocio_id = v_neg and estado in ('pendiente','publicada') and (until is null or until >= current_date)) >= 3
    then raise exception 'demasiadas_ofertas'; end if;
  select autopublica, img into v_auto, v_img from public.negocios where id = v_neg;
  v_estado := case when v_auto then 'publicada' else 'pendiente' end;
  insert into public.ofertas (negocio_id, title, text, until, img, estado) values (v_neg, v_t, nullif(v_x, ''), p_until, v_img, v_estado) returning id into v_id;
  return jsonb_build_object('id', v_id, 'estado', v_estado);
end $$;

create or replace function public.mis_ofertas() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_neg text := public.mi_negocio();
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'title', title, 'estado', estado, 'until', until) order by created_at desc)
    from public.ofertas where negocio_id = v_neg and estado in ('pendiente','publicada')), '[]'::jsonb);
end $$;

create or replace function public.retirar_oferta(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_neg text := public.mi_negocio();
begin
  update public.ofertas set estado = 'retirada', activa = false where id = p_id and negocio_id = v_neg;
  if not found then raise exception 'no_existe'; end if;
end $$;

-- Última hora: se publica al momento; máximo 3 al día (hora de Madrid), hasta 14 horas
create or replace function public.publicar_ultima_hora(p_title text, p_price text, p_hasta timestamptz) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_neg text := public.mi_negocio(); v_id uuid; v_t text := btrim(coalesce(p_title, '')); v_p text := btrim(coalesce(p_price, ''));
begin
  if char_length(v_t) not between 4 and 50 then raise exception 'titulo_invalido'; end if;
  if char_length(v_p) not between 1 and 20 then raise exception 'precio_invalido'; end if;
  if p_hasta is null or p_hasta < now() + interval '10 minutes' or p_hasta > now() + interval '14 hours' then raise exception 'hora_invalida'; end if;
  if (select count(*) from public.ultima_hora where negocio_id = v_neg
      and created_at >= (date_trunc('day', now() at time zone 'Europe/Madrid') at time zone 'Europe/Madrid')) >= 3
    then raise exception 'limite_diario'; end if;
  insert into public.ultima_hora (negocio_id, title, price, until) values (v_neg, v_t, v_p, p_hasta) returning id into v_id;
  return v_id;
end $$;

create or replace function public.mis_ultima_hora() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_neg text := public.mi_negocio();
begin
  return jsonb_build_object(
    'activas', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'title', title, 'price', price, 'until', until) order by until)
      from public.ultima_hora where negocio_id = v_neg and not retirada and until > now()), '[]'::jsonb),
    'hoy', (select count(*) from public.ultima_hora where negocio_id = v_neg
      and created_at >= (date_trunc('day', now() at time zone 'Europe/Madrid') at time zone 'Europe/Madrid')));
end $$;

create or replace function public.retirar_ultima_hora(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_neg text := public.mi_negocio();
begin
  update public.ultima_hora set retirada = true where id = p_id and negocio_id = v_neg;
  if not found then raise exception 'no_existe'; end if;
end $$;

-- Horario del comercio
create or replace function public.guardar_horario(p_days int[], p_hours jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v_neg text := public.mi_negocio(); r jsonb; a numeric; z numeric; prev numeric := 0;
begin
  if p_days is null or exists (select 1 from unnest(p_days) d where d not between 0 and 6)
    or cardinality(p_days) <> (select count(distinct d) from unnest(p_days) d) then raise exception 'dias_invalidos'; end if;
  if p_hours is null or jsonb_typeof(p_hours) <> 'array' or jsonb_array_length(p_hours) > 3 then raise exception 'horas_invalidas'; end if;
  if cardinality(p_days) > 0 and jsonb_array_length(p_hours) = 0 then raise exception 'horas_invalidas'; end if;
  for r in select * from jsonb_array_elements(p_hours) loop
    if jsonb_typeof(r) <> 'array' or jsonb_array_length(r) <> 2 or jsonb_typeof(r->0) <> 'number' or jsonb_typeof(r->1) <> 'number' then raise exception 'horas_invalidas'; end if;
    a := (r->>0)::numeric; z := (r->>1)::numeric;
    if a < prev or z > 24 or a >= z then raise exception 'horas_invalidas'; end if;
    prev := z;
  end loop;
  update public.negocios set days = p_days, hours = p_hours where id = v_neg;
end $$;

-- Configuración de sellos y regalo de cumpleaños (el efecto llega con el registro de socios)
create or replace function public.guardar_fidelizacion(p_sellos_n int, p_premio text, p_cumple text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_neg text := public.mi_negocio(); v_p text := nullif(btrim(coalesce(p_premio, '')), ''); v_c text := nullif(btrim(coalesce(p_cumple, '')), '');
begin
  if p_sellos_n is not null and (p_sellos_n not between 3 and 20 or v_p is null) then raise exception 'sellos_invalidos'; end if;
  if char_length(coalesce(v_p, '')) > 60 or char_length(coalesce(v_c, '')) > 60 then raise exception 'texto_largo'; end if;
  update public.negocios set sellos_n = p_sellos_n, sellos_premio = case when p_sellos_n is null then null else v_p end, cumple_regalo = v_c where id = v_neg;
end $$;

-- Cartelera del cine
create or replace function public.guardar_pelicula(p jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare v_neg text := public.mi_negocio('cine'); v_id text := nullif(btrim(coalesce(p->>'id', '')), ''); v_title text := btrim(coalesce(p->>'title', ''));
  v_genre text := btrim(coalesce(p->>'genre', '')); v_age text := btrim(coalesce(p->>'age', '')); v_about text := btrim(coalesce(p->>'about', ''));
  v_min int; v_times jsonb := '{}'::jsonb; v_arr jsonb; k int; h text; v_slug text;
begin
  if char_length(v_title) not between 2 and 60 then raise exception 'titulo_invalido'; end if;
  if char_length(v_genre) > 30 or char_length(v_age) > 30 or char_length(v_about) > 300 then raise exception 'texto_largo'; end if;
  begin v_min := (p->>'min')::int; exception when others then raise exception 'duracion_invalida'; end;
  if v_min is null or v_min not between 20 and 400 then raise exception 'duracion_invalida'; end if;
  if jsonb_typeof(p->'times') <> 'object' then raise exception 'horas_invalidas'; end if;
  for k in 0..6 loop
    v_arr := coalesce(p->'times'->(k::text), '[]'::jsonb);
    if jsonb_typeof(v_arr) <> 'array' or jsonb_array_length(v_arr) > 8 then raise exception 'horas_invalidas'; end if;
    for h in select jsonb_array_elements_text(v_arr) loop
      if h !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'horas_invalidas'; end if;
    end loop;
    if jsonb_array_length(v_arr) > 0 then
      v_times := v_times || jsonb_build_object(k::text, (select jsonb_agg(x order by x) from (select distinct jsonb_array_elements_text(v_arr) x) s));
    end if;
  end loop;
  if v_id is not null then
    update public.peliculas set title = v_title, genre = nullif(v_genre, ''), age = nullif(v_age, ''), min = v_min, about = nullif(v_about, ''), times = v_times, activa = true
      where id = v_id;
    if not found then raise exception 'no_existe'; end if;
    return v_id;
  end if;
  v_slug := left(btrim(regexp_replace(translate(lower(v_title), 'áéíóúüñàèìòù', 'aeiouunaeiou'), '[^a-z0-9]+', '-', 'g'), '-'), 40);
  if v_slug = '' then v_slug := 'peli'; end if;
  if exists (select 1 from public.peliculas where id = v_slug) then v_slug := v_slug || '-' || substr(md5(random()::text), 1, 4); end if;
  insert into public.peliculas (id, title, genre, age, min, about, times, activa, negocio_id)
    values (v_slug, v_title, nullif(v_genre, ''), nullif(v_age, ''), v_min, nullif(v_about, ''), v_times, true, v_neg);
  return v_slug;
end $$;

create or replace function public.retirar_pelicula(p_id text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_neg text := public.mi_negocio('cine');
begin
  update public.peliculas set activa = false where id = p_id;
  if not found then raise exception 'no_existe'; end if;
end $$;

-- Solo usuarios con sesión pueden llamar a estas funciones
do $$
declare f text;
begin
  foreach f in array array[
    'mi_negocio(text)','proponer_oferta(text,text,date)','mis_ofertas()','retirar_oferta(uuid)',
    'publicar_ultima_hora(text,text,timestamptz)','mis_ultima_hora()','retirar_ultima_hora(uuid)',
    'guardar_horario(int[],jsonb)','guardar_fidelizacion(int,text,text)','guardar_pelicula(jsonb)','retirar_pelicula(text)']
  loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
