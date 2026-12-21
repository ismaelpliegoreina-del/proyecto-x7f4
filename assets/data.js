// Datos de demostración. En el producto real vendrán del panel de cada comercio.
// days: 0 = domingo. hours: tramos [apertura, cierre] en horas decimales.
const WEEK = [1,2,3,4,5,6];
const BUSINESSES = [
  {id:'arriate', name:'Bar El Arriate', cat:'Comer y beber', sub:'Bares y tabernas', kind:'Bar y desayunos', img:'bar', discount:5, addr:'C/ Fuentes de Andalucía, 6',
   tags:'desayuno tostadas café tapas bar terraza cervecería copas',
   about:'Desayunos desde primera hora, tapas de cuchara a mediodía y terraza.',
   days:[0,2,3,4,5,6], hours:[[7,16],[20,24]],
   sellos:{n:10, premio:'Un desayuno gratis'}, cumple:'Un café con tostada',
   offer:{title:'2x1 en tostadas', text:'Los martes de 8 a 11. No acumulable.', until:'2026-12-31', img:'toast'},
   stats:[38,412.5,152]},
  {id:'alacena', name:'La Alacena de Curra', cat:'Compras', sub:'Regalos y flores', kind:'Regalos y decoración', img:'regalos', discount:10, addr:'C/ Méndez Núñez, 31',
   tags:'regalos decoración velas cerámica navidad casa',
   about:'Detalles para la casa, velas, cerámica y envoltorio de regalo sin coste.',
   days:WEEK, hours:[[10,13.5],[17,20.5]],
   sellos:null, cumple:null,
   offer:{title:'10 % en regalos de Navidad', text:'En toda la tienda, salvo artículos ya rebajados.', until:'2027-01-05', img:'regalos'},
   stats:[21,560,97]},
  {id:'olivos', name:'Horno Los Tres Olivos', cat:'Comer y beber', sub:'Panadería y dulces', kind:'Panadería y dulces', img:'pan', discount:5, addr:'C/ Virgen del Carmen, 12',
   tags:'pan bollería mantecados dulces horno panadería panaderia bizcochos',
   about:'Pan de masa lenta, bollería del día y mantecados en temporada.',
   days:[0,1,2,3,4,5,6], hours:[[7,14.5]],
   sellos:{n:8, premio:'Una caja de mantecados'}, cumple:'Un dulce de la casa',
   offer:{title:'Mantecados 3x2', text:'En las cajas surtidas de medio kilo.', until:'2026-12-24', img:'pan'},
   stats:[29,318,121]},
  {id:'azahar', name:'Floristería Azahar', cat:'Compras', sub:'Regalos y flores', kind:'Flores y plantas', img:'flores', discount:8, addr:'Plaza de Andalucía, 3',
   tags:'flores ramos plantas centros de mesa floristería ramo flor',
   about:'Ramos por encargo, centros de mesa y plantas de interior.',
   days:WEEK, hours:[[9.5,14],[17,20.5]],
   sellos:null, cumple:'Una flor de regalo',
   offer:{title:'Centro de Navidad por 18 €', text:'Encárgalo con dos días de antelación.', until:'2026-12-24', img:'flores'},
   stats:[14,276,88]},
  {id:'compas', name:'Barbería El Compás', cat:'Servicios', sub:'Belleza', kind:'Peluquería y barbería', img:'barberia', discount:10, addr:'C/ San Sebastián, 17',
   tags:'barba corte pelo barbero barbería afeitado',
   about:'Corte y arreglo de barba con cita previa.',
   days:[2,3,4,5,6], hours:[[10,14],[16.5,21]],
   sellos:{n:6, premio:'Un corte gratis'}, cumple:null,
   offer:null, stats:[17,221,64]},
  {id:'clavo', name:'Ferretería El Clavo', cat:'Compras', sub:'Hogar y bricolaje', kind:'Ferretería y llaves', img:'ferreteria', discount:5, addr:'Ctra. de Carmona, 9',
   tags:'llaves pintura herramientas bricolaje menaje ferretería cerrajería tornillos bombillas',
   about:'Copia de llaves, pintura, menaje y consejo para las chapuzas de casa.',
   days:WEEK, hours:[[9,14],[17,20]],
   sellos:null, cumple:null,
   offer:null, stats:[25,389,73]},
  {id:'taberna', name:'Taberna Los Cuatro Vientos', cat:'Comer y beber', sub:'Bares y tabernas', kind:'Taberna y raciones', img:'bar', discount:5, addr:'C/ Señor de la Humildad, 21',
   tags:'tapas raciones cerveza vino croquetas taberna',
   about:'Cocina casera de siempre: croquetas, carrillada y vino de la tierra.',
   days:[2,3,4,5,6,0], hours:[[12,16.5],[20,24]],
   sellos:{n:8, premio:'Una tapa a elegir'}, cumple:null,
   offer:{title:'Tapa y caña a 2,50 €', text:'De martes a jueves hasta las 16:00.', until:'2026-12-31', img:'bar'},
   stats:[33,498,131]},
  {id:'pasteleria', name:'Pastelería Dulce Alcazaba', cat:'Comer y beber', sub:'Panadería y dulces', kind:'Pastelería y roscones', img:'pasteleria', discount:5, addr:'C/ Doctor Alejandro Arcenegui Avecilla, 14',
   tags:'tartas pasteles roscón dulces bollería cumpleaños',
   about:'Tartas por encargo, pastas artesanas y los roscones de Reyes de cada año.',
   days:[0,2,3,4,5,6], hours:[[8.5,14],[17,20.5]],
   sellos:{n:10, premio:'Una tarta pequeña'}, cumple:'Una pasta artesana',
   offer:{title:'Roscón de Reyes: reserva con 10 % menos', text:'Reserva hasta el 30 de diciembre y recógelo el 5 de enero.', until:'2026-12-30', img:'pasteleria'},
   stats:[26,372,109]},
  {id:'carniceria', name:'Carnicería Hermanos Rueda', cat:'Compras', sub:'Alimentación', kind:'Carnicería y charcutería', img:'carniceria', discount:5, addr:'C/ Licenciado Luis Camacho, 5',
   tags:'carne embutidos jamón pollo cerdo chacinas carnicería carnicero salchichas',
   about:'Carne de la sierra, embutidos caseros y encargos para celebraciones.',
   days:[1,2,3,4,5,6], hours:[[8.5,14],[17.5,20]],
   sellos:null, cumple:null,
   offer:{title:'Lote de Navidad con paleta ibérica', text:'Encárgalo antes del 22 de diciembre.', until:'2026-12-22', img:'carniceria'},
   stats:[31,646,118]},
  {id:'fruteria', name:'Frutería La Huerta de Pilar', cat:'Compras', sub:'Alimentación', kind:'Fruta y verdura', img:'fruteria', discount:5, addr:'C/ Sagrado Corazón de Jesús, 16',
   tags:'fruta verdura hortalizas naranjas ensalada frutería verduras',
   about:'Fruta y verdura de temporada, de la vega y de la campiña.',
   days:[1,2,3,4,5,6], hours:[[8.5,14],[17.5,20]],
   sellos:{n:10, premio:'Una cesta de fruta de temporada'}, cumple:null,
   offer:{title:'Cesta de fruta de Navidad por 15 €', text:'Para regalo, con lazo. Encárgala con un día de antelación.', until:'2026-12-24', img:'fruteria'},
   stats:[22,281,84]},
  {id:'peluqueria', name:'Peluquería Estilo Lola', cat:'Servicios', sub:'Belleza', kind:'Peluquería', img:'peluqueria', discount:10, addr:'C/ Virgen de las Virtudes, 9',
   tags:'pelo corte tinte peinado mujer peluquería',
   about:'Corte, color y peinados de fiesta. Cita previa por teléfono.',
   days:[2,3,4,5,6], hours:[[9.5,14],[16.5,20]],
   sellos:{n:8, premio:'Un lavado y secado'}, cumple:'Un tratamiento de brillo',
   offer:null, stats:[19,342,71]},
  {id:'libreria', name:'Librería Papel y Tinta', cat:'Compras', sub:'Libros y papelería', kind:'Libros y papelería', img:'libreria', discount:5, addr:'C/ Cristóbal de Morales, 3',
   tags:'libros papelería material escolar regalos lectura cuentos',
   about:'Libros nuevos, material escolar y un rincón de cuentos para los pequeños.',
   days:[1,2,3,4,5,6], hours:[[9.5,14],[17,20.5]],
   sellos:null, cumple:'Un 10 % extra en un libro a tu elección',
   offer:{title:'Cuentos infantiles al 15 % para Reyes', text:'En la sección infantil, hasta el 5 de enero.', until:'2027-01-05', img:'libreria'},
   stats:[18,305,77]},
  {id:'zapateria', name:'Zapatería Paso Largo', cat:'Compras', sub:'Moda y calzado', kind:'Calzado', img:'zapateria', discount:8, addr:'C/ Manuel Rojas Marcos, 40',
   tags:'zapatos calzado deportivas botas zapatería sandalias zapatillas',
   about:'Calzado de vestir y diario para toda la familia, con arreglos en el momento.',
   days:[1,2,3,4,5,6], hours:[[10,14],[17,20.5]],
   sellos:null, cumple:null,
   offer:{title:'Segundo par a mitad de precio', text:'En calzado de invierno. Se aplica al de menor precio.', until:'2027-01-06', img:'zapateria'},
   stats:[16,478,66]},
  {id:'optica', name:'Óptica Mirada Clara', cat:'Servicios', sub:'Salud y deporte', kind:'Óptica y audición', img:'optica', discount:10, addr:'C/ Antonio Machado, 11',
   tags:'gafas lentillas vista graduación óptica optica oculista audífonos audición',
   about:'Revisión de vista, gafas graduadas y lentes de contacto con ajuste.',
   days:[1,2,3,4,5], hours:[[10,14],[17,20]],
   sellos:null, cumple:null,
   offer:{title:'Revisión de vista gratuita', text:'Con cita previa y sin compromiso de compra.', until:'2027-01-31', img:'optica'},
   stats:[12,624,58]},
  {id:'gimnasio', name:'Gimnasio Fuerza Campiña', cat:'Servicios', sub:'Salud y deporte', kind:'Gimnasio y clases', img:'gimnasio', discount:10, addr:'Av. Maestro Santos Ruano, 22',
   tags:'gym deporte entrenar musculación clases fitness gimnasio pilates yoga spinning',
   about:'Sala de musculación, clases dirigidas y entrenador personal.',
   days:[1,2,3,4,5,6], hours:[[7,14],[16,22]],
   sellos:null, cumple:'Una clase de prueba para un amigo',
   offer:{title:'Matrícula gratis en enero', text:'Para nuevos socios del gimnasio. Cuota mensual aparte.', until:'2027-01-31', img:'gimnasio'},
   stats:[27,540,103]},
  {id:'taller', name:'Taller Los Hermanos Vela', cat:'Servicios', sub:'Motor', kind:'Mecánica y neumáticos', img:'taller', discount:5, addr:'Ctra. de Carmona, 31',
   tags:'coche mecánica neumáticos itv aceite frenos taller mecánico ruedas revisión coches',
   about:'Mecánica general, cambio de aceite, frenos y neumáticos.',
   days:[1,2,3,4,5], hours:[[8,14],[16,19.5]],
   sellos:null, cumple:null,
   offer:{title:'Revisión pre-ITV gratis', text:'Con el cambio de aceite y filtros.', until:'2027-03-31', img:'taller'},
   stats:[20,712,69]}
];
// Ofertas de última hora de ejemplo: duran unas horas y se renuevan cada vez que se abre la demostración.
const FLASH_SEED = [
  {biz:'olivos', title:'Bollería del día a mitad de precio', price:'-50 %', hours:2},
  {biz:'taberna', title:'Croquetas caseras', price:'2 € la ración', hours:3},
  {biz:'fruteria', title:'Naranjas de la vega, 3 kilos', price:'3 €', hours:4},
  {biz:'pasteleria', title:'Pasteles del día, 2x1', price:'2x1', hours:1.5}
];
// Banners de publicidad de los propios comercios (ejemplo). Formato grande (portada) y formato fino (franja).
// Categorías y subcategorías de los comercios
const SUBCATS = {
  'Comer y beber': ['Bares y tabernas','Panadería y dulces'],
  'Compras': ['Alimentación','Regalos y flores','Moda y calzado','Libros y papelería','Hogar y bricolaje'],
  'Servicios': ['Belleza','Salud y deporte','Motor']
};
const BANNERS = [
  {biz:'olivos', img:'pan', title:'Roscón de Reyes por encargo', sub:'Reserva antes del 30 de diciembre', cta:'Ver el horno', slot:'big'},
  {biz:'optica', img:'optica', title:'Revisión de la vista gratis', sub:'Este mes, sin cita para socios', cta:'Ver la óptica', slot:'big'},
  {biz:'gimnasio', img:'gimnasio', title:'Propósito de año nuevo', sub:'Matrícula gratis hasta el 15 de enero', cta:'Ver el gimnasio', slot:'big'},
  {biz:'azahar', img:'flores', title:'Centros de mesa para Nochevieja', sub:'Encárgalos hasta el 29', cta:'Ver floristería', slot:'slim'},
  {biz:'libreria', img:'libreria', title:'Libros para los Reyes Magos', sub:'Envoltorio de regalo incluido', cta:'Ver librería', slot:'slim'}
];
const EVENTS = [
  {id:'noche-flamenca', date:'2026-12-20', time:'23:30', title:'Noche flamenca de Navidad', place:'Patio de El Arriate', type:'Música', img:'guitar', price:'Entrada libre',
   about:'Cante y guitarra para cerrar el domingo. Evento de prueba para la demostración.'},
  {id:'zambomba', date:'2026-12-19', time:'21:00', title:'Zambomba flamenca', place:'Patio de El Arriate', type:'Música', img:'guitar', price:'Entrada libre',
   about:'Villancicos flamencos alrededor de la candela. Pestiños y anís para quien se anime a cantar.'},
  {id:'mercado', date:'2026-12-20', time:'11:00', title:'Mercado navideño', place:'Plaza del pueblo', type:'Mercado', img:'market', price:'Entrada libre',
   about:'Puestos de artesanía y dulces de los comercios adheridos, con actividades para niños.'},
  {id:'taller', date:'2026-12-22', time:'18:00', title:'Taller de centros navideños', place:'Floristería Azahar', type:'Talleres', img:'flores', price:'12 € con material',
   about:'Aprende a montar tu propio centro de mesa. Plazas limitadas a diez personas.'},
  {id:'cata', date:'2026-12-23', time:'19:30', title:'Cata de mantecados', place:'Horno Los Tres Olivos', type:'Comer', img:'pan', price:'5 €, gratis para socios',
   about:'Seis variedades recién hechas y la explicación de quien las amasa.'}
];
// Farmacia de guardia nocturna (22:00 a 9:30), 17 a 31 de diciembre de 2026.
// Fuente: calendario del 4.º trimestre del Colegio de Farmacéuticos de Sevilla.
const PHARMACIES = {
  mn:['Méndez Núñez, 55','954844128'], ef:['Eduardo Ferreras, 7','954843036'], mr:['Manuel Rojas Marcos, 36','954844248'],
  am:['Antonio Machado, 26','954843083'], sp:['San Pedro, 27','954843967'], ss:['San Sebastián, 29','954843059'],
  sr:['Av. Maestro Santos Ruano, 47','954843025']
};
const GUARDS = {17:'ef',18:'mn',19:'am',20:'sp',21:'ss',22:'sr',23:'ef',24:'mn',25:'am',26:'sp',27:'mr',28:'sr',29:'ef',30:'mn',31:'am'};
// Cartelera inventada. Las sesiones van por día de la semana (0 = domingo).
const CINEMA = {name:'Cine Los Arcos', note:'Socios: 1 € menos en cada entrada.', price:6};
const FILMS = [
  {id:'faro', title:'El faro de invierno', genre:'Drama', age:'+12', min:108, about:'Una farera a punto de jubilarse recibe la visita del hijo al que no ve desde hace años.',
   times:{0:['18:00','20:30'],1:['19:00'],2:['19:00'],3:['19:00','21:30'],4:['19:00','21:30'],5:['18:30','21:00'],6:['18:30','21:00']}},
  {id:'burro', title:'Canela y el camino', genre:'Animación', age:'Todos los públicos', min:86, about:'Una burra cabezota cruza la campiña para llegar a tiempo a la feria.',
   times:{0:['12:00','16:30'],4:['17:00'],5:['17:00'],6:['12:00','16:30']}},
  {id:'carta', title:'La última carta de Reyes', genre:'Comedia familiar', age:'Todos los públicos', min:97, about:'El cartero de un pueblo pierde una saca llena de cartas a dos semanas del 6 de enero.',
   times:{0:['17:00','19:15'],2:['17:30'],3:['17:30'],4:['18:00','20:15'],5:['17:45','20:00'],6:['17:00','19:15']}},
  {id:'orbita', title:'Órbita cero', genre:'Ciencia ficción', age:'+12', min:124, about:'La tripulación de una estación abandonada descubre que alguien sigue contestando desde tierra.',
   times:{0:['22:00'],4:['22:15'],5:['22:45'],6:['22:45']}}
];

// Dónde llegan las solicitudes de alta. Número con prefijo y sin +, por ejemplo '34600123456'. Si se deja vacío, la persona comparte o copia el texto.
const CONTACTO = {whatsapp:'', email:''};
