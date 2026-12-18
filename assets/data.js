// Datos de demostración. En el producto real vendrán del panel de cada comercio.
// days: 0 = domingo. hours: tramos [apertura, cierre] en horas decimales.
const WEEK = [1,2,3,4,5,6];
const BUSINESSES = [
  {id:'arriate', name:'Bar El Arriate', cat:'Comer y beber', kind:'Bar y desayunos', img:'bar', discount:5,
   about:'Desayunos desde primera hora, tapas de cuchara a mediodía y terraza.',
   days:[0,2,3,4,5,6], hours:[[7,16],[20,24]],
   offer:{title:'2x1 en tostadas', text:'Los martes de 8 a 11. No acumulable.', until:'2026-12-31', img:'toast'},
   stats:[38,412.5,152]},
  {id:'alacena', name:'La Alacena de Curra', cat:'Compras', kind:'Regalos y decoración', img:'regalos', discount:10,
   about:'Detalles para la casa, velas, cerámica y envoltorio de regalo sin coste.',
   days:WEEK, hours:[[10,13.5],[17,20.5]],
   offer:{title:'10 % en regalos de Navidad', text:'En toda la tienda, salvo artículos ya rebajados.', until:'2027-01-05', img:'regalos'},
   stats:[21,560,97]},
  {id:'olivos', name:'Horno Los Tres Olivos', cat:'Comer y beber', kind:'Panadería y dulces', img:'pan', discount:5,
   about:'Pan de masa lenta, bollería del día y mantecados en temporada.',
   days:[0,1,2,3,4,5,6], hours:[[7,14.5]],
   offer:{title:'Mantecados 3x2', text:'En las cajas surtidas de medio kilo.', until:'2026-12-24', img:'pan'},
   stats:[29,318,121]},
  {id:'azahar', name:'Floristería Azahar', cat:'Compras', kind:'Flores y plantas', img:'flores', discount:8,
   about:'Ramos por encargo, centros de mesa y plantas de interior.',
   days:WEEK, hours:[[9.5,14],[17,20.5]],
   offer:{title:'Centro de Navidad por 18 €', text:'Encárgalo con dos días de antelación.', until:'2026-12-24', img:'flores'},
   stats:[14,276,88]},
  {id:'compas', name:'Barbería El Compás', cat:'Servicios', kind:'Peluquería y barbería', img:'barberia', discount:10,
   about:'Corte y arreglo de barba con cita previa.',
   days:[2,3,4,5,6], hours:[[10,14],[16.5,21]],
   offer:null, stats:[17,221,64]},
  {id:'clavo', name:'Ferretería El Clavo', cat:'Servicios', kind:'Ferretería y llaves', img:'ferreteria', discount:5,
   about:'Copia de llaves, pintura, menaje y consejo para las chapuzas de casa.',
   days:WEEK, hours:[[9,14],[17,20]],
   offer:null, stats:[25,389,73]}
];
const EVENTS = [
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
