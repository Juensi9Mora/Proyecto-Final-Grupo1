/* SERVICIO API: único lugar donde el frontend habla con el backend */
export const API_URL = "https://proyecto-final-grupo1-backend.fly.dev/mi-cancha/api";
import { obtenerToken, cerrarSesion } from "./sesionService.js";

export class ErrorApi extends Error {
    constructor(mensaje, estado) {
        super(mensaje);
        this.estado = estado;
    }
}

export async function peticion(ruta, { metodo = "GET", cuerpo, conToken = false } = {}) {
    const encabezados = { "Content-Type": "application/json" };

    if (conToken) {
        const token = obtenerToken();
        if (token) encabezados.Authorization = `Bearer ${token}`;
    }

    let respuesta;
    try {
        respuesta = await fetch(`${API_URL}${ruta}`, {
            method: metodo,
            headers: encabezados,
            body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
        });
    } catch {
        throw new ErrorApi("No hay conexión con el servidor. Verifica que esté encendido.", 0);
    }

    if (respuesta.status === 401 && conToken) {
        cerrarSesion();
        window.location.href = "../pages/inicio_sesion.html";
        return null;
    }

    const texto = await respuesta.text();
    let datos = null;
    try { datos = texto ? JSON.parse(texto) : null; } catch { datos = texto; }

    if (!respuesta.ok) {
        const mensaje = (datos && (datos.mensaje || datos.message || datos.error))
            || (typeof datos === "string" && datos)
            || `Error ${respuesta.status}`;
        throw new ErrorApi(mensaje, respuesta.status);
    }

    return datos;
}

/* ---------- Autenticación y Usuarios ---------- */
export const login = (email, password) =>
    peticion("/auth/login", { metodo: "POST", cuerpo: { email, password } });

export const registrarUsuario = (datos) =>
    peticion("/usuarios/registro", { metodo: "POST", cuerpo: datos });

export const obtenerPerfil = () =>
    peticion("/usuarios/perfil", { conToken: true });

export const actualizarPerfil = (datos) =>
    peticion("/usuarios/perfil", { metodo: "PUT", cuerpo: datos, conToken: true });

/* ---------- Canchas (Público y Admin) ---------- */
export const listarCanchasActivas = () => peticion("/canchas/activas");

export const listarTodasLasCanchas = () =>
    peticion("/canchas", { conToken: true });

export const obtenerCanchaPorId = (id) =>
    peticion(`/canchas/${id}`);

export const crearCancha = (datos) =>
    peticion("/canchas", { metodo: "POST", cuerpo: datos, conToken: true });

export const crearCanchaApi = crearCancha;

export const actualizarCancha = (id, datos) =>
    peticion(`/canchas/${id}`, { metodo: "PUT", cuerpo: datos, conToken: true });

export const actualizarCanchaApi = actualizarCancha;

export const eliminarCancha = (id) =>
    peticion(`/canchas/${id}`, { metodo: "DELETE", conToken: true });

export const eliminarCanchaApi = eliminarCancha;

/* ---------- Reservas y Detalles de Reserva ---------- */
export const listarReservasApi = () =>
    peticion("/reservas", { conToken: true });

export const listarMisReservasApi = () =>
    peticion("/reservas/mis-reservas", { conToken: true });

export const listarReservasPorCanchaApi = (canchaId) =>
    peticion(`/reservas/cancha/${canchaId}`);

export const crearReservaApi = (datos) =>
    peticion("/reservas", { metodo: "POST", cuerpo: datos, conToken: true });

export const cancelarReservaApi = (id) =>
    peticion(`/reservas/${id}/cancelar`, { metodo: "PUT", conToken: true });

export const crearDetalleReservaApi = (datos) =>
    peticion("/detalle-reservas", { metodo: "POST", cuerpo: datos, conToken: true });

export const listarDetallesReservaApi = () =>
    peticion("/detalle-reservas", { conToken: true });

/* ---------- Pagos ---------- */
export const crearPagoApi = (datos) =>
    peticion("/pagos", { metodo: "POST", cuerpo: datos, conToken: true });

export const listarPagosApi = () =>
    peticion("/pagos", { conToken: true });