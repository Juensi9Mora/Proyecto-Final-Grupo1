import { cargarCanchasApi } from "../services/canchasService.js";
import { actualizarCanchaApi, eliminarCanchaApi } from "../services/apiService.js";

/* CLASE ADMINISTRADOR */
export class Administrador {
    constructor(listado) {
        // Arreglo en memoria sincronizado con el servidor (reemplaza el antiguo localStorage)
        this.canchas = [];
        this.listado = listado;
        // Carga inicial desde Fly.io / Aiven.io al instanciar el panel
        this.cargarDesdeServidor();
    }

    // Consulta todas las canchas del backend (incluyendo las inactivas para gestionarlas en el panel)
    async cargarDesdeServidor() {
        this.listado.innerHTML = "<p>Cargando canchas desde el servidor...</p>";
        this.canchas = await cargarCanchasApi(false);
        this.mostrar();
    }

    mostrar() {
        let filas = "";
        // Recorrer las canchas con forEach.
        this.canchas.forEach((c, i) => {
            // Construye la etiqueta completa de categoría (añade subcategoría si es Fútbol)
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
        ` : "<p>No hay canchas registradas en la base de datos.</p>";
    }

    // Elimina la cancha seleccionada en la base de datos (DELETE) y refresca la tabla
    async eliminar(i) {
        const cancha = this.canchas[i];
        if (!cancha) return;
        await eliminarCanchaApi(cancha.id);
        await this.cargarDesdeServidor();
    }

    // Alterna entre ACTIVA e INACTIVA en el backend (PUT) y vuelve a renderizar el listado
    async cambiarEstado(i) {
        const cancha = this.canchas[i];
        if (!cancha) return;
        const nuevoEstado = cancha.activa ? "INACTIVA" : "ACTIVA";

        await actualizarCanchaApi(cancha.id, {
            nombre: cancha.nombre,
            imagenUrl: cancha.imagen,
            descripcion: cancha.detalle,
            direccion: cancha.direccion,
            direccionUrl: cancha.direccionUrl || `https://www.google.com/maps?q=${encodeURIComponent(cancha.direccion)}`,
            pais: cancha.pais,
            ciudad: cancha.ciudad,
            categoria: cancha.categoria,
            precioHora: Number(cancha.valor),
            estado: nuevoEstado
        });

        await this.cargarDesdeServidor();
    }
}