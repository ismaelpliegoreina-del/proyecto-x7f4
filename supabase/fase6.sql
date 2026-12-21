-- Fase 6: categorías planas (sustituyen a las subcategorías de la fase 5) y 4 comercios más
alter table public.negocios drop constraint negocios_cat_check;
alter table public.negocios drop column subcat;
update public.negocios set cat = case id
  when 'arriate' then 'Restaurantes y bares' when 'taberna' then 'Restaurantes y bares'
  when 'olivos' then 'Panaderías y pastelerías' when 'pasteleria' then 'Panaderías y pastelerías'
  when 'carniceria' then 'Alimentación' when 'fruteria' then 'Alimentación'
  when 'compas' then 'Salud y belleza' when 'peluqueria' then 'Salud y belleza' when 'optica' then 'Salud y belleza' when 'gimnasio' then 'Salud y belleza'
  when 'taller' then 'Servicios' else cat end
 where tipo='comercio';
alter table public.negocios add constraint negocios_cat_check check (cat in ('Restaurantes y bares','Panaderías y pastelerías','Alimentación','Salud y belleza','Compras','Servicios','Otro'));
-- Los 4 comercios nuevos (supermercado, restaurante, fontanería, electricista) están en assets/data.js
