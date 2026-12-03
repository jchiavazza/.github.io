// EL HOMENAJE A NÉSTOR BELACHUR
//
// Al entrar al sitio se abre sola una ventana con el homenaje y el lazo
// de luto en el rincón. Se cierra con el botón, con la tecla Escape o
// tocando afuera, y detrás queda el homenaje en la portada.
//
// El texto NO está acá: está en el `<section class="homenaje">` de la
// portada, y esta ventana lo clona. Así hay una sola copia —si mañana
// se corrige una palabra, se corrige en un lugar— y el que llega sin
// JavaScript, o el buscador, lo lee igual en la página.
//
// SE RETIRA SOLO EL 1 DE FEBRERO DE 2027. Desde ese día no se abre la
// ventana y además se saca el bloque de la portada: el sitio vuelve a
// como estaba sin que nadie se acuerde de tocar nada. La fecha se
// compara con la del teléfono, en hora local y no en UTC — con UTC, a
// las nueve de la noche del 31 de enero ya sería febrero acá.
//
// Pasada esa fecha conviene igual borrar las cuatro cosas, porque esto
// es una red de seguridad y no un reemplazo: el `<script>` de
// `index.html`, la sección `.homenaje` de la portada, sus reglas del
// estilo y este archivo. Mientras tanto, el que entre con JavaScript
// apagado va a seguir viendo el bloque de la portada.
//
// SE MUESTRA UNA VEZ POR DÍA, por navegador: al que entra tres veces en
// la tarde la ventana le aparece una sola. La fecha queda en
// `localStorage`; si el navegador no deja guardar —modo privado, o el
// usuario lo bloqueó— se muestra igual, que es el lado correcto para
// equivocarse.

(function () {
  const CLAVE = 'homenaje-nestor';
  const LAZO = '/assets/lazo-luto.png';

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
    return;
  }

  // ¿Ya la vio hoy?
  let visto = null;
  try {
    visto = localStorage.getItem(CLAVE);
  } catch (e) {
    /* sin localStorage se muestra igual */
  }
  if (visto === hoy) return;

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
  bloque.removeAttribute('aria-labelledby');
  const suyo = bloque.querySelector('#homenaje-quien');
  if (suyo) suyo.removeAttribute('id');
  fondo.querySelector('.adentro').appendChild(copia);

  document.body.appendChild(fondo);

  const cerrar = fondo.querySelector('#cerrarHomenaje');

  function esconder() {
    fondo.hidden = true;
    document.body.style.overflow = '';
    try {
      localStorage.setItem(CLAVE, hoy);
    } catch (e) {
      /* si no se puede guardar, mañana vuelve a aparecer */
    }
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
