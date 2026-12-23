# Portafolio de Nicolás Acosta

Sitio personal de un ingeniero en automatización y robótica: proyectos, experiencia, formación y un laboratorio de experimentos web.

**Sitio:** <https://nicolasacosta.cl>

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html`, `style.css`, `script.js` | Portafolio principal |
| `lab/` | Laboratorio: juegos, simuladores, herramientas y curiosidades |
| `lab/img/` | Capturas de cada proyecto (tarjetas del índice y vista previa al compartir) |
| `img/` | Imágenes del portafolio |

## Lab

Todo está hecho desde cero con HTML, CSS y JavaScript, sin dependencias ni paso de compilación. Lo que usa el micrófono, la cámara o el audio se procesa en el dispositivo y no se envía a ningún servidor.

| Proyecto | Tipo |
| --- | --- |
| [Quinto Reino](https://nicolasacosta.cl/lab/quinto-reino/) | Juego |
| [Taller de Éter](https://nicolasacosta.cl/lab/eter-taller/) | Herramienta |
| [Directorio de anexos](https://nicolasacosta.cl/lab/anexos/) | Herramienta |
| [Sudoku](https://nicolasacosta.cl/lab/sudoku/) | Juego |
| [Éter — Crónicas de las Minas](https://nicolasacosta.cl/lab/eter/) | Juego |
| [Herramientas PDF](https://nicolasacosta.cl/lab/pdf/) | Herramienta |
| [Bar en casa](https://nicolasacosta.cl/lab/bar/) | Herramienta |
| [Brazo robótico](https://nicolasacosta.cl/lab/brazo/) | Simulador |
| [Peticiones HTTP](https://nicolasacosta.cl/lab/http/) | Simulador |
| [Subredes IP](https://nicolasacosta.cl/lab/subredes/) | Herramienta |
| [Pan y masas](https://nicolasacosta.cl/lab/pan/) | Herramienta |
| [Simulador hipotecario](https://nicolasacosta.cl/lab/hipoteca/) | Herramienta |
| [Distancia de frenado](https://nicolasacosta.cl/lab/frenado/) | Herramienta |
| [Algoritmos de ordenamiento](https://nicolasacosta.cl/lab/ordena/) | Simulador |
| [Mapa del cielo desde Chile](https://nicolasacosta.cl/lab/cielo/) | Curiosidad |
| [Verificador de contraseñas](https://nicolasacosta.cl/lab/clave/) | Herramienta |
| [Zonas de frecuencia cardíaca](https://nicolasacosta.cl/lab/pulso/) | Herramienta |
| [Cuándo plantar qué en Chile](https://nicolasacosta.cl/lab/siembra/) | Herramienta |
| [Simulador de epidemias](https://nicolasacosta.cl/lab/epidemia/) | Simulador |
| [IMC, calorías y proteína](https://nicolasacosta.cl/lab/imc/) | Herramienta |
| [Guía de RCP con metrónomo](https://nicolasacosta.cl/lab/rcp/) | Herramienta |
| [Sistema solar a escala](https://nicolasacosta.cl/lab/sistema-solar/) | Curiosidad |
| [Bandadas (Boids)](https://nicolasacosta.cl/lab/boids/) | Curiosidad |
| [Juego de la vida de Conway](https://nicolasacosta.cl/lab/vida/) | Curiosidad |
| [Ley de Ohm y divisor de tensión](https://nicolasacosta.cl/lab/ohm/) | Simulador |
| [Calculadora eléctrica](https://nicolasacosta.cl/lab/electrica/) | Herramienta |
| [Firewall](https://nicolasacosta.cl/lab/firewall/) | Juego |
| [Matatenas](https://nicolasacosta.cl/lab/matatenas/) | Juego |
| [Cráter](https://nicolasacosta.cl/lab/artilleria/) | Juego |
| [Espectrograma](https://nicolasacosta.cl/lab/espectrograma/) | Audio |
| [Orbes](https://nicolasacosta.cl/lab/orbes/) | Juego |
| [Mezclador de YouTube](https://nicolasacosta.cl/lab/mezclador/) | Audio |
| [Botellas de colores](https://nicolasacosta.cl/lab/botellas/) | Juego |
| [Sopa de letras](https://nicolasacosta.cl/lab/sopa/) | Juego |
| [Traductor de resistencias](https://nicolasacosta.cl/lab/resistencias/) | Herramienta |
| [Simulador de Ladder](https://nicolasacosta.cl/lab/ladder/) | Simulador |
| [Atractor de Lorenz](https://nicolasacosta.cl/lab/lorenz/) | Curiosidad |
| [Explorador de fractales](https://nicolasacosta.cl/lab/mandelbrot/) | Curiosidad |
| [Simulador de PID](https://nicolasacosta.cl/lab/pid/) | Simulador |

## Ejecutar en local

```sh
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Agregar un proyecto al Lab

1. Crear `lab/<nombre>/` con su `index.html`, `.js` y `.css`.
2. Agregar su captura en `lab/img/<nombre>.jpg` (1200×630) y `lab/img/<nombre>-s.jpg` (480×252).
3. Agregar una tarjeta en `lab/index.html` con sus atributos `data-tipo`, `data-fecha`, `data-n`, `data-tags` y `data-disp`. El buscador y los filtros la toman solos.

## Publicación

Cloudflare Pages despliega automáticamente cada push a `main`.
