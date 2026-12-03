# 9x19shooting.com.ar

Sitio del **Club 9x19 Shooting**, club organizador de eventos de IDPA en
la Argentina, afiliado con el número CL100757. Páginas estáticas, sin
dependencias ni build.

> **En el sitio no se nombra ninguna ciudad como sede del club.** Se sacó
> a propósito: el club organiza en polígonos de todo el país y decir que
> es de un lugar lo achica. Las ciudades aparecen solo como sedes de cada
> torneo.

```
index.html               el club: IDPA, qué hacemos, sedes, torneos, contacto
score/index.html         la App 9x19 Score
clasificador/index.html  la App 9x19 Clasificador
torneos/                 una página por fecha, con su galería
inscripcion/             el formulario de inscripción a los torneos
privacidad/index.html    la política de privacidad del sitio
panel/index.html         registro de descargas (interno, pide clave)
descargas/               el APK del Clasificador
estilo.css               el sistema visual, compartido por todas
sitio.js                 pantallas, visor de imágenes, formulario, contador
assets/                  íconos, imágenes, afiches, manuales en PDF
```

La portada funciona **por pantallas**: cada opción del menú muestra su
sección y esconde las demás, sin recargar (ver el primer bloque de
`sitio.js`). Todo el contenido está igual en el HTML, así que los
buscadores lo leen entero.

El diseño replica el sistema de relieve de la app (`src/theme.js` en
`PuntajeApp`): mismos colores, mismas sombras. Si cambia la paleta de la
app, se cambia acá en las variables del `:root` de `estilo.css`.

La leyenda "Aplicación no oficial, sin relación con IDPA" va solo en la
página de la app, y tiene que quedarse: el club sí está afiliado, pero la
app no es un producto de IDPA ni está avalada por ellos.

### Cada página dice cuál es su dirección buena

Todas las que se indexan llevan un `<link rel="canonical">` con su URL,
pegado al `<title>`. **No es un adorno de SEO:** la misma página contesta
en más de una dirección —`/score/` y `/score/index.html`, `/envivo/` y
`/envivo/?c=loquesea`—, las dos con un 200 y el mismo HTML. Sin el
canónico, Google elige una por su cuenta y avisa por correo
*"Duplicada: el usuario no ha indicado ninguna versión canónica"*, que es
lo que pasó el 9/11/2026.

Las tres páginas con `noindex` —`/panel/`, `/inscripcion/` y
`/escuadras/`— no lo llevan: ya están fuera del índice. Las direcciones
canónicas son **exactamente** las 21 del `sitemap.xml`; si se agrega una
página hay que tocar los dos lados. La plantilla de
`scripts/paginas-torneo.ps1` ya lo escribe, así que una galería nueva
nace con el suyo.

## La galería de cada torneo

Cada fecha tiene su carpeta en `galeria/<slug>/`: las miniaturas en
`mini/`, las grandes del visor en `g/` y los videos en `v/`, con su
fotograma de portada en `v/mini/`. La página del torneo dice cuántos hay
(`data-fotos` y `data-videos`) y `torneos/galeria.js` arma la grilla —los
videos van primero, con el triángulo encima—.

Las fotos las procesa un script por torneo, `scripts/fotos-<slug>.ps1`,
copiado del anterior: reduce a 480 px con calidad 78 para la miniatura y
a 1500 px con calidad 82 para el visor.

**El orden es por fecha de captura, no por nombre.** En una misma carpeta
conviven fotos del celular (`20260925_…`), reenviadas por WhatsApp
(`IMG-…`) y descargadas (`WhatsApp Image…`): ordenadas por nombre, los
días quedan mezclados. La primera foto es la que se ve en la tarjeta del
torneo, así que conviene forzar una grupal al frente.

**Los videos hay que mirarlos antes de subirlos.** Se copian tal cual, y
uno del celular puede venir en 1080p a 17 Mbps: 79 MB por 38 segundos,
que quedan para siempre en el historial del repositorio y se los baja
enteros cualquiera que abra el video desde el celular. Con ffmpeg:

```bash
ffmpeg -i entrada.mp4 -vf "scale=720:-2" -c:v libx264 -preset slow -crf 27   -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart salida.mp4
```

Eso lo dejó en 11 MB, indistinguible en pantalla —se compararon los
fotogramas al 100%—. Los de WhatsApp ya vienen en 720p y comprimidos: ahí
sólo vale `-c copy -movflags +faststart`, que mueve el índice al principio
del archivo para que el video arranque sin bajarse entero.

**Pero un bitrate alto no siempre sobra, así que hay que mirar el
resultado y no sólo el origen.** En San Jerónimo, cinco videos venían en
480x854 a más de 3 Mbps —cinco veces lo que esa resolución suele
necesitar— y recomprimirlos a crf 27 los dejó **más grandes** que el
original; a crf 30, exactamente iguales. Son **60 fps reales** (se contó
con `mpdecimate`: 301 cuadros únicos de 301) y de mucho movimiento, así
que el encoder del teléfono ya había hecho un buen trabajo. Bajarlos a 30
fps tampoco achicaba, y ahí se perdería fluidez justo en lo que se quiere
ver.

Por eso `scripts/videos-san-jeronimo-sud.ps1` —el primero que hace esto—
**prueba y compara**: recomprime a un archivo aparte y lo usa sólo si
achica al menos un 15%; si no, copia el original con `+faststart`. El
1080p de esa misma tanda pasó de 22 MB a 2,1 MB, así que la regla deja
pasar lo que sirve y descarta lo que no.

**En la grilla los videos van antes que las fotos**, así que el primero es
lo primero que se ve de la galería: conviene forzar uno de cancha a la
cabeza, por lo mismo que las fotos fuerzan una grupal.

## La cartelera, año por año

`/envivo/` muestra **sólo el año más nuevo** que tenga torneos
publicados, con su campeonato anual abajo. Los años anteriores quedan
plegados, cada uno en un `<details>` con sus torneos y su campeonato
adentro.

Hizo falta en noviembre de 2026, cuando se publicó la primera fecha del
2027: la cartelera ordena por fecha, así que un torneo de marzo quedaba
arriba de los ocho que ya se habían corrido y se leía como el último
resultado del club. Con nueve fechas por temporada, dos años juntos son
una lista que nadie recorre.

- **El año sale de la fecha del match**, no de cuándo se publicó: el
  calendario del año que viene se carga en noviembre.
- **Se pliega, no se esconde.** Lo de los años cerrados es el archivo
  del club, que es de lo poco que no caduca acá.
- **Es un `<details>` y no un botón con JavaScript**: el navegador ya
  sabe abrirlo y cerrarlo, con el teclado también.
- **El campeonato de cada año lo resuelve la nube.** `anualArchivado`
  dice con qué nombre y en qué dirección quedó cada campeonato cerrado,
  así que la tarjeta del 2026 apunta sola a su archivo. El del año que
  todavía no cerró va a `/anual/`, y el del año que viene a
  `/anual/?anio=2027`, que arma ese campeonato con sus propias reglas.
  Ninguno de los dos años está escrito en el sitio.

> **`hidden` tiene que esconder, siempre.** `estilo.css` termina con
> `[hidden] { display: none !important; }`. El navegador lo hace con
> `display: none`, pero cualquier regla propia que ponga `display` le
> gana por especificidad: ya había pasado con los torneos viejos de la
> portada, con el QR y con el visor de fotos —los tres tapados uno por
> uno— y seguía pasando con el enlace "Torneos en vivo" del menú de
> `/envivo/`, que se veía en la propia cartelera y llevaba a la página
> donde uno ya estaba.

## El comunicado de la temporada

`comunicado-2027.js` es el botón rojo, la línea que lo explica y la
ventana que se abre: el texto entero está ahí y en ningún HTML. Cada
página deja el hueco y el archivo lo llena:

```html
<p class="comunicado" data-comunicado></p>
```

**Sale en dos pantallas, y la segunda es la que importa**: la portada
y `/envivo/` —la cartelera y la tabla de cada torneo—. El público de
un torneo llega por el enlace directo que le pasaron por WhatsApp y no
pasa nunca por la portada, así que lo que sólo esté en la portada no lo
lee nadie.

Por eso el texto no se escribe en el HTML: entre las dos páginas serían
tres copias, y al tercer cambio una queda vieja. La ventana se arma una
sola vez por más huecos que haya, y todos los botones abren esa misma.

> **La copia que no se puede evitar** es
> `comunicados/2027/comunicado-2027.html` del repositorio de la App, que
> es la hoja A4 de la que sale el PDF. Son dos cosas distintas —una
> página y una hoja— y este sitio no genera PDF. Si se corrige una,
> corregir la otra.

> **El aviso de descarga del PDF lo manda este archivo**, y no el
> `data-descarga` de `sitio.js`, porque en `/envivo/` ese script no se
> carga. El identificador `comunicado-2027` tiene que estar en la lista
> cerrada `ARCHIVOS` de `registrarDescarga`, o la función contesta 400.

Para la temporada que viene: cambiar el texto y el PDF de acá, o sacar
los dos huecos si no hay comunicado. **No caduca solo**, a propósito: un
comunicado que desaparece el día que vence deja al que lo busca sin
nada.

## El homenaje de la portada

Al entrar al sitio se abre sola una ventana con el homenaje a Néstor
Belachur, con el lazo de luto en el rincón, y el mismo lazo queda sobre
la esquina del escudo del club. Son cinco cosas: la sección
`.homenaje` arriba de todo en `index.html`, el
`<img class="lazo-marca">` del escudo, sus reglas en `estilo.css`,
`homenaje.js` y `assets/lazo-luto.png`.

**El bloque de la portada no se ve**: el estilo lo esconde con
`display: none` y la ventana lo clona. La portada queda como siempre y
el homenaje se muestra en la ventana y nada más. Está escrito en el
HTML, y no en el JavaScript, para que haya una sola copia del texto y
para que el buscador lo lea.

> **Se esconde con CSS y no con JavaScript** a propósito: borrarlo al
> cargar la página lo dejaría ver un instante, y el salto se nota justo
> arriba de todo. Escondido igual carga la foto, así que la ventana
> abre con la imagen ya lista.

**Se retira solo el 1 de febrero de 2027** (`HASTA`, en `homenaje.js`):
desde ese día no se abre la ventana y el homenaje deja de estar en el
sitio —el lazo del escudo incluido—, sin que nadie se acuerde de tocar
nada. La fecha se compara **en
hora local y no en UTC** —con UTC, a las nueve de la noche del 31 de
enero acá ya sería febrero—.

> Es una red de seguridad, no un reemplazo: cuando pase esa fecha hay
> que borrar igual las cinco cosas.

**Aparece cada vez que se entra**, a propósito: no se guarda nada de
quién la vio. Para que salga una sola vez por día habría que anotar la
fecha en `localStorage` al cerrarla y mirarla antes de abrirla.

## El video del año no vive en este repositorio

El resumen de la temporada está montado dos veces —apaisado y vertical—
y los originales pesan **183 y 202 MB**. No entran acá por dos razones,
y la primera no se negocia: **GitHub rechaza cualquier archivo de más de
100 MB**. La segunda es que GitHub Pages sirve **100 GB de tráfico por
mes**: con un video de 87 MB, mil reproducciones se lo llevan entero y
el sitio deja de responder para todo lo demás.

Por eso viven en **Cloudflare R2**, que da 10 GB y **no cobra el tráfico
de salida**, servidos desde `videos.9x19shooting.com.ar`. Es la misma
cuenta que ya maneja el DNS del dominio.

En el sitio quedan sólo las dos imágenes de portada
(`assets/anual-2026-portada*.jpg`, 48 KB cada una). **La dirección está
en un solo lugar**: el `data-base` de la sección `#video-anual` en
`index.html`, más el `src` del `<video>` y su `data-vertical`.

> **El video no se descarga hasta que le dan play.** El `<video>` va con
> `preload="none"` y su imagen de portada: el que entra a mirar las
> próximas fechas no se come 87 MB sin querer. Esto importa más acá que
> en las galerías, donde lo pesado son miniaturas de 30 KB.

> **El apaisado está en el HTML y el vertical lo pone `sitio.js`** si la
> pantalla es angosta. Así la página nunca queda sin video —ni sin
> JavaScript ni con una pantalla ancha— y el cambio se hace una sola vez
> al cargar: hacerlo al girar el teléfono reiniciaría el video al
> principio justo mientras alguien lo mira.

Para comprimirlos se usó 1080p con `crf 25` en el apaisado (183 → 87 MB)
y 720p con `crf 24` en el vertical, que es el que va al celular y
conviene que pese la mitad. Los originales quedan en
`PuntajeApp/video-anual-2026`.

## Cómo se publica

Repo `jchiavazza/.github.io`, rama `main`, GitHub Pages desde la raíz. El
dominio pasa por Cloudflare (los NS del dominio son de Cloudflare) y de
ahí a GitHub Pages.

```bash
git add -A && git commit -m "..." && git push
```

## El instalador de 9x19 Club sale de un release

El programa de escritorio pesa 108 MB y **no está en este repositorio**:
GitHub Pages no es lugar para eso. Los botones de `/club/` apuntan a la
etiqueta exacta del release, con el nombre del archivo tal como lo compila
el instalador:

    https://github.com/jchiavazza/.github.io/releases/download/club-4.3.13/9x19-Club-4.3.13-instalador.exe

Dos cosas de ahí importan:

- **La etiqueta va escrita, no `latest`.** Con `latest` el botón servía
  sola la versión nueva, pero también servía cualquier cosa que se
  publicara después —un release del Clasificador marcado como el último
  dejaba a 9x19 Club en 404—. Escribirla obliga a tocar el sitio en cada
  versión, que es justo cuando hay que revisar que el enlace baje.
- **El archivo se sube como sale compilado**, con la versión adentro del
  nombre: `9x19-Club-4.3.13-instalador.exe`. Se probó también subirlo sin
  el número y no conviene: el que lo baja termina con un archivo que no
  dice qué versión es, y en la carpeta de Descargas de un club eso es un
  problema el día que hay dos. **El nombre es parte de la dirección**, así
  que renombrar el archivo después de publicarlo rompe los dos botones.

Para publicar una versión: en el repo, **Releases → Draft a new release**,
tag `club-<versión>` creado al publicar, el archivo arrastrado al recuadro
de abajo, **Set as the latest release** tildado y *Publish*. Después se
cambian a mano las dos direcciones de `club/index.html` —son dos, la del
encabezado y la de "Probarlo 60 días"— y el `?v=` del manual si el manual
cambió.

> **El programa no se actualiza solo.** No lleva `electron-updater`, así
> que al club que ya lo tiene instalado no le llega nada: un release nuevo
> lo ve únicamente el que entra a bajarlo desde el sitio.

Para comprobar que quedó bien, sin bajar los 108 MB:

```bash
curl -s https://api.github.com/repos/jchiavazza/.github.io/releases/latest
```

Tiene que decir el tag nuevo y el archivo con el tamaño exacto del que se
compiló. Y una vez publicado el sitio, bajarlo de los botones y comparar
el MD5 contra el instalador compilado: es la única forma de saber que el
club se lleva el archivo que se probó, y no uno de otra versión.

## El formulario de inscripción

Hasta septiembre de 2026 las inscripciones pasaban por **JotForm**. Ahora
las fechas de **Santa Fe** y **Esperanza** usan un formulario propio, en
`inscripcion/`:

```
inscripcion/index.html      la página, una sola para todos los torneos
inscripcion/torneos.js      **lo único que se edita en cada torneo**
inscripcion/inscripcion.js  arma el formulario, valida y lo manda
inscripcion/inscripcion.css lo suyo; el resto sale de estilo.css
```

Qué torneo se muestra sale de la dirección: `/inscripcion/?t=esperanza`.
Para abrir el torneo siguiente se copia el bloque anterior de
`torneos.js`, se le cambian los datos y se pushea.

> **Al agregar un torneo hay que subir el `?v=` de `torneos.js`** en el
> `index.html` de esa carpeta. El navegador de quien ya entró una vez
> tiene guardada la versión anterior, y con esa el torneo nuevo no
> existe: la página le contesta "No encontramos ese torneo" y esa
> persona no tiene forma de enterarse de que el problema es suyo.

> **No pidas la dirección con el `?v=` nuevo antes de que GitHub Pages
> haya publicado.** Cloudflare guarda lo que contesta el origen durante
> **cuatro horas**, y la query no lo salva: si se pide `?v=23` mientras
> Pages todavía sirve el archivo viejo, esa respuesta vieja queda
> cacheada en esa dirección —Ctrl+F5 no la cambia, porque el caché es del
> CDN y no del navegador— y lo publicado no se ve hasta que vence. Para
> comprobar si el cambio ya salió, pedir una dirección descartable
> (`?sincache=123`), y recién cuando aparezca lo nuevo subir el `?v=`
> definitivo. Si ya pasó, se sube el `?v=` otra vez: la dirección nueva
> no está cacheada.

> **Paraná sigue en JotForm**, y va a quedar así: es una charla única,
> no una fecha del calendario, y no vale la pena moverla. Su botón y su
> QR no se tocaron.

### Y la apertura, igual: `abre`

Las diez fechas del **calendario 2027** están cargadas desde noviembre
de 2026, cada una con su tarjeta en la portada y su bloque en
`torneos.js`, **sin abrir**. Se escribe igual que `cierra`:

```js
abre: '2027-01-15'        // abre sola ese día
abre: '2027-01-15T09:00'  // a esa hora
abre: ''                  // cargado, pero todavía no, y sin fecha anunciada
// sin `abre`             // abierto, como siempre
```

La portada cambia *Inscribirme* por **«Inscripción desde el 15/1»** si
hay fecha, o **«Inscripción: próximamente»** si no, y esconde el botón
*Inscriptos* —no hay a quién listar—. El formulario muestra su propio
cartel y la función rechaza lo que llegue igual.

> **Sin precio no abre, diga lo que diga `abre`.** Las fechas del
> calendario se cargan con `precio: 0` porque el del año que viene
> todavía no está decidido. Abrir con el precio del año pasado sería
> peor que no abrir: el importe **no viaja en el formulario**, lo
> calcula la función, así que el correo le diría al tirador un número
> equivocado. Es a prueba del olvido de quien ponga la fecha y no el
> precio.

> **El que cobra por día no tiene `precio` sino `precios`.** Las dos
> cuentan: sin eso, Tucumán habría quedado cerrado de un día para el
> otro. Lo fija `node functions/probar-inscripciones.js` en el
> repositorio de la App.

**Para abrir una fecha** hay que tocar los dos lados, como siempre:
cargarle el precio y la fecha de apertura en `inscripcion/torneos.js`
de acá y en `functions/inscripciones.js` de la App, y desplegar las
seis funciones. Y cuando esté el afiche, agregarle a la tarjeta el
bloque `<a class="afiche">` y el QR —copiados de una tarjeta vieja— y
sacarle la clase `sin-afiche`.

### El cierre se apaga solo en los tres lados

Un torneo cierra con su `cierra` en `torneos.js` —un día entero
(`'2026-10-08'`, inclusive, para que el que entra a las once de la noche
todavía pueda) o un día con hora (`'2026-09-17T12:00'`, en hora de
Argentina)—. Desde ese momento:

- **el formulario** muestra el cartel de cerrado;
- **la portada** cambia el botón *Inscribirme* por uno apagado que dice
  «Inscripción cerrada» y esconde el QR de *escaneá para inscribirte*;
- **la función** `inscribirse` rechaza lo que llegue igual.

Las dos primeras usan `window.cerroLaInscripcion(torneo)`, que vive en
`torneos.js` porque es el archivo que cargan las dos páginas. La tercera
vuelve a mirar la misma fecha del lado del servidor, en
`functions/inscripciones.js` de la App: **ésa es la que cierra de
verdad**, porque en el navegador cualquiera cambia la hora de su
teléfono.

> **La tarjeta de la portada necesita `data-inscribirse`** en su botón
> de inscribirse, con el slug del torneo:
> `<a class="boton principal" data-inscribirse="tucuman" href="/inscripcion/?t=tucuman">`.
> Sin eso el botón se queda invitando, que es lo que pasó con Tucumán el
> 20/11/2026: la inscripción había cerrado la noche anterior y la portada
> seguía ofreciéndola. Es el mismo patrón que `data-escuadras`.

> **El QR se esconde con `hidden`, y eso necesita su regla en el CSS.**
> `.proxima-fecha .qr` es `display: flex`, que le gana al `display: none`
> del atributo. Ya había pasado con las tarjetas vencidas, así que en
> `estilo.css` están las dos reglas, una al lado de la otra.

El envío lo recibe la Cloud Function `inscribirse`, **que vive en
`PuntajeApp/functions/inscripciones.js`**, por el mismo motivo que las
del contador de descargas: un proyecto de Firebase despliega todas sus
funciones desde una sola carpeta.

> **Los precios están escritos en los dos repositorios.** En `torneos.js`
> para mostrarlos, y en `functions/inscripciones.js` de la App para
> calcular de verdad cuánto tenía que transferir cada uno. Si el importe
> viajara con el formulario, cualquiera lo editaría en su navegador antes
> de enviarlo. **Si cambiás un precio acá, cambialo también allá.**

La inscripción queda anotada y se ve en `/panel/`, con un botón que baja
la lista como planilla para importarla en 9x19 Score. **Quien corre con
dos armas baja como dos renglones**, uno por arma: la app distingue a un
tirador por apellido, nombre, división y clase, así que el mismo
competidor en otra división es un registro aparte. Con un solo renglón,
la segunda arma habría que cargarla a mano, que es lo que la planilla
viene a evitar.

Lo que baja es **`Plantilla_Tiradores_9x19Shooting.xlsx` ya llena**: la
primera hoja se llama `Tiradores` y trae exactamente sus columnas, en el
mismo orden. Así importar lo que bajó del panel y cargar la plantilla a
mano son la misma cosa, y el que ya conoce una reconoce la otra. Lo que
le sirve al club y la plantilla no tiene —el correo, el celular, el DNI,
el CLU, la dirección, el día, con qué arma y lo que tenía que pagar— va
en una segunda hoja, `Datos del club`. **No como columnas de más en la
primera**: ahí la planilla dejaría de ser igual a la plantilla, y la app
importa sólo la primera hoja, así que una segunda no le molesta.

Las cuatro columnas que en la plantilla son un desplegable lo traen
también acá, con las mismas opciones, y los valores son los que la app
reconoce: `Senior` y no `Senior (+50)`, que es como lo muestra el sitio
—con ese texto el tirador entraba sin categoría especial y no competía
por su premio—. **Las escuadras del día del torneo se numeran desde la
2** (`desde: 2` en el torneo), porque los dos días entran al mismo match
y la `ESCUADRA 1` es el pre match del sábado.

Sale en formato SpreadsheetML —un `.xls` que por dentro es XML— y no en
CSV: la app filtra el selector de archivos por planilla de Excel, así que
un `.csv` no se puede ni elegir. Que la app la siga leyendo, y que la
primera hoja siga siendo igual a la plantilla, se comprueba desde el otro
repositorio:

```bash
node scripts/verificar-planilla-inscriptos.js
```

Lo que se pide en el formulario está declarado en
`privacidad/index.html`: **si cambian los campos, hay que actualizarla.**

## El contador de descargas vive en el repositorio de la App

Los botones que bajan el APK o un manual le avisan a una Cloud Function,
que anota fecha, archivo, IP, ciudad y navegador; `/panel/` es lo que
muestra ese registro, con una clave.

**El código de esas dos funciones está en `PuntajeApp/functions/index.js`,
no acá**, y no es por descuido: un proyecto de Firebase despliega sus
funciones desde una sola carpeta, y ahí ya vivía `borrarMatchesVencidos`,
la que borra de la nube los matches vencidos. Desplegar desde este
repositorio haría que Firebase diera por sentado que las del sitio son
todas las que hay y **borraría esa otra**, que es la que sostiene lo que
promete la política de privacidad de la App.

De este lado quedan el aviso (último bloque de `sitio.js`), la página
`/panel/` y lo que declara la política de privacidad. Si cambia lo que se
guarda, hay que actualizar `privacidad/index.html`.

Tarda un par de minutos en verse. Después de pushear conviene abrir el
sitio, no solo confiar en que el push salió bien.

### Dos cosas que no hay que tocar

**El archivo `CNAME`.** Contiene `9x19shooting.com.ar` y es lo que hace
que GitHub Pages sirva el dominio propio. Si se borra —y un
`push --force` desde un clon que no lo tenga lo borra— el dominio deja de
resolver al sitio y hay que volver a configurarlo a mano en Settings →
Pages.

**El nombre del repo.** Quedó como `.github.io`, que es raro, pero con
dominio propio nunca se ve. Renombrar un repo con Pages activo y CNAME es
justo lo que desconfigura las dos cosas. No vale la pena.

## Lo que falta completar

- **Capturas del teléfono.** Hay tres marcos vacíos en la sección "Pensada
  para la cancha". Se reemplaza cada `div.captura-pendiente` por un `img`
  (ver el comentario en el HTML). Las mismas capturas van a la ficha de
  Play, que también las está esperando.
- **El botón de Play.** Mientras la app esté en prueba cerrada es un
  `span` inerte que dice "En revisión". Al salir a Producción se cambia
  por el enlace a
  `https://play.google.com/store/apps/details?id=com.shooting9x19.puntaje`
  y se borra el aviso de abajo. Está comentado en el HTML.
- **La versión en el pie** (hoy 1.2.1) se actualiza a mano.

## Los textos

Salen de `PLAY_STORE.md` y `POLITICA_DE_PRIVACIDAD.md` del repo de la app,
que están verificados contra el código. Si se corrigen allá, corregir acá.

La política de privacidad no se duplica: el sitio enlaza a la que está
publicada en https://jchiavazza.github.io/politica-9x19/ — esa URL está
declarada en la ficha de Play y no se puede mover.

## El placeholder anterior

Hasta el 12/8/2026 el dominio mostraba una pagina de "sitio en
construcción". No se perdió: está en la historia del repo, en el commit
anterior a este sitio.
