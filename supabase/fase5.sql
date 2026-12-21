-- Fase 5: subcategorías de los comercios
alter table public.negocios add column subcat text check (subcat is null or char_length(subcat) <= 40);
update public.negocios set cat='Compras' where id='clavo';
update public.negocios n set subcat = v.s from (values
 ('arriate','Bares y tabernas'),('taberna','Bares y tabernas'),
 ('olivos','Panadería y dulces'),('pasteleria','Panadería y dulces'),
 ('carniceria','Alimentación'),('fruteria','Alimentación'),
 ('alacena','Regalos y flores'),('azahar','Regalos y flores'),
 ('zapateria','Moda y calzado'),('libreria','Libros y papelería'),('clavo','Hogar y bricolaje'),
 ('compas','Belleza'),('peluqueria','Belleza'),
 ('optica','Salud y deporte'),('gimnasio','Salud y deporte'),('taller','Motor')
) as v(id,s) where n.id=v.id;
