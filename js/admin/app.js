import { Administrador } from "./administrador.js";
import { iniciarFormularios, cargarCancha } from "./formularios.js";
import { obtenerSesion } from "../services/sesionService.js";
import { ruta } from "../config/rutas.js";

const sesion = obtenerSesion();

// Solo el administrador puede ver y usar este módulo
if (!sesion) {
    window.location.replace(ruta("pages/inicio_sesion.html"));
} else if (sesion.rol !== "admin") {
    window.location.replace(ruta("index.html"));
} else {
    iniciarPanel();
}

async function iniciarPanel() {
    let listado = document.getElementById("registrar_cancha");
    let administrador = new Administrador(listado);

    iniciarFormularios(administrador);

    listado.addEventListener("click", async (evento) => {
        let boton = evento.target.closest("button");
        if (!boton) return;

        let indice = Number(boton.dataset.id);
        let cancha = administrador.canchas[indice];
        let accion = boton.dataset.accion;

        try {
            if (accion === "estado") {
                await administrador.cambiarEstado(indice);
            } else if (accion === "eliminar" && cancha.activa) {
                const confirmar = confirm(`¿Seguro que deseas eliminar la cancha "${cancha.nombre}"?`);
                if (!confirmar) return;
                await administrador.eliminar(indice);
            } else if (accion === "editar" && cancha.activa) {
                cargarCancha(cancha, indice);
            }
        } catch (error) {
            alert(error.message || "Ocurrió un error al procesar la acción.");
        }
    });

    await administrador.cargarDesdeBackend();
}