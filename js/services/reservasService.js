import { crearReservaApi, API_URL } from "./apiService.js";

export async function crearReserva(item, usuarioId, metodoPago) {
    try {
        const data = await crearReservaApi({
            canchaId: Number(item.canchaId),
            fechaReserva: item.fecha,
            horaInicio: `${String(item.inicio).padStart(2, "0")}:00`,
            cantidadHoras: item.horas,
            metodoPago
        }, usuarioId);
        return { ok: true, data };
    } catch (error) {
        return { ok: false, msg: error.message };
    }
}

export async function obtenerDisponibilidad(canchaId, fecha) {
    try {
        const r = await fetch(`${API_URL}/canchas/${canchaId}/disponibilidad?fecha=${fecha}`);
        return r.ok ? await r.json() : null;
    } catch {
        return null;
    }
}
