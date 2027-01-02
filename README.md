# Devops Chiken

Juego de pixel art de 16 bits, en español, para teléfono y computador.

Creas tu personaje, eliges la dificultad, eliges con quién subir al turno, sales atrasado a las 6:15 y tienes hasta las 6:30 para llegar a la oficina, resuelves cómo meter la mayor cantidad de cajas en la camioneta y subes por ciudad, campo y montaña mientras amanece.

En la pista corres contra el fantasma de tu mejor pasada, esquivar y derrapar seguido multiplica las monedas, hay atajos con rocas y un taller donde las monedas compran mejoras que no se pierden.

Todos los nombres de calles, barrios y lugares son inventados.

## Correrlo

Se publica con GitHub Pages desde `main`, carpeta raíz: https://hstockeb.github.io/devops-chiken/

Es un sitio estático, sin instalación ni compilación:

```sh
npx http-server .
```

## Archivos

| Archivo | Qué tiene |
|---|---|
| `index.html` | Pantallas, botones y estilos |
| `creador.js` | Creador de personaje y elección de compañero |
| `mapa.js` | Mapa de etapas con relieve |
| `carga.js` | Rompecabezas para cargar la camioneta |
| `mini.js` | Lista de tareas y cuatro minijuegos del turno |
| `bano.js` | Minijuego del baño: pantalla de plataformas con escaleras, rollos y el señor del aseo |
| `intro.js` | Telón, gags y título |
| `trazado.js` | Curvas, pendientes y densidad de casas de las dos rutas, a otra escala |
| `gpu.js` | El suelo de la pista, con sus luces y charcos, dibujado en la tarjeta gráfica (WebGL2) |
| `pista.js` | Rutas, obstáculos, física del auto, fantasma, clima y pista en perspectiva |
| `juego.js` | Etapas, controles y puntaje |
| `muneco.js` | Personajes y animales esculpidos con volumen: elipsoides y cápsulas, una sola luz y rampas de cinco tonos |
| `arte.js` | Vehículos, edificios y objetos, convertidos a pixeles al cargar |
| `musica.js` | Nueve temas originales, escritos nota por nota |
| `musica/` | Los mismos temas ya grabados por `musica.js`, para que suenen al instante |
| `sw.js`, `manifest.webmanifest`, `iconos/` | Para instalarlo en el teléfono y jugar sin internet |
| `fuentes/` | Baloo 2, Pixelify Sans y Press Start 2P, con licencia SIL Open Font |
| `pruebas/` | Pruebas automáticas con Playwright |

Al publicar hay que subir el número `?v=N` en `index.html`: con eso cada teléfono recibe la versión nueva.

## Pruebas

```sh
npm install
npx playwright install chromium
npm test
```

Al llegar hay cinco tareas de turno: clasificar tickets, cerrarlos antes del SLA, seguir fibras, ordenar la bodega y subir hasta el baño del último piso. También se pueden practicar desde el título.

## Datos de las rutas

La forma de las rutas se convirtió una sola vez desde datos abiertos. El juego guarda solo curvas y pendientes, sin coordenadas, y no consulta mapas al jugar. La subida une cinco trozos de un camino mucho más largo.

- Calles y casas: © OpenStreetMap contributors, bajo [ODbL](https://www.openstreetmap.org/copyright), mediante Overture Maps Foundation.
- Alturas: Terrain Tiles de Mapzen, con SRTM y GMTED2010 de USGS y ETOPO1 de NOAA.
