# Devops Chiken

Juego de pixel art de 16 bits, en español, para teléfono y computador.

Creas tu personaje, eliges la dificultad, eliges con quién subir al turno, sales atrasado a las 6:15 y tienes hasta las 6:30 para llegar a la oficina, resuelves cómo meter la mayor cantidad de cajas en la camioneta y subes por ciudad, campo y montaña mientras amanece.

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
| `carga.js` | Rompecabezas para cargar la camioneta |
| `intro.js` | Telón, gags y título |
| `pista.js` | Rutas, obstáculos, física del auto y pista en perspectiva |
| `juego.js` | Etapas, controles y puntaje |
| `muneco.js` | Personajes y animales esculpidos con volumen: elipsoides y cápsulas, una sola luz y rampas de cinco tonos |
| `arte.js` | Vehículos, edificios y objetos, convertidos a pixeles al cargar |
| `musica.js` | Ocho temas originales, escritos nota por nota |

Las tipografías vienen de Google Fonts; sin internet se usan las del sistema.
