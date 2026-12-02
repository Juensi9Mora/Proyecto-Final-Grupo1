/* SERVICIO API: único lugar donde el frontend habla con el backend */
import { obtenerToken, cerrarSesion } from "./sesionService.js";

// context-path del backend (application.properties) + puerto; ajusta el puerto si no es 8080
export const API_URL = "https://proyecto-final-grupo1-backend.fly.dev/mi-cancha/api";

const MENSAJES_POR_ESTADO = {
    400: "Revisa los datos ingresados.",
    401: "Usuario o contraseña inválidos.",
    403: "No tienes permiso para realizar esta acción.",
    409: "Ya existe una cuenta con ese correo o teléfono.",
};

export class ErrorApi extends Error {
    constructor(mensaje, estado) {
        super(mensaje);
        this.estado = estado;
    }
}

async function peticion(ruta, { metodo = "GET", cuerpo, conToken = false } = {}) {
    const headers = {};
    if (cuerpo !== undefined) headers["Content-Type"] = "application/json";
    if (conToken) {
        const token = obtenerToken();
        if (token) headers["Authorization"] = `Bearer ${token}`;
    }

    let respuesta;
    try {
        respuesta = await fetch(`${API_URL}${ruta}`, {
            method: metodo,
            headers,
            body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
        });
    } catch {
        throw new ErrorApi(
            "No se pudo conectar con el servidor. Verifica que el backend esté encendido.",
            0,
        );
    }

    if (!respuesta.ok) {
        // un 401 en una ruta protegida significa token vencido o inválido
        if (respuesta.status === 401 && conToken) cerrarSesion();

        let mensaje = MENSAJES_POR_ESTADO[respuesta.status] || "Ocurrió un error inesperado.";
        try {
            const datos = await respuesta.json();
            if (datos.message) mensaje = datos.message;
        } catch { /* la respuesta no trae JSON */ }

        throw new ErrorApi(mensaje, respuesta.status);
    }

    return respuesta.status === 204 ? null : respuesta.json();
}

/* ---------- Autenticación ---------- */
export const login = (correo, contrasena) =>
    peticion("/auth/login", {
        metodo: "POST",
        cuerpo: { email: correo, contrasena },
    });

export const registrar = (datos) =>
    peticion("/auth/register", {
        metodo: "POST",
        cuerpo: {
            nombre: datos.nombre,
            telefono: datos.telefono,
            email: datos.correo,
            contrasena: datos.contrasena,
            confirmarContrasena: datos.confirmar,
        },
    });

/* ---------- Ruta protegida (solo ADMIN) para demostrar el token ---------- */
export const listarUsuarios = () => peticion("/usuarios", { conToken: true });

/* ---------- Canchas ---------- */
export const listarCanchasApi = () => peticion("/canchas");

export const crearCanchaApi = (canchaDto) =>
    peticion("/canchas", {
        metodo: "POST",
        cuerpo: canchaDto,
        conToken: true,
    });

export const actualizarCanchaApi = (id, canchaDto) =>
    peticion(`/canchas/${id}`, {
        metodo: "PUT",
        cuerpo: canchaDto,
        conToken: true,
    });

export const eliminarCanchaApi = (id) =>
    peticion(`/canchas/${id}`, {
        metodo: "DELETE",
        conToken: true,
    });

   /* ---------- Reservas ---------- */
export const listarReservasApi = () => peticion("/reservas");

export const crearReservaApi = (reservaDto) =>
    peticion("/reservas", {
        metodo: "POST",
        cuerpo: reservaDto,
        conToken: true,
    });
