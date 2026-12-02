import { login } from "../services/apiService.js";
import { iniciarSesion, guardarToken } from "../services/sesionService.js";

// Al cargar la página de inicio de sesión, despierta el servidor en segundo plano
fetch("https://proyecto-final-grupo1-backend.fly.dev", {
    method: "GET",
    mode: "no-cors",
}).catch(() => {}); // Ignora errores; el objetivo es despertar el contenedor

// Si venía de Reservas, el link "Registrarse" también lleva la nota.
const enlaceRegistro = document.getElementById("ir-registro");
if (enlaceRegistro && new URLSearchParams(window.location.search).get("volver") === "reservas") {
    enlaceRegistro.href = "registro.html?volver=reservas";
}

const formularioLogin = document.getElementById("formulario-login");

// captura lo que escribió el usuario
function capturarLogin() {
    return {
        correo: document
            .getElementById("correo-login")
            .value.trim()
            .toLowerCase(),
        contrasena: document.getElementById("contrasena-login").value,
    };
}

// revisa campos vacíos y devuelve los errores por id de campo
function validarLogin(datos) {
    const errores = {};

    if (datos.correo === "") {
        errores["correo-login"] = "Ingresa tu correo electrónico.";
    }

    if (datos.contrasena === "") {
        errores["contrasena-login"] = "Ingresa tu contraseña.";
    }

    return errores;
}

// muestra los errores debajo de cada campo
function mostrarErroresLogin(errores) {
    formularioLogin.querySelectorAll("input").forEach((campo) => {
        campo.classList.remove("is-invalid");
        const aviso = campo.nextElementSibling;
        if (aviso && aviso.classList.contains("invalid-feedback"))
            aviso.remove();

        if (errores[campo.id]) {
            campo.classList.add("is-invalid");
            campo.insertAdjacentHTML(
                "afterend",
                `<div class="invalid-feedback">${errores[campo.id]}</div>`,
            );
        }
    });
}

//esta funcion se usa en el submit
const mensajeLogin = document.getElementById("mensaje-login");

formularioLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    mensajeLogin.textContent = "";
    mensajeLogin.className = "mensaje";

    const datos = capturarLogin();
    const errores = validarLogin(datos);
    mostrarErroresLogin(errores);

    if (Object.keys(errores).length > 0) return; // campos vacíos → se detiene aquí

    const botonSubmit = formularioLogin.querySelector('button[type="submit"]');
    const textoOriginal = botonSubmit ? botonSubmit.textContent : "";
    if (botonSubmit) {
        botonSubmit.disabled = true;
        botonSubmit.textContent = "Ingresando...";
    }

    // la autenticación ahora la hace el backend
    let respuesta;
    try {
        respuesta = await login(datos.correo, datos.contrasena);
    } catch (error) {
        mensajeLogin.textContent = error.message;
        mensajeLogin.className = "mensaje mensaje-error";
        if (botonSubmit) {
            botonSubmit.disabled = false;
            botonSubmit.textContent = textoOriginal;
        }
        return;
    }

    guardarToken(respuesta.token);
    iniciarSesion({
        id: respuesta.id,
        nombre: respuesta.nombre,
        correo: respuesta.email,
        telefono: respuesta.telefono,
        rol: (respuesta.rol || "cliente").toLowerCase(),   // el backend devuelve "ADMIN"/"CLIENTE"; tu frontend usa "admin"/"cliente"
    });

    mensajeLogin.textContent = `¡Bienvenido, ${respuesta.nombre}!`;
    mensajeLogin.className = "mensaje mensaje-ok";

    // Si venía de Reservas, vuelve a Reservas para terminar; si no, va a su perfil.
    const volver = new URLSearchParams(window.location.search).get("volver");
    const destino = volver === "reservas" ? "reservas.html" : "perfil.html";

    window.location.href = destino;
});
