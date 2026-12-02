/* SERVICIO DE SESIÓN: quién inició sesión en este navegador.
   Lee la clave "usuarioActivo" (la misma que usa tu navbar) y acepta cualquiera de estos formatos:
   - un objeto JSON:  { "nombre": "Ana", "correo": "ana@correo.com", "rol": "cliente" }
   - un texto simple: "ana@correo.com"
   Devuelve { id, nombre, correo, rol } o null si no hay sesión. */
const CLAVE_SESION = "usuarioActivo";
const CLAVE_TOKEN = "tokenActivo";

function normalizar(crudo) {
    if (!crudo) return null;

    let datos;
    try {
        datos = JSON.parse(crudo);
    } catch {
        datos = crudo; // no era JSON: es texto simple
    }

    if (datos && typeof datos === "object") {
        const correo = datos.correo || datos.email || "";
        return {
            id: datos.id || "",
            nombre: datos.nombre || datos.name || correo || "Usuario",
            correo,
            telefono: datos.telefono || "",
            rol: String(datos.rol || "").trim().toLowerCase(),
        };
    }

    const texto = String(datos).trim();
    if (!texto || texto === "false" || texto === "null") return null;
    if (texto === "true") return { nombre: "Usuario", correo: "" };
    return { nombre: texto, correo: texto.includes("@") ? texto : "" };
}

export const obtenerSesion = () =>
    normalizar(localStorage.getItem(CLAVE_SESION));

// true solo si hay sesión y su rol es "admin" (el login convierte "ADMIN" a "admin")
export const esAdmin = () => {
    const rol = obtenerSesion()?.rol;
    return rol === "admin" || rol === "administrador";
};

// Token JWT que devuelve el backend al iniciar sesión
export const guardarToken = (token) => localStorage.setItem(CLAVE_TOKEN, token);
export const obtenerToken = () => localStorage.getItem(CLAVE_TOKEN);

export const cerrarSesion = () => {
    localStorage.removeItem(CLAVE_SESION);
    localStorage.removeItem(CLAVE_TOKEN);
};

// Guarda en la caja "usuarioActivo" quién está usando la página (sin la contraseña).
// La usan el login y el registro.
export function iniciarSesion(usuario) {
    const sesion = {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        telefono: usuario.telefono || "",
        ciudad: usuario.ciudad || "Bogotá",
        rol: String(usuario.rol || "cliente").trim().toLowerCase(),
    };
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
}
