# devops-chiken

**Turno al observatorio**: juego de pixel art de 16 bits, en español, para teléfono y computador.

Creas tu personaje, manejas de noche a la oficina, cargas la camioneta con frío y subes por ciudad, campo y montaña mientras amanece.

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
| `juego.js` | Etapas, pista en perspectiva, controles y puntaje |
| `arte.js` | Dibujos, convertidos a pixeles al cargar |
| `musica.js` | Siete temas originales, escritos nota por nota |

Las tipografías vienen de Google Fonts; sin internet se usan las del sistema.
