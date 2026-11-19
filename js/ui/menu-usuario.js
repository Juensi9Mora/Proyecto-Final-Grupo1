import { cerrarSesion } from '../services/sesionService.js';
import { ruta } from '../config/rutas.js';

/* Abre y cierra el desplegable del usuario. Se llama después de renderNavbar(). */
export function iniciarMenuUsuario() {
  const boton = document.getElementById('btnUsuario');
  const menu = document.getElementById('menuUsuario');
  if (!boton || !menu) return;

  const estaAbierto = () => menu.classList.contains('abierto');

  const alternar = (abrir) => {
    menu.classList.toggle('abierto', abrir);
    boton.setAttribute('aria-expanded', abrir);

    
    if (abrir) {
      document.getElementById('navMenu')?.classList.remove('activo');
      document.getElementById('menuToggle')?.classList.remove('activo');
    }
  };

  boton.addEventListener('click', () => alternar(!estaAbierto()));

  document.addEventListener('click', (e) => {
    if (estaAbierto() && !menu.contains(e.target) && !boton.contains(e.target)) alternar(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && estaAbierto()) {
      alternar(false);
      boton.focus();
    }
  });

  document.getElementById('menuToggle')?.addEventListener('click', () => alternar(false));

  menu.addEventListener('click', (e) => {
    if (e.target.closest('[data-accion="cerrar-sesion"]')) {
      cerrarSesion();
      window.location.href = ruta('index.html');
    }
  });
}
