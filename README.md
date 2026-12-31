# devops-chiken

**Turno al observatorio**: juego de pixel art de 16 bits, en español, para teléfono y computador.

Creas tu personaje, sales atrasado a las 6:15 y tienes hasta las 6:30 para llegar a la oficina, cargas la camioneta con frío y subes por ciudad, campo y montaña mientras amanece.

La ruta a la oficina se inspira en calles de La Serena (Av. Panorámica, Ruta 41 y Juan Cisternas). El Barrio Bravo es inventado, y los semáforos, baches y lomos de toro no marcan lugares reales.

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
| `pista.js` | Rutas, obstáculos, física del auto y pista en perspectiva |
| `juego.js` | Etapas, controles y puntaje |
| `arte.js` | Dibujos, convertidos a pixeles al cargar |
| `musica.js` | Siete temas originales, escritos nota por nota |

Las tipografías vienen de Google Fonts; sin internet se usan las del sistema.
