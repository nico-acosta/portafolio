# Instrucciones para Claude: portafolio de Nicolás Acosta

Sitio estático (HTML/CSS/JS, sin compilar) publicado en https://nicolasacosta.cl con Cloudflare Pages. Cada push a `main` se publica solo. Repo: `nico-acosta/portafolio`.
**Responde siempre en español.** El usuario es Nicolás, ingeniero en automatización y robótica (Chile).

## Cómo trabajar
- Si el repo no está en la sesión: agrégalo con acceso de escritura (push) y trabaja directo ahí. No pidas que el usuario copie nada a mano.
- Cada conversación suele ser un proyecto del Lab (`lab/<proyecto>/`), por ejemplo Éter (`lab/eter/`) y su Taller (`lab/eter-taller/`).
- Cambio pequeño y concreto: hazlo directo. Proyecto nuevo o cambio grande: primero propón ideas y espera su "vamos" antes de tocar nada.
- Verifica antes de publicar (pruebas abajo). Si hay algo visual, míralo con capturas (Playwright).
- Termina contando en pocas líneas qué cambió y qué debe probar él.

## Reglas fijas
- Éter muestra su versión en la pantalla de título (`VERSION` al inicio de `lab/eter/juego.js`). Súbela en cada tanda de cambios al juego (parche 0.9.1 para arreglos, menor 0.10.0 para novedades) y cítala en el commit. Actual: 0.9.6.
- Los commits terminan con la línea `Co-Authored-By: Claude <noreply@anthropic.com>`.
- Un solo commit por tanda de cambios (Cloudflare gratis: 500 builds al mes, 20.000 archivos, 25 MiB por archivo).
- Audio, cámara, contraseñas y documentos se procesan en el dispositivo; nada se sube a servidores.
- `lab/anexos/` lleva `noindex` (datos internos de su trabajo) y su imagen de tarjeta es genérica a propósito.
- En mensajes o correos de postulación laboral que redactes, menciona siempre su web nicolasacosta.cl.
- El proxy no deja a Claude poner topics ni homepage en GitHub: eso lo hace él a mano.

## Publicar
```
cd <repo> && git pull --ff-only -q
python3 tools/gen_indice.py          # regenera lab/index.html desde la lista P del script
git add -A && git commit -q -m "Resumen del cambio

Co-Authored-By: Claude <noreply@anthropic.com>"
git push -q origin HEAD:main
```
Proyecto nuevo del Lab: agrégalo a la lista `P` y a `REL` (relevancia laboral) en `tools/gen_indice.py`, pon su captura en `lab/img/` y una fila en `README.md`.

## Pruebas (`tools/pruebas/`, necesitan Node; las de Python necesitan Playwright)
- `node tools/pruebas/unit_motor.js`, `unit_util.js`, `unit_tomos.js`, `unit_met.js`, `unit_dbl.js`, `unit_armas.js`, `unit_torreta.js`: reglas de combate de Éter.
- `node tools/pruebas/test_guion.js`, `test_mapas.js`, `t_guard.js`: guion, mapas y que los guardias bloqueen el paso.
- Visuales: `python3 -m http.server 8765 --directory <repo>`, y desde una carpeta con `cap/` y `cap/l/` ejecutar `flujo_cap1.py`, `flujo_cap2_cap3.py` o `captura_animacion.py`. La URL `?test` de Éter expone `window.EterTest`.

## Quinto Reino en breve
Juego de comercio en un mundo que se simula solo (`lab/quinto-reino/`). `datos.js` (tablas de equilibrio), `motor.js` (mundo, economía, reinos y mercader, sin pantalla; `VERSION` arriba), `eventos.js` (decisiones), `dibujo.js` (pixelart por código), `juego.js` (paneles). `vida.js` (naturaleza: fertilidad por casilla `S.fert`, cuerpos `S.cad`, agua sucia que baja por el río `S.agua`, crecidas, bosques, 10 especies, castores, volcán, bestias, colonos que fundan pueblos), `gente.js` (personas con oficio, amores, venganzas e inventos). `lazos.js` (37 tipos de encuentro entre personas según carácter: amistad, celos, deudas, robos, secretos, conjuras, secuestros, herencias; lista `EN`), `sucesos.js` (más encuentros y sucesos de varias personas: torneos, banquetes, cacerías, milagros, juicios de fe, gremios), `cultura.js` (5 culturas y creencias inventadas que se mezclan y viajan; cambian precios, fiestas, casas, funerales, amistades y guerras), `red.js` (informantes: lo que sabe cualquiera; espías: misiones con riesgo y agentes dobles; las guerras se preparan en `k.plan` semanas antes para poder descubrirlas), `camino.js` (QJ, todo en `P.cam`: encuentros que solo pasan viajando con peso `w` y tipo "mal" o "bien", pasajeros, ritmo, rutas conocidas, historias encadenadas como los faroles o el mapa, y escenas sacadas del mundo real), `base.js` (QB, todo en `P.base`: se funda sin rango con oro, madera, hierro y comida (`D.FUNDAR`); 20 oficios en `D.OFICIOS` más soldados, 22 edificios en `D.EDIF`, etapas en `D.ETAPAS`; la gente come y cobra cada día, `flujo()` da las cuentas que usan la simulación y la pantalla, `motivos()` explica la lealtad; lo que el jugador no decide lo hace el capataz: `or` con "auto", `fijo` para oficios puestos a mano; `pedidos()` es lo que el capataz pide y sale en la base, en el mercado y como aviso; el jugador deja todo en la bodega y cada bien tiene un uso en `aprovecha()`; `res` marca lo que nadie toca), `obras.js` (QO, `S.obras`: 9 obras que se proponen en la sección Obras de cada pueblo, con materiales, constructor y cuánto robarse; `cal` decide si se cae, a veces años después, en `fa`; dos obras buenas en un reino bajan impuestos), `ecos.js` (QH, `P.hu`: `DEJA` conecta evento:opción con lo que vuelve meses o años después; al agregar un evento con peso moral, dale su eco), `guardado.js` (partidas sin límite en IndexedDB: un automático por historia y todos los manuales). `sonido.js` son efectos sintetizados. Se construye por tandas (menor sube con novedades, parche con arreglos). La portada solo lleva "Cargar partida" y "Partida nueva", con una descripción breve debajo de los botones (texto elegido por él) y sin enlace al portafolio (pedido de Nicolás); el tutorial se hará al final, cuando el contenido esté completo. `musica.js` elige entre seis piezas de `musica/*.mp3` según lo que pasa (viaje, pueblo, invierno, sombras, guerra); se componen y graban con `tools/musica/` (`cuerda.c` se compila a `/tmp/cuerda.so`, luego `python3 componer.py salida [pieza]`; partituras en `piezas.py`; necesita numpy, scipy y ffmpeg). Nicolás pidió música medieval tranquila pero entretenida, con mucha percusión y bajo, poca melodía, piezas largas y nada de 8 bits. La portada muestra la versión arriba a la derecha. Precios: la pantalla siempre muestra lo que se paga (`QR.pCompra`) o se recibe (`QR.pVenta`) con impuestos, nunca el precio intermedio; verde es bueno para el jugador y rojo malo; `P.med` es el costo promedio de lo que tiene y `P.uv` su última venta. `QR.deshacer()` revierte solo compras y ventas, y solo si no pasó un día ni se hizo otra cosa (compara una huella del estado); pedido de Nicolás: lo demás sigue su historia. Los requisitos de rango están en `QR.requisitos()` y la pantalla muestra esa misma lista. No usar "constructor" como clave de objetos (choca con JavaScript; el oficio se llama `albanil`). Actual: 0.12.0, con mundo vivo, modo observador ("Solo mirar el mundo") y capas de fertilidad y enfermedad, reino propio (`P.reino`, `k.yo`), diplomacia, conquista, 3 victorias, talentos, rivales, lugares por explorar y desastres. `QR.vivosR()` desde fuera del motor excluye el reino del jugador. Idea de fondo: cada sistema toca pocas cosas y lo interesante sale de los cruces. Nicolás no quiere nigromantes: las consecuencias deben ser naturales. No nombrar otros juegos en los textos. Las creencias son siempre inventadas, nunca religiones reales. Pendiente, ya propuesto y aceptado en general: pedidos de los reyes según su carácter y unos 40 eventos de viaje más. También: barcos y comercio por mar, herederos, tutorial al final. Prueba: `node tools/pruebas/test_quinto.js`. La URL `?test` expone `window.QTest`. Si el guardado gana datos, complétalos en `migrar()`; si se vuelve incompatible, sube `v` en `motor.js`.

## Éter (RPG) en breve
Archivos de `lab/eter/`: `datos.js` (personajes, habilidades, objetos, enemigos), `motor.js` (reglas), `lucha.js` (animación de combate), `juego.js` (combate y menús), `mapas.js`, `guion.js`, `arte.js`. Maren juega casi siempre sola; los compañeros solo por historia. Los números de balance los pone Claude y él los valida jugando.
