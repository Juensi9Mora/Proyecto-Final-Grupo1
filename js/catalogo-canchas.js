// Las canchas base viven en el servicio: así el catálogo, el panel y las reservas usan la misma lista
import { obtenerCanchas, CANCHAS_BASE, crearId } from "./services/canchasService.js";

//pendiente aplicar loading="lazy" dado que sea mejor que la opcion anterior respectivo a la seguridad de la pagina
// Crear listas por cancha
// const canchas = [
//     // Baloncesto Colombia
//     { nombre: "Cancha El Paraiso", ciudad: "Medellín", pais: "Colombia", precio: "COP 60.000 / hora", imagen: "../img/Cancha-Baloncesto.webp", balon: "../img/aro.webp", deporte: "Baloncesto" },
//     // Futbol Colombia
//     { nombre: "Cancha Marbella", ciudad: "Bogotá", pais: "Colombia", precio: "COP 90.000 / hora", imagen: "../img/Cancha-Futbol.webp", balon: "../img/Balon-Futbol.webp", deporte: "Fútbol" },
//     // Volleyball Colombia
//     { nombre: "Cancha El Remate", ciudad: "Medellin", pais: "Colombia", precio: "COP 70.000 / hora", imagen: "../img/Cancha-Volley.webp", balon: "../img/Balon-Volley.webp", deporte: "Volleyball" },
//     // Tenis Colombia
//     { nombre: "Cancha El Salitre", ciudad: "Bogotá", pais: "Colombia", precio: "COP 150.000 / hora", imagen: "../img/Cancha-Tenis.webp", balon: "../img/pelota-tenis.webp", deporte: "Tennis" },
//     // Futsal Colombia
//     { nombre: "Cancha Arena 7", ciudad: "Bogotá", pais: "Colombia", precio: "COP 80.000 / hora", imagen: "../img/futsal.webp", balon: "../img/Futsal-1.webp", deporte: "Futsal" },
//     // NFL Colombia
//     { nombre: "Cancha SanCristobal", ciudad: "Medellin", pais: "Colombia", precio: "COP 180.000 / hora", imagen: "../img/Cancha-Americano.webp", balon: "../img/Balon-Americano.webp", deporte: "Futbol Americano" },
//     // MLB Colombia
//     { nombre: "Cancha Jardines", ciudad: "Bogotá", pais: "Colombia", precio: "COP 180.000 / hora", imagen: "../img/Cancha-Beisbol.webp", balon: "../img/Pelota-Beisbol.webp", deporte: "Beisbol" },
//     // Volleyball Peru
//     { nombre: "Coliseo Arequipa", ciudad: "Arequipa", pais: "Perú", precio: "PEN 80.00 / hora", imagen: "../img/Cancha-Volley.webp", balon: "../img/VolleyB.webp", deporte: "Voley" },
//     // Baloncesto Peru
//     { nombre: "Cancha Elbows", ciudad: "Lima", pais: "Perú", precio: "PEN 180.000 / hora", imagen: "../img/Baloncesto.webp", balon: "../img/Balon-Baloncesto.webp", deporte: "Baloncesto" },
//     // Futbol Peru
//     { nombre: "Cancha DeporGol", ciudad: "Arequipa", pais: "Perú", precio: "PEN 90.00 / hora", imagen: "../img/Futbol.webp", balon: "../img/Balon-2.webp", deporte: "Fútbol" },
//     // Balonmano Peru
//     { nombre: "Cancha Campo de Marte", ciudad: "Lima", pais: "Perú", precio: "PEN 100.00 / hora", imagen: "../img/Cancha-Balon-mano.webp", balon: "../img/Balon-Mano.webp", deporte: "Balón mano" },
//     // Tenis Perú
//     { nombre: "Cancha TenniSport", ciudad: "Lima", pais: "Perú", precio: "PEN 200.00 / hora", imagen: "../img/Tenis.webp", balon: "../img/TenisP.webp", deporte: "Tennis" },
//     // MLB Perú
//     { nombre: "Cancha RedDiamond ", ciudad: "Arequipa", pais: "Perú", precio: "PEN 180.00 / hora", imagen: "../img/Beisbol.webp", balon: "../img/BeisbolC.webp", deporte: "Beisbol" },
//     // NFL Peru
//     { nombre: "El Centinela", ciudad: "Lima", pais: "Perú", precio: "PEN 190.00 / hora", imagen: "../img/NFL.webp", balon: "../img/NFLC.webp", deporte: "Futbol Americano" },
// ];

// Subcategorías disponibles para Fútbol
const categoriasFutbol = [
    "Fútbol 5",
    "Fútbol 7",
    "Fútbol 8",
    "Fútbol 11"
];

const POR_PAGINA = 6;
let paginaActual = 1;
let canchasCatalogo = []; // Estado cargado desde Fly.io + base

// Para los filtros y funcion de pasar de pagina se ejecuta con get desde elementos del HTML
const galeria = document.getElementById("galeria-canchas");
const textoResultado = document.getElementById("resultado-texto");
const paginaInfo = document.getElementById("pagina-info");
const btnAnterior = document.getElementById("btn-anterior");
const btnSiguiente = document.getElementById("btn-siguiente");
const btnLimpiar = document.getElementById("btn-limpiar");
const filtroDeporte = document.getElementById("filtro-deporte");
const filtroPais = document.getElementById("filtro-pais");
const contenedorFiltroSubcategoria = document.getElementById("contenedor-filtro-subcategoria");
const filtroSubcategoria = document.getElementById("filtro-subcategoria");

// Optimiza las URLs de Cloudinary para que carguen más rápido sin perder calidad
function optimizarImagen(url) {
    if (typeof url === "string" && url.includes("res.cloudinary.com") && url.includes("/upload/") && !url.includes("f_auto")) {
        return url.replace("/upload/", "/upload/f_auto,q_auto,w_600/");
    }
    return url;
}

// Carga dinámicamente las categorías disponibles desde el catálogo unificado (nube + base)
function cargarFiltroDeportes() {
    const valorPrevio = filtroDeporte.value;
    // 1. Extraer deportes únicos desde canchasCatalogo y ordenarlos alfabéticamente
    const deportes = [...new Set(canchasCatalogo.map(c => c.categoria).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, "es"));

    // 2. Pintar opciones en el select
    filtroDeporte.innerHTML = '<option value="">Todos</option>';
    deportes.forEach(deporte => {
        filtroDeporte.insertAdjacentHTML("beforeend", `<option value="${deporte}">${deporte}</option>`);
    });
    if (valorPrevio) filtroDeporte.value = valorPrevio;
}

function actualizarFiltroSubcategorias() {
    filtroSubcategoria.innerHTML = '<option value="">Todas las modalidades</option>';

    if (filtroDeporte.value === "Fútbol") {
        contenedorFiltroSubcategoria.hidden = false;
        filtroSubcategoria.disabled = false;

        categoriasFutbol.forEach((subcategoria) => {
            filtroSubcategoria.insertAdjacentHTML(
                "beforeend",
                `<option value="${subcategoria}">${subcategoria}</option>`
            );
        });
    } else {
        contenedorFiltroSubcategoria.hidden = true;
        filtroSubcategoria.disabled = true;
        filtroSubcategoria.value = "";
    }
}

// para filtrar se investiga como dejar solo las canchas que cumplen los filtros elegidos
function filtrarCanchas() {
    const deporte = filtroDeporte.value;
    const subcategoria = filtroSubcategoria.value;
    const pais = filtroPais.value;

    // Filtra directamente sobre el estado cargado desde Fly.io + base
    return canchasCatalogo.filter(cancha =>
        (deporte === "" || cancha.categoria === deporte) &&
        (subcategoria === "" || cancha.subcategoria === subcategoria) &&
        (pais === "" || cancha.pais === pais)
    );
}

// Se crea cada tarjeta con HTML y JS
function crearTarjeta(cancha) {
    let categoriaCompleta = cancha.categoria;
    if (cancha.categoria === "Fútbol" && cancha.subcategoria) {
        categoriaCompleta += ` - ${cancha.subcategoria}`;
    }

    const precioFormateado = `${cancha.moneda} ${Number(cancha.valor).toLocaleString("es-CO")} / hora`;
    const direccion = String(cancha.direccion || "").trim() || "Dirección no registrada";
    // Se agrega ciudad y país a la búsqueda para evitar ubicaciones ambiguas.
    const ubicacionCompleta = `${direccion}, ${cancha.ciudad}, ${cancha.pais}`;
    // Si viene direccionUrl válida desde Aiven.io se reutiliza; si no, se arma la búsqueda en Google Maps
    const mapa = (cancha.direccionUrl && cancha.direccionUrl.startsWith("http"))
        ? `${cancha.direccionUrl}${cancha.direccionUrl.includes("?") ? "&" : "?"}output=embed`
        : `https://maps.google.com/maps?q=${encodeURIComponent(ubicacionCompleta)}&output=embed`;
    // Usa el ID numérico si viene de la base de datos en la nube, o el ID generado si es cancha base
    const idCancha = cancha.origen === "backend" ? cancha.id : crearId(cancha.nombre, cancha.ciudad);
    const imagenOptimizada = optimizarImagen(cancha.imagen);

    return `
        <div class="letter-card">
            <div class="card-inner">
                <div class="card-front">
                    <div class="card-foto-caja">
                        <img src="${imagenOptimizada}" alt="Cancha de ${cancha.categoria}" class="card-foto" loading="lazy">
                        <span class="etiqueta">${categoriaCompleta}</span>
                    </div>
                    <div class="card-datos">
                        <h2 class="card-nombre">${cancha.nombre}</h2>
                        <p class="card-pais">${cancha.pais}</p>
                        <p class="card-ciudad">${cancha.sede}</p>
                        <p class="card-precio">${precioFormateado}</p>
                        <button class="boton btn-reservar" data-id="${idCancha}" data-nombre="${cancha.nombre}">Reservar</button>
                    </div>
                </div>

                <div class="card-back">
                    <h3 class="back-nombre">${cancha.nombre}</h3>
                    <p class="detalle">${cancha.detalle || "Cancha deportiva disponible para reservar."}</p>
                    <!-- El mapa usa data-src para cargarse solo cuando el usuario voltea la tarjeta -->
                    <iframe class="mapa-cancha" title="Mapa de ubicación de ${cancha.nombre}"
                        data-src="${mapa}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
                        allowfullscreen></iframe>
                    <div class="direccion-cancha">
                        <p class="direccion-cancha">${direccion}</p>
                        <p><strong>Ciudad:</strong> ${cancha.ciudad}</p>
                        <p><strong>País:</strong> ${cancha.pais}</p>
                    </div>
                    <button class="boton boton-naranja btn-reservar" data-id="${idCancha}" data-nombre="${cancha.nombre}">Reservar ahora</button>
                </div>
            </div>
        </div>
    `;
}

// Funcion para mostrar tarjetas por pagina (revisar si se puede mostrar el icono del numero de pestaña a elegir)
function mostrarCanchas() {
    const lista = filtrarCanchas();
    const totalPaginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));

    if (paginaActual > totalPaginas) {
        paginaActual = totalPaginas;
    }

    const inicio = (paginaActual - 1) * POR_PAGINA;
    const canchasDeLaPagina = lista.slice(inicio, inicio + POR_PAGINA);

    galeria.classList.remove("hay-seleccion");

    if (canchasDeLaPagina.length === 0) {
        galeria.innerHTML = '<p class="sin-resultados">No hay canchas con esos filtros. Prueba quitando alguno.</p>';
    } else {
        galeria.innerHTML = canchasDeLaPagina.map(crearTarjeta).join("");
    }

    textoResultado.textContent = `${lista.length} canchas encontradas`;
    paginaInfo.textContent = `Página ${paginaActual} de ${totalPaginas}`;
    btnAnterior.disabled = paginaActual === 1;
    btnSiguiente.disabled = paginaActual === totalPaginas;
}

// Se investiga versatilidad de tarjetas y eventos al aplicar click

// Al cambiar un filtro volvemos a la página 1
filtroDeporte.addEventListener("change", () => { actualizarFiltroSubcategorias(); paginaActual = 1; mostrarCanchas(); });
filtroSubcategoria.addEventListener("change", () => { paginaActual = 1; mostrarCanchas(); });
filtroPais.addEventListener("change", () => { paginaActual = 1; mostrarCanchas(); });

btnLimpiar.addEventListener("click", () => {
    document.getElementById("filtros").reset();
    actualizarFiltroSubcategorias();
    paginaActual = 1;
    mostrarCanchas();
});

btnAnterior.addEventListener("click", () => { if (paginaActual > 1) { paginaActual--; mostrarCanchas(); } });
btnSiguiente.addEventListener("click", () => { paginaActual++; mostrarCanchas(); });

// Se selecciona (sobresale y gira) pero si se da otro clic la deselecciona.
// Revisar que no tarde en cargar sino volver a renderizar o cambiar de logica
galeria.addEventListener("click", (evento) => {
    const botonReservar = evento.target.closest(".btn-reservar");
    if (botonReservar) {
        // Lleva a reservas con esa cancha elegida; reservas.js la muestra y la deja seleccionada
        window.location.href = `reservas.html?cancha=${encodeURIComponent(botonReservar.dataset.id)}`;
        return;
    }

    const tarjeta = evento.target.closest(".letter-card");
    if (!tarjeta) return;

    const yaEstabaSeleccionada = tarjeta.classList.contains("seleccionada");

    // Aqui querySelectorAll nos permite quitar la selección de todas
    galeria.querySelectorAll(".letter-card").forEach(t => t.classList.remove("seleccionada", "flipped"));
    galeria.classList.remove("hay-seleccion");

    // Y seleccionamos la que sea para mirar (todavia el if es complejo)
    if (!yaEstabaSeleccionada) {
        tarjeta.classList.add("seleccionada", "flipped");
        galeria.classList.add("hay-seleccion");

        // Carga el iframe del mapa únicamente cuando la tarjeta gira por primera vez
        const iframe = tarjeta.querySelector("iframe[data-src]");
        if (iframe && !iframe.src) {
            iframe.src = iframe.dataset.src;
        }
    }
});

// Inicializa el catálogo pintando primero las canchas base al instante y luego sincronizando Fly.io
async function inicializarCatalogo() {
    // 1. Pintado inmediato con las canchas locales para evitar espera en blanco
    canchasCatalogo = Array.isArray(CANCHAS_BASE) ? [...CANCHAS_BASE] : [];
    cargarFiltroDeportes();
    actualizarFiltroSubcategorias();
    mostrarCanchas();

    // 2. Sincronización en segundo plano con las canchas activas de Fly.io + Aiven.io
    canchasCatalogo = await obtenerCanchas();
    cargarFiltroDeportes();
    actualizarFiltroSubcategorias();
    mostrarCanchas();
}

inicializarCatalogo();