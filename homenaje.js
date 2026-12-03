// EL HOMENAJE A NÉSTOR BELACHUR
//
// Al entrar al sitio se abre sola una ventana con el homenaje y el lazo
// de luto en el rincón. Se cierra con el botón, con la tecla Escape o
// tocando afuera, y detrás queda la portada como siempre.
//
// EL TEXTO NO ESTÁ ACÁ. Está en el `<section class="homenaje">` de la
// portada, que el estilo deja escondido (`display: none`) y esta
// ventana clona. Así hay una sola copia —si mañana se corrige una
// palabra, se corrige en un lugar—, el buscador lo lee igual, y la foto
// ya viene cargada cuando la ventana abre.
//
// SE RETIRA SOLO EL 1 DE FEBRERO DE 2027. Desde ese día no se abre la
// ventana y el homenaje deja de estar en el sitio, lazo del escudo
// incluido. La fecha se compara
// con la del teléfono, en hora local y no en UTC — con UTC, a las nueve
// de la noche del 31 de enero ya sería febrero acá.
//
// Pasada esa fecha conviene igual borrar las cuatro cosas, porque esto
// es una red de seguridad y no un reemplazo: el `<script>` de
// `index.html`, la sección `.homenaje` de la portada, el
// `<img class="lazo-marca">` del escudo, sus reglas del estilo y este
// archivo.
//
// SE MUESTRA CADA VEZ que se entra a la página, a propósito: no se
// guarda nada de quién la vio. Para que aparezca una sola vez por día
// habría que anotar la fecha en `localStorage` al cerrarla y mirarla
// antes de abrirla.

(function () {
  const LAZO = '/assets/lazo-luto.png';

  // La versión que la mostraba una vez por día dejaba una marca. Sin
  // esto le queda para siempre en el navegador al que entró ese día.
  try { localStorage.removeItem('homenaje-nestor'); } catch (e) { /* da igual */ }

  // El primer día en que ya no se muestra nada.
  const HASTA = '2027-02-01';

  const bloque = document.querySelector('.homenaje');
  if (!bloque) return;

  // La fecha de hoy en hora local, como '2026-12-03'.
  const d = new Date();
  const dosDigitos = (n) => String(n).padStart(2, '0');
  const hoy = d.getFullYear() + '-' + dosDigitos(d.getMonth() + 1) + '-' +
    dosDigitos(d.getDate());

  if (hoy >= HASTA) {
    bloque.remove();
    document.querySelectorAll('.lazo-marca').forEach((n) => n.remove());
    return;
  }

  const fondo = document.createElement('div');
  fondo.className = 'fondo-lista fondo-homenaje';
  fondo.id = 'fondoHomenaje';
  fondo.hidden = true;
  fondo.setAttribute('role', 'dialog');
  fondo.setAttribute('aria-modal', 'true');
  fondo.setAttribute('aria-labelledby', 'homenaje-quien');
  fondo.innerHTML =
    '<div class="caja-lista caja-homenaje">' +
      '<img class="lazo" src="' + LAZO + '" alt="" aria-hidden="true">' +
      '<div class="adentro"></div>' +
      '<p class="pie-homenaje">' +
        '<button class="boton chico" type="button" id="cerrarHomenaje">Cerrar</button>' +
      '</p>' +
    '</div>';

  // El clon se queda sin los `id`, o habría dos iguales en la página y
  // el `aria-labelledby` de la ventana apuntaría al de abajo.
  const copia = bloque.cloneNode(true);
  copia.removeAttribute('aria-labelledby');
  copia.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  const quien = copia.querySelector('h2');
  if (quien) quien.id = 'homenaje-quien';
  fondo.querySelector('.adentro').appendChild(copia);

  document.body.appendChild(fondo);

  const cerrar = fondo.querySelector('#cerrarHomenaje');

  function esconder() {
    fondo.hidden = true;
    document.body.style.overflow = '';
  }

  cerrar.addEventListener('click', esconder);
  fondo.addEventListener('click', (e) => { if (e.target === fondo) esconder(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !fondo.hidden) esconder();
  });

  fondo.hidden = false;
  document.body.style.overflow = 'hidden';
  cerrar.focus({ preventScroll: true });
})();
