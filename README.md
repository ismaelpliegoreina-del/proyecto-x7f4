# Marchena Market

Demostración de una app local para Marchena (Sevilla): farmacia de guardia, comercios, agenda, tarjeta de socio y panel para comerciantes.

## Qué incluye

- **Hoy:** farmacia de guardia nocturna con los próximos días, ofertas y planes.
- **Noticias:** titulares de Marchena Secreta, Diario Avanza y RTV Marchena con enlace a su web. Se actualizan solos cada hora (`scripts/noticias.mjs`). Los informativos de RTV Marchena se leen de su web y cada uno abre su artículo con el vídeo de YouTube.
- **Negocios:** buscador, filtros, abierto o cerrado según la hora, fichas con horario.
- **Agenda:** eventos, guardar y compartir.
- **Cine:** cartelera por día, sesiones, ficha de película y reserva simulada.
- **Tarjeta de socio:** código, ahorro, sellos y comercios adheridos.
- **Comercios:** cobro a socios con descuento, envío de ofertas y resumen.

Se puede instalar en el móvil desde el navegador y funciona sin conexión una vez visitada.

## Aviso

Negocios, ofertas, eventos, cine, películas, personas y cifras son inventados. El escaneo y los cobros son simulados.
La guardia de farmacia sale del calendario del Colegio de Farmacéuticos de Sevilla (17 a 31 de diciembre de 2026) y debe confirmarse antes de usar la app de verdad.

Fotografías de Unsplash. Tipografías Atkinson Hyperlegible y Bricolage Grotesque (SIL Open Font License).

## Verlo en local

    python3 -m http.server

y abrir http://localhost:8000
