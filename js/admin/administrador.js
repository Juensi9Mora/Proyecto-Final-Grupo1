import {
    listarCanchasActivas,
    crearCancha,
    actualizarCancha,
    eliminarCancha
} from "../services/apiService.js";

/* CLASE ADMINISTRADOR */
export class Administrador {
    constructor(listado) {
        this.canchas = [];
        this.listado = listado;
    }

    async cargarDesdeBackend() {
        try {
            const lista = await listarCanchasActivas();
            this.canchas = lista.map((c) => {
                // Separar categoría y subcategoría si viene en formato "Fútbol - Fútbol 5"
                let categoria = c.categoria || "";
                let subcategoria = "";
                if (categoria.includes(" - ")) {
                    const partes = categoria.split(" - ");
                    categoria = partes[0];
                    subcategoria = partes[1];
                }

                return {
                    id: c.id,
                    nombre: c.nombre,
                    pais: c.pais,
                    ciudad: c.ciudad,
                    categoria,
                    subcategoria,
                    moneda: c.pais === "Peru" || c.pais === "Perú" ? "PEN" : "COP",
                    valor: c.precioHora,
                    imagen: c.imagenUrl,
                    detalle: c.descripcion,
                    direccion: c.direccion,
                    direccionUrl: c.direccionUrl,
                    activa: c.estado === "ACTIVA"
                };
            });
            this.mostrar();
        } catch (error) {
            console.error("Error al cargar canchas:", error);
            this.listado.innerHTML = `<p>No hay canchas registradas.</p>`;
        }
    }

    mostrar() {
        let filas = "";
        // Recorrer las canchas con forEach.
        this.canchas.forEach((c, i) => {
            const categoriaCompleta = c.categoria === "Fútbol" && c.subcategoria
                ? `${c.categoria} - ${c.subcategoria}`
                : c.categoria;

            filas += `
                <tr>
                    <td data-label="N.º">${i + 1}</td>
                    <td data-label="Imagen">
                        <img src="${c.imagen}" class="imagen-cancha" alt="Cancha ${c.nombre}">
                    </td>
                    <td data-label="Nombre">${c.nombre}</td>
                    <td data-label="País">${c.pais}</td>
                    <td data-label="Ciudad">${c.ciudad}</td>
                    <td data-label="Dirección">${c.direccion || "Sin dirección"}</td>
                    <td data-label="Categoría">${categoriaCompleta || "Sin categoría"}</td>
                    <td data-label="Descripción">${c.detalle || "Sin descripción"}</td>
                    <td data-label="Precio/hora">${c.moneda} ${Number(c.valor).toLocaleString("es-CO")}</td>
                    <td data-label="Acciones" class="acciones">
                        <div class="acciones-tabla">
                            <button type="button" data-accion="estado" data-id="${i}">${c.activa ? "Desactivar" : "Activar"}</button>
                            <button type="button" data-accion="editar" data-id="${i}" ${!c.activa ? "disabled" : ""}>Editar</button>
                            <button type="button" data-accion="eliminar" data-id="${i}" ${!c.activa ? "disabled" : ""}>Eliminar</button>
                        </div>
                    </td>
                </tr>`;
        });

        this.listado.innerHTML = filas ? `
            <table class="tabla-canchas-admin">
                <thead>
                    <tr>
                        <th>N.º</th>
                        <th>Imagen</th>
                        <th>Nombre</th>
                        <th>País</th>
                        <th>Ciudad</th>
                        <th>Dirección</th>
                        <th>Categoría</th>
                        <th>Descripción</th>
                        <th>Precio/hora</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>${filas}</tbody>
            </table>
        ` : "<p>No hay canchas registradas.</p>";
    }

    // Convierte los datos del frontend al formato esperado por CanchaDTO en el backend
    mapearADTO(cancha) {
        const categoriaFinal = cancha.categoria === "Fútbol" && cancha.subcategoria
            ? `${cancha.categoria} - ${cancha.subcategoria}`
            : cancha.categoria;

        return {
            nombre: cancha.nombre,
            imagenUrl: cancha.imagen || cancha.imagenUrl,
            descripcion: cancha.detalle || cancha.descripcion || "Sin descripción",
            direccion: cancha.direccion || "Sin dirección",
            direccionUrl: cancha.direccionUrl || `https://www.google.com/maps?q=${encodeURIComponent(cancha.direccion || cancha.ciudad)}`,
            pais: cancha.pais,
            ciudad: cancha.ciudad,
            categoria: categoriaFinal,
            precioHora: Number(cancha.valor || cancha.precioHora),
            estado: cancha.activa === false ? "INACTIVA" : "ACTIVA"
        };
    }

    async guardarCancha(cancha, edicion) {
        const payload = this.mapearADTO(cancha);

        if (edicion === -1) {
            await crearCancha(payload);
        } else {
            const idReal = this.canchas[edicion].id;
            await actualizarCancha(idReal, payload);
        }

        await this.cargarDesdeBackend();
    }

    async eliminar(i) {
        const idReal = this.canchas[i].id;
        await eliminarCancha(idReal);
        await this.cargarDesdeBackend();
    }

    async cambiarEstado(i) {
        const canchaActual = this.canchas[i];
        const nuevoEstado = canchaActual.activa ? "INACTIVA" : "ACTIVA";
        await actualizarCancha(canchaActual.id, { estado: nuevoEstado });
        await this.cargarDesdeBackend();
    }
}