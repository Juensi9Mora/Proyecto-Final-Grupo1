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

function iniciarPanel() {
    let listado = document.getElementById("registrar_cancha");
    let administrador = new Administrador(listado);

    iniciarFormularios(administrador);

    listado.addEventListener("click", (evento) => {
        let boton = evento.target.closest("button");
        if (!boton) return;

        let indice = Number(boton.dataset.id);
        let cancha = administrador.canchas[indice];
        let accion = boton.dataset.accion;

        if (accion === "estado") {
            administrador.cambiarEstado(indice);
        } else if (accion === "eliminar" && cancha.activa) {
            administrador.eliminar(indice);
        } else if (accion === "editar" && cancha.activa) {
            cargarCancha(cancha, indice);
        }
    });

    administrador.mostrar();
}