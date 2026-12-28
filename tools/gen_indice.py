import html
# Relevancia (0-100) para buscar trabajo de ingeniero en automatización/robótica y backend. Mayor = aparece antes.
REL={"ladder":100,"pid":97,"brazo":94,"http":92,"electrica":90,"subredes":88,"ordena":85,"eter":83,"quinto-reino":84,"ohm":80,"resistencias":78,"frenado":74,"firewall":72,"pdf":70,
"eter-taller":78,"clave":66,"espectrograma":64,"epidemia":62,"lorenz":58,"boids":57,"vida":55,"torre":53,"mandelbrot":52,"artilleria":50,"mezclador":48,"hipoteca":46,
"sistema-solar":45,"sudoku":44,"anexos":76,"orbes":40,"siembra":38,"cielo":36,"bar":34,"pulso":32,"rcp":30,"pan":29,"imc":28,"botellas":27,"sopa":26,"matatenas":25}
P=[ # id, n, fecha, tipo, tags, disp, titulo, desc
("quinto-reino",40,"2026-12-24","juego","estrategia economía comercio simulación mundo vivo pixelart gestión decisiones roguelike","celular","Quinto Reino","Un mercader con una carreta en un mundo vivo: cuatro reinos comercian, pelean y pasan hambre por su cuenta. Compra, vende, sabotea sin dejar pistas, funda tu base y corónate como el quinto rey. Cada partida es distinta y también puedes solo mirar el mundo."),
("anexos",39,"2026-12-19","herramienta","buscador directorio teléfonos json filtrado datos","celular","Directorio de anexos","Buscador de anexos telefónicos internos: filtra mientras escribes, ignora tildes, agrupa por área y copia el número con un toque. Los datos viven en un JSON aparte.")
,("sudoku",38,"2026-12-18","juego","sudoku lógica puzzle números notas pistas","celular","Sudoku","Sudoku con tableros al azar y solución única: cuatro dificultades, notas, pistas, deshacer, guardado automático y mejores tiempos."),
("eter-taller",37,"2026-12-21","herramienta","música funk animaciones combate habilidades depuración bestiario sintetizador mezclador wav","pc","Taller de Éter","Banco de pruebas de Éter: reproductor con toda la música funk, visor de animaciones, habilidades una por una, combates a medida, bestiario y saltos a cualquier mapa, sobre el código real del juego."),
("eter",36,"2026-12-17","juego","rpg pixelart neón por turnos historia aventura espadas pistolas exploración","celular","Éter — Crónicas de las Minas","RPG por turnos de espadas, pistolas y cristales de éter. Explora Villa Brasa, la Mina Vieja, el castillo de Alba y la costa del norte, enfrenta a los jefes y escucha su música funk. Tres capítulos."),
("pdf",35,"2026-12-16","herramienta","pdf ofimática oficina documentos juntar separar imágenes","celular","Herramientas PDF","Junta PDFs, convierte imágenes en PDF y organiza páginas (quitar, extraer, reordenar, girar y dividir) sin subir tus archivos a ningún servidor."),
("bar",34,"2026-12-16","herramienta","coctelería tragos gastronomía bebidas pisco","celular","Bar en casa","65 tragos con sus medidas escalables a ml, cl u onzas, graduación estimada y un buscador de qué puedes preparar con lo que tienes."),
("brazo",33,"2026-12-16","simulador","robótica cinemática automatización ingeniería brazo","celular","Brazo robótico","Un brazo de 2 o 3 eslabones que persigue tu dedo o el cursor, con la cinemática inversa y los ángulos de cada articulación."),
("http",32,"2026-12-16","simulador","programación web api backend informática","celular","Peticiones HTTP","Envía peticiones a una API de práctica dentro de la página y aprende qué significa cada código de estado, sin salir a internet."),
("subredes",31,"2026-12-16","herramienta","redes ip informática telecomunicaciones","celular","Subredes IP","Red, máscara, broadcast y rango de hosts de una dirección IPv4, vista binaria, división en subredes y VLSM."),
("pan",30,"2026-12-16","herramienta","gastronomía cocina pan masa masa madre","celular","Pan y masas","Porcentajes del panadero: gramos de harina, agua, sal y levadura o masa madre, y tiempo de fermentación según la temperatura."),
("hipoteca",29,"2026-12-16","herramienta","finanzas vivienda crédito hipotecario uf","celular","Simulador hipotecario","Dividendo, intereses, costo total y CAE aproximado de un crédito en UF o pesos, comparando plazos y tasas."),
("frenado",28,"2026-12-16","herramienta","física seguridad vial auto conducción","celular","Distancia de frenado","Cuánto tarda en detenerse un auto según la velocidad, tu reacción, la calzada y la pendiente, con animación y gráfico."),
("ordena",27,"2026-12-14","simulador","algoritmos programación ordenamiento informática carrera","celular","Algoritmos de ordenamiento","Siete algoritmos animados que compiten con la misma lista: mira cuántas comparaciones y movimientos hace cada uno."),
("cielo",26,"2026-12-14","curiosidad","astronomía constelaciones planetas luna chile","celular","Mapa del cielo desde Chile","Qué constelaciones, planetas y Luna se ven según tu lugar, la fecha y la hora, con salidas y puestas y el cielo girando."),
("clave",25,"2026-12-14","herramienta","seguridad contraseñas entropía privacidad","celular","Verificador de contraseñas","Cuánto tardaría en romperse tu clave, cómo la vería quien ataca y un generador de frases y claves aleatorias. Todo en tu dispositivo."),
("pulso",24,"2026-12-14","herramienta","salud ejercicio karvonen pulso entrenamiento","celular","Zonas de frecuencia cardíaca","Mide tu pulso tocando la pantalla y calcula tus cinco zonas de entrenamiento según tu edad y tu pulso en reposo."),
("siembra",23,"2026-12-14","herramienta","huerto chile siembra cultivos","celular","Cuándo plantar qué en Chile","Calendario de siembra, almácigo, trasplante y cosecha de 26 cultivos según tu zona y el mes."),
("epidemia",22,"2026-12-14","simulador","salud epidemias vacunación modelo_sir ciencia","celular","Simulador de epidemias","Contagio, vacunación y distanciamiento en un modelo SIR: ve la inmunidad de rebaño y cómo se aplana la curva."),
("imc",21,"2026-12-14","herramienta","salud nutrición imc calorías proteína","celular","IMC, calorías y proteína","Tu IMC con los rangos de la OMS y del MINSAL, tu gasto de calorías y tu proteína, y lo que el IMC no mide."),
("rcp",20,"2026-12-14","herramienta","salud primeros_auxilios rcp emergencia chile","celular","Guía de RCP con metrónomo","Ritmo de 100 a 120 compresiones por minuto con sonido y vibración, ciclos de 30:2, cambio de reanimador y el 131."),
("sistema-solar",19,"2026-12-14","curiosidad","astronomía planetas órbitas ciencia zoom","celular","Sistema solar a escala","Distancias, tamaños y velocidades reales, con zoom desde Plutón hasta la Luna y el tiempo acelerado hasta 100 años por segundo."),
("boids",18,"2026-12-14","curiosidad","bandadas simulación vida_artificial ciencia","celular","Bandadas (Boids)","Cohesión, separación y alineación: con tres reglas simples aparece una bandada. Espántala o atráela con el dedo."),
("vida",17,"2026-12-14","curiosidad","autómata_celular matemáticas patrones ciencia","celular","Juego de la vida de Conway","Dibuja, pon patrones famosos como el cañón de Gosper y prueba otras reglas, con zoom y velocidad ajustable."),
("ohm",16,"2026-12-14","simulador","electricidad circuitos ohm divisor_de_tensión ingeniería","celular","Ley de Ohm y divisor de tensión","Circuitos con la corriente animada y valores en vivo: ley de Ohm con límite de potencia y divisor de tensión con carga."),
("electrica",15,"2026-12-14","herramienta","electricidad trifásico ingeniería caída_de_tensión conductores factor_de_potencia","celular","Calculadora eléctrica","Potencia y factor de potencia, banco de condensadores, caída de tensión con sección de conductor y cálculos trifásicos."),
("firewall",14,"2026-12-13","juego","defensa arcade neón mejoras jefes","celular","Firewall","Defiende tu red de virus y glitches en neón: flujo continuo de enemigos, jefes, armas, torretas (incluida Hellfire), tienda con pausa y mejoras permanentes. Se juega en vertical con una mano."),
("matatenas",13,"2026-12-13","juego","dados 2_jugadores estrategia contra_el_computador","celular","Matatenas","Juego de dados en tableros de 3×3: cada dado que pones rompe los iguales de tu rival. Contra el computador en tres niveles o de a dos en el mismo teléfono."),
("artilleria",12,"2026-12-11","juego","artillería por_turnos estrategia jefes neón","celular","Cráter","Artillería por turnos contra tanques, fortalezas y un gusano gigante. Terreno destructible, viento, armas especiales, diez misiones y una tienda de mejoras. Mejor en horizontal."),
("espectrograma",11,"2026-12-11","audio","sonido micrófono ingeniería frecuencia voz","celular","Espectrograma","Mira cualquier sonido en vivo: micrófono, audio de una pestaña o un archivo. Escalas, paletas, zoom, lectura con el cursor y exportación a imagen."),
("orbes",10,"2026-12-09","juego","puzzle fusión combos música","celular","Orbes","Suelta orbes de neón y junta dos iguales para fusionarlos en uno más grande. Combos, partículas y música suave; pensado para jugar en el celular."),
("mezclador",9,"2026-12-09","audio","música youtube dj mezcla bpm","pc","Mezclador de YouTube","Dos decks con crossfader para mezclar canciones de YouTube: cola editable con playlists, mezcla automática, velocidad y BPM por golpe."),
("botellas",8,"2026-12-08","juego","puzzle colores lógica neón","celular","Botellas de colores","Ordena los colores hasta que cada botella tenga uno solo. Estética neón, partidas al azar con solución garantizada y pistas."),
("sopa",7,"2026-12-08","juego","palabras puzzle ingeniería chile animales","celular","Sopa de letras","Partidas al azar con temas de ingeniería, Chile y animales. Arrastra para marcar las palabras y mejora tu tiempo."),
("resistencias",6,"2026-12-08","herramienta","electrónica colores smd componentes ingeniería","celular","Traductor de resistencias","Del código de colores al valor y al revés, con 4, 5 y 6 bandas, más lectura de códigos SMD y EIA-96."),
("ladder",5,"2026-12-08","simulador","plc siemens automatización programación ingeniería","pc","Simulador de Ladder","Programa un PLC al estilo Siemens: contactos, bobinas, temporizadores y contadores, con la energía fluyendo por cada peldaño."),
("lorenz",4,"2026-12-08","curiosidad","caos matemáticas 3d ciencia física","celular","Atractor de Lorenz","El efecto mariposa en 3D: gira la vista y mira cómo trayectorias casi idénticas se separan."),
("mandelbrot",3,"2026-12-08","curiosidad","fractales matemáticas zoom arte ciencia","celular","Explorador de fractales","Zoom casi infinito por los conjuntos de Mandelbrot y de Julia, con paletas de color y lugares famosos."),
("torre",2,"2026-12-08","juego","defensa oleadas neón arcade","celular","Torre neón","Una torre, oleadas infinitas y mejoras con estética neón. Inspirado en The Tower."),
("pid",1,"2026-12-08","simulador","control automatización ingeniería lazo","celular","Simulador de PID","Ajusta Kp, Ki y Kd sobre distintos procesos y mira cómo responde el lazo de control en tiempo real."),
]
TIPOS=[("juego","Juego"),("simulador","Simulador"),("herramienta","Herramienta"),("curiosidad","Curiosidad"),("audio","Audio")]
NOM=dict(TIPOS)
# Proyectos que siguen en lab/<id>/ pero no muestran tarjeta en el índice (para volver a mostrarlos, quita el id de aquí).
OCULTOS={"torre","sudoku","firewall","matatenas","artilleria","orbes","botellas","sopa","eter-taller","eter"}
P=[x for x in P if x[0] not in OCULTOS]
cards=[]
assert all(p[0] in REL for p in P), [p[0] for p in P if p[0] not in REL]
for id,n,f,t,tags,disp,tit,desc in sorted(P,key=lambda p:-REL[p[0]]):
    tg=tags.split()
    # etiquetas visibles: hasta 3 (las de varias palabras como "2 jugadores" se escriben con guion bajo en la fuente)
    vis="".join(f"<li>{html.escape(x.replace('_',' '))}</li>" for x in tg[:3])
    pc='<span class="solo-pc">Mejor en PC</span>' if disp=="pc" else ""
    cards.append(f'''      <li data-id="{id}" data-tipo="{t}" data-fecha="{f}" data-n="{n}" data-rel="{REL[id]}" data-tags="{html.escape(tags)}" data-disp="{disp}">
        <a href="{id}/">
          <img src="img/{id}-s.jpg" alt="" width="480" height="252" loading="lazy" decoding="async">
          <div class="lab-cuerpo">
            <div class="lab-meta"><span class="tipo tipo-{t}">{NOM[t]}</span>{pc}</div>
            <h3>{html.escape(tit)}</h3>
            <p>{html.escape(desc)}</p>
            <ul class="etiquetas" aria-label="Etiquetas">{vis}</ul>
          </div>
        </a>
      </li>''')
conteo={k:sum(1 for p in P if p[3]==k) for k,_ in TIPOS}
chips='<button type="button" data-tipo="" aria-pressed="true">Todos <span>%d</span></button>'%len(P)+"".join(f'<button type="button" data-tipo="{k}" aria-pressed="false">{v} <span>{conteo[k]}</span></button>' for k,v in TIPOS)
doc=f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lab · Nicolás Acosta</title>
<meta name="description" content="Laboratorio de Nicolás Acosta: juegos, simuladores de ingeniería, herramientas y curiosidades hechas desde cero con HTML, CSS y JavaScript.">
<link rel="canonical" href="https://nicolasacosta.cl/lab/">
<meta property="og:type" content="website">
<meta property="og:title" content="Lab · Nicolás Acosta">
<meta property="og:description" content="Juegos, simuladores de ingeniería, herramientas y curiosidades hechas desde cero con HTML, CSS y JavaScript.">
<meta property="og:url" content="https://nicolasacosta.cl/lab/">
<meta property="og:image" content="https://nicolasacosta.cl/lab/img/quinto-reino.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=IBM+Plex+Sans:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../style.css">
<link rel="stylesheet" href="lab.css">
</head>
<body>
<header class="barra">
  <a class="marca" href="../">Nicolás Acosta</a>
  <nav aria-label="Principal">
    <a href="../">Portafolio</a>
    <a href="./" aria-current="page">Lab</a>
  </nav>
</header>
<main>
  <section>
    <h2>Lab</h2>
    <p class="lab-intro">Un espacio para experimentar: juegos, simuladores de ingeniería, herramientas y curiosidades hechas desde cero con HTML, CSS y JavaScript. Todo corre en tu dispositivo, sin servidor.</p>
    <div class="lab-ctl" id="lab-ctl" hidden>
      <div class="lab-busca">
        <label for="lab-q" class="vh">Buscar proyectos</label>
        <input id="lab-q" type="search" placeholder="Buscar: juego, PLC, fractal, música…" autocomplete="off" enterkeyhint="search">
      </div>
      <div class="lab-filtros" role="group" aria-label="Filtrar por tipo">{chips}</div>
      <div class="lab-fila">
        <label class="lab-chk"><input type="checkbox" id="lab-cel"> Para celular</label>
        <label class="lab-ord">Orden
          <select id="lab-orden">
            <option value="relevancia">Más relevantes</option>
            <option value="recientes">Más recientes</option>
            <option value="az">A–Z</option>
            <option value="tipo">Por tipo</option>
          </select>
        </label>
        <span id="lab-n" class="lab-n" role="status" aria-live="polite">{len(P)} proyectos</span>
        <button type="button" id="lab-limpia" class="lab-limpia" hidden>Limpiar filtros</button>
      </div>
    </div>
    <ul class="lab-lista" id="lab-lista">
{chr(10).join(cards)}
    </ul>
    <p id="lab-vacio" class="lab-vacio" hidden>No encontré proyectos con esa búsqueda. Prueba con otra palabra o limpia los filtros.</p>
  </section>
</main>
<script src="lab-indice.js"></script>
</body>
</html>
'''
open(__import__('pathlib').Path(__file__).resolve().parent.parent/'lab'/'index.html','w').write(doc)
# Mapa del sitio para los buscadores: solo lo que tiene tarjeta. Los anexos llevan noindex.
urls=["","lab/"]+[f"lab/{p[0]}/" for p in sorted(P,key=lambda p:p[0]!="quinto-reino") if p[0]!="anexos"]
open(__import__('pathlib').Path(__file__).resolve().parent.parent/'sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+"".join(f"<url><loc>https://nicolasacosta.cl/{u}</loc></url>\n" for u in urls)+"</urlset>\n")
print(len(doc))
