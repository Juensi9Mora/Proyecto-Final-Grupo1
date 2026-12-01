// Verificar que la sesión este activa al cargar la página
const sesionActiva = JSON.parse(
    localStorage.getItem("usuarioActivo") || "null",
);
if (!sesionActiva) {
    window.location.href = "inicio_sesion.html";
}

const $ = (selector) => document.querySelector(selector);

// Busca el registro completo del usuario (teléfono, fecha de registro...) en la lista global.
function obtenerUsuarioRegistrado() {
    const usuarios = JSON.parse(
        localStorage.getItem("usuariosRegistrados") || "[]",
    );
    return (
        usuarios.find((u) => u.id === sesionActiva.id) ||
        usuarios.find((u) => u.correo === sesionActiva.correo) ||
        {}
    );
}
const usuarioRegistrado = obtenerUsuarioRegistrado();

// La clave del perfil va ligada al id del usuario (no cambia si edita su correo).
const STORAGE_KEY = `miCanchaPerfil_${sesionActiva.id || sesionActiva.correo}`;
// Migrar datos guardados con la clave antigua (por correo), si existen.
const CLAVE_ANTIGUA = `miCanchaPerfil_${sesionActiva.correo}`;
if (
    CLAVE_ANTIGUA !== STORAGE_KEY &&
    !localStorage.getItem(STORAGE_KEY) &&
    localStorage.getItem(CLAVE_ANTIGUA)
) {
    localStorage.setItem(STORAGE_KEY, localStorage.getItem(CLAVE_ANTIGUA));
    localStorage.removeItem(CLAVE_ANTIGUA);
}

// Estado inicial de un CLIENTE recién registrado: sin reservas, favoritos ni canchas.
function crearDatosIniciales() {
    return {
        profile: { name: "", email: "", phone: "", city: "Bogotá", since: "" },
        role: "deportista",
        reservations: [],
        favorites: [],
        courts: [],
    };
}
// Lee las reservas reales (página RESERVAS) y deja solo las del usuario logueado,
// convertidas al formato que usa el perfil.
function leerMisReservas() {
    const todas = JSON.parse(
        localStorage.getItem("reservasConfirmadas") || "[]",
    );
    const hoy = dateKey(new Date());
    const esAdmin = sesionActiva.rol === "admin";

    return todas
        .filter((r) => esAdmin || r.usuarioId === sesionActiva.id)
        .map((r) => ({
            id: r.id,
            court: r.nombre,
            date: r.fecha,
            time: `${String(r.inicio).padStart(2, "0")}:00`,
            sport: `${r.horas} ${r.horas === 1 ? "hora" : "horas"}`,
            client: r.usuario || "Cliente",
            phone: r.telefono || "",
            status: r.estado || (r.fecha < hoy ? "realizada" : "confirmada"),
        }));
}
// Lee las canchas registradas en la página de Administración (cuaderno "canchasMiCancha").
function leerCanchasAdmin() {
    const canchas = JSON.parse(localStorage.getItem("canchasMiCancha") || "[]");

    return canchas.map((c) => ({
        name: c.nombre,
        type: c.subcategoria ? c.subcategoria : c.categoria,
    }));
}

function loadData() {
    let base = crearDatosIniciales();
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
        if (saved)
            base = {
                ...base,
                ...saved,
                profile: { ...base.profile, ...saved.profile },
            };
    } catch (error) {
        console.warn("No se pudo leer el perfil guardado:", error);
    }

    // Los datos de cuenta siempre vienen del usuario logueado (sesión + registro).
    base.profile.name =
        sesionActiva.nombre || usuarioRegistrado.nombre || "Usuario";
    base.profile.email = sesionActiva.correo || usuarioRegistrado.correo || "";
    base.profile.phone =
        sesionActiva.telefono || usuarioRegistrado.telefono || "";
    base.profile.city =
        sesionActiva.ciudad || usuarioRegistrado.ciudad || base.profile.city;
    base.profile.since = usuarioRegistrado.creado || "";
    // Las reservas vienen de la página RESERVAS (cuaderno "reservasConfirmadas").
    base.reservations = leerMisReservas();
    base.courts = leerCanchasAdmin();
    // El rol viene de la cuenta: el admin ve el perfil de propietario, los demás de deportista.
    base.role = sesionActiva.rol === "admin" ? "propietario" : "deportista";
    return base;
}

let data = loadData();

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getInitials(name) {
    return (
        (name || "")
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join("") || "?"
    );
}

function formatSince(isoString) {
    if (!isoString) return "—";
    return new Intl.DateTimeFormat("es-CO", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date(isoString));
}

function formatDate(dateString) {
    const date = new Date(`${dateString}T12:00:00`);
    return new Intl.DateTimeFormat("es-CO", {
        weekday: "short",
        day: "numeric",
        month: "short",
    }).format(date);
}

// Devuelve la clave ISO de la semana: año-semana.
// La semana comienza el lunes.
function getISOWeekKey(dateString) {
    const date = new Date(`${dateString}T12:00:00`);
    const utcDate = new Date(
        Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
    );
    const day = utcDate.getUTCDay() || 7;
    utcDate.setUTCDate(utcDate.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
    const week = Math.ceil(((utcDate - yearStart) / 86400000 + 1) / 7);
    return `${utcDate.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

function getMonday(date) {
    const copy = new Date(date);
    copy.setHours(12, 0, 0, 0);
    const day = (copy.getDay() + 6) % 7;
    copy.setDate(copy.getDate() - day);
    return copy;
}

function addDays(date, days) {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + days);
    return copy;
}

function dateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function completedWeekKeys() {
    return new Set(
        data.reservations
            .filter((reservation) => reservation.status === "realizada")
            .map((reservation) => getISOWeekKey(reservation.date)),
    );
}

function calculateStreak() {
    const completedWeeks = completedWeekKeys();
    const currentWeek = getISOWeekKey(dateKey(new Date()));
    const previousWeek = getISOWeekKey(
        dateKey(addDays(getMonday(new Date()), -1)),
    );

    // Si todavía no hay actividad esta semana, se conserva la racha
    // de la semana anterior mientras la semana actual siga en curso.
    let anchor = completedWeeks.has(currentWeek)
        ? currentWeek
        : completedWeeks.has(previousWeek)
          ? previousWeek
          : null;

    if (!anchor) return 0;

    let streak = 0;
    let cursor = anchor;
    while (completedWeeks.has(cursor)) {
        streak++;
        cursor = previousISOWeek(cursor);
    }
    return streak;
}

function previousISOWeek(weekKey) {
    const [yearPart, weekPart] = weekKey.split("-W");
    const year = Number(yearPart);
    const week = Number(weekPart);
    if (week > 1) return `${year}-W${String(week - 1).padStart(2, "0")}`;
    const lastWeek = getISOWeekKey(`${year - 1}-12-31`);
    return lastWeek;
}

function renderProfile() {
    const { profile, role } = data;
    $("#welcomeName").textContent = profile.name.split(" ")[0];
    $("#profileName").textContent = profile.name;
    $("#profileEmail").textContent = profile.email;
    $("#profileRole").textContent =
        role === "deportista"
            ? "Deportista · Cuenta personal"
            : "Propietario · Administrador";
    $("#profileAvatar").textContent = getInitials(profile.name);
    $("#detailName").textContent = profile.name;
    $("#detailEmail").textContent = profile.email;
    $("#detailPhone").textContent = profile.phone || "—";
    $("#detailCity").textContent = profile.city;
    $("#detailSince").textContent = formatSince(profile.since);
    document.title = `Mi Cancha | ${profile.name}`;

    const isOwner = role === "propietario";
    $("#statOneLabel").textContent = isOwner
        ? "Reservas recibidas"
        : "Reservas realizadas";
    $("#statOne").textContent = isOwner
        ? data.reservations.filter((r) => r.status !== "cancelada").length
        : data.reservations.filter((r) => r.status === "realizada").length;
    $("#statThreeLabel").textContent = isOwner
        ? "Canchas registradas"
        : "Canchas favoritas";
    $("#statThree").textContent = isOwner
        ? data.courts.length
        : data.favorites.length;
    $("#sideTitle").textContent = isOwner ? "Datos del negocio" : "Mis datos";
    $("#quickTitle").textContent = isOwner ? "Mis espacios" : "Mis favoritos";
    $("#mainSectionTitle").textContent = isOwner
        ? "Reservas recibidas"
        : "Próximas reservas";
    $("#ownerPanel").classList.toggle("hidden", !isOwner);
    $("#addBookingBtn").classList.toggle("hidden", isOwner);
    renderBookings();
    renderQuickList();
    renderCourts();
    renderStreak();
}

function renderBookings() {
    const list = $("#bookingList");
    const isOwner = data.role === "propietario";
    const reservations = [...data.reservations].sort((a, b) =>
        a.date.localeCompare(b.date),
    );
    const visible = isOwner
        ? reservations.filter((r) => r.status !== "cancelada")
        : reservations.filter(
              (r) => r.status !== "realizada" && r.status !== "cancelada",
          );

    if (!visible.length) {
        list.innerHTML = `<div class="empty-state">No tienes reservas próximas. ¡Puedes crear una nueva!</div>`;
        return;
    }

    list.innerHTML = visible
        .map((r) => {
            const statusLabel = {
                confirmada: "Confirmada",
                pendiente: "Pendiente",
                realizada: "Realizada",
                cancelada: "Cancelada",
            }[r.status];
            return `
         <article class="booking-card" data-id="${escapeHTML(r.id)}">
            <div class="booking-info">
            <h3>${escapeHTML(r.court)}</h3>
            <div class="booking-meta">
                <span><i class="bi bi-calendar3" aria-hidden="true"></i> ${formatDate(r.date)}</span>
                <span><i class="bi bi-clock" aria-hidden="true"></i> ${escapeHTML(r.time)}</span>
                <span><i class="bi bi-trophy" aria-hidden="true"></i> ${escapeHTML(r.sport)}</span>
                ${isOwner ? `<span><i class="bi bi-person" aria-hidden="true"></i> ${escapeHTML(r.client)}</span>` : ""}
                ${isOwner && r.phone ? `<span><i class="bi bi-telephone" aria-hidden="true"></i> ${escapeHTML(r.phone)}</span>` : ""}
            </div>
            </div>
            <div class="booking-actions">
            <span class="status ${r.status}">${statusLabel}</span>
            </div>
        </article>`;
        })
        .join("");

    // Al hacer clic en una reserva, abrir su detalle.
    list.querySelectorAll(".booking-card").forEach((card) => {
        card.addEventListener("click", () => openDetailDialog(card.dataset.id));
    });

}

// Guarda cuál reserva está abierta (la usarán Actualizar y Eliminar).
let reservaSeleccionadaId = null;

function openDetailDialog(id) {
    const reserva = data.reservations.find((r) => r.id === id);
    if (!reserva) return;

    reservaSeleccionadaId = id;
    $("#detailCourt").textContent = reserva.court;
    $("#detailDate").textContent = formatDate(reserva.date);
    $("#detailTime").textContent = reserva.time;
    $("#detailHours").textContent = reserva.sport;
    $("#detailClient").textContent = reserva.client;
    $("#detailClientPhone").textContent = reserva.phone || "—";

    // El cliente solo puede cancelar; "Realizada" solo la marca el admin.
    const esAdmin = data.role === "propietario";
    const opcionRealizada = $('#detailStatus option[value="realizada"]');
    opcionRealizada.hidden = !esAdmin;
    opcionRealizada.disabled = !esAdmin;
    $("#deleteBookingBtn").classList.toggle("hidden", !esAdmin);
    $("#detailStatus").value = reserva.status;
    $("#detailDialog").showModal();
}

function renderQuickList() {
    const items = data.role === "propietario" ? data.courts : data.favorites;
    $("#quickList").innerHTML = items.length
        ? items
              .map(
                  (item) => `
        <div class="quick-item">
        <div class="quick-thumb"><i class="bi bi-trophy" aria-hidden="true"></i></div>
        <div><strong>${escapeHTML(item.name)}</strong><span>${escapeHTML(item.type)}</span></div>
        </div>`,
              )
              .join("")
        : `<p class="muted">Todavía no hay elementos registrados.</p>`;
}

function renderCourts() {
    $("#courtList").innerHTML = data.courts
        .map(
            (court) => `
        <div class="court-item"><strong>${escapeHTML(court.name)}</strong><span>${escapeHTML(court.type)} · Espacio registrado</span></div>
    `,
        )
        .join("");
}

function renderStreak() {
    const streak = calculateStreak();
    $("#currentStreak").textContent = streak;
    $("#streakBig").textContent = streak;
    $("#streakMessage").textContent =
        streak > 0
            ? `¡Muy bien! Llevas ${streak} semana${streak === 1 ? "" : "s"} consecutiva${streak === 1 ? "" : "s"} con reservas completadas.`
            : "Aún no tienes una racha activa. Completa una reserva esta semana para comenzar.";

    const weeks = [];
    const mondayThisWeek = getMonday(new Date());
    for (let offset = 3; offset >= 0; offset--) {
        const monday = addDays(mondayThisWeek, -7 * offset);
        const key = getISOWeekKey(dateKey(monday));
        const active = completedWeekKeys().has(key);
        weeks.push({
            label: offset === 0 ? "Esta semana" : `Hace ${offset} sem.`,
            active,
        });
    }

    $("#weekTrack").innerHTML = weeks
        .map(
            (week) => `
        <div class="week-item ${week.active ? "done" : ""}">
        <strong>${week.active ? '<i class="bi bi-check-lg" aria-hidden="true"></i> ' : ""}${week.label}</strong>
        <span>${week.active ? "Reserva completada" : "Sin actividad"}</span>
        </div>`,
        )
        .join("");
}

function escapeHTML(value) {
    return String(value).replace(
        /[&<>"']/g,
        (char) =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;",
            })[char],
    );
}

// Abrir edición del perfil.
function openProfileDialog() {
    $("#nameInput").value = data.profile.name;
    $("#emailInput").value = data.profile.email;
    $("#phoneInput").value = data.profile.phone;
    $("#cityInput").value = data.profile.city;
    $("#profileError").textContent = "";
    $("#profileDialog").showModal();
}
$("#editProfileBtn").addEventListener("click", openProfileDialog);
$("#sideEditBtn").addEventListener("click", openProfileDialog);

$("#profileForm").addEventListener("submit", (event) => {
    // Los botones "Cancelar" y "×" cierran el diálogo sin guardar.
    if (event.submitter && event.submitter.value === "cancel") return;
    event.preventDefault();
    const nuevoNombre = $("#nameInput").value.trim();
    const nuevoCorreo = $("#emailInput").value.trim().toLowerCase();
    const nuevoTelefono = $("#phoneInput").value.replaceAll(" ", "");
    const nuevaCiudad = $("#cityInput").value.trim();

    const usuarios = JSON.parse(
        localStorage.getItem("usuariosRegistrados") || "[]",
    );
    const correoOcupado = usuarios.some(
        (u) => u.correo === nuevoCorreo && u.id !== sesionActiva.id,
    );
    if (correoOcupado) {
        $("#profileError").textContent =
            "Ese correo ya pertenece a otra cuenta.";
        return;
    }

    data.profile.name = nuevoNombre;
    data.profile.email = nuevoCorreo;
    data.profile.phone = nuevoTelefono;
    data.profile.city = nuevaCiudad;
    saveData();

    // Actualizar sesión activa y lista global de usuarios
    sesionActiva.nombre = nuevoNombre;
    sesionActiva.correo = nuevoCorreo;
    sesionActiva.telefono = nuevoTelefono;
    sesionActiva.ciudad = nuevaCiudad;
    localStorage.setItem("usuarioActivo", JSON.stringify(sesionActiva));

    const idx = usuarios.findIndex((u) => u.id === sesionActiva.id);
    if (idx !== -1) {
        usuarios[idx] = {
            ...usuarios[idx],
            nombre: nuevoNombre,
            correo: nuevoCorreo,
            telefono: nuevoTelefono,
            ciudad: nuevaCiudad,
        };
        localStorage.setItem("usuariosRegistrados", JSON.stringify(usuarios));
    }

    $("#profileDialog").close();
    renderProfile();
});

// Cerrar sesión.
$("#logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("usuarioActivo");
    localStorage.removeItem("tokenActivo"); 
    localStorage.removeItem("usuarioMiCancha");
    window.location.href = "inicio_sesion.html";
});

// Nueva reserva: llevar al cliente al catálogo para elegir una cancha real.
$("#addBookingBtn").addEventListener("click", () => {
    window.location.href = "catalogo-canchas.html";
});

// Registrar cancha: llevar al admin a la página de Administración.
$("#addCourtBtn").addEventListener("click", () => {
    window.location.href = "panel_admin.html";
});

// Actualizar: guardar el nuevo estado en la reserva real.
$("#detailForm").addEventListener("submit", (event) => {
    if (event.submitter && event.submitter.value === "cancel") return;
    event.preventDefault();

    const confirmadas = JSON.parse(
        localStorage.getItem("reservasConfirmadas") || "[]",
    );
    const reserva = confirmadas.find((r) => r.id === reservaSeleccionadaId);

    if (reserva) {
        reserva.estado = $("#detailStatus").value;
        localStorage.setItem(
            "reservasConfirmadas",
            JSON.stringify(confirmadas),
        );
    }

    data.reservations = leerMisReservas();
    $("#detailDialog").close();
    renderProfile();
});

// Eliminar (solo admin): borra la reserva para siempre, preguntando antes.
$("#deleteBookingBtn").addEventListener("click", () => {
    const seguro = confirm("¿Seguro que quieres eliminar esta reserva? Esto no se puede deshacer.");
    if (!seguro) return;

    const confirmadas = JSON.parse(localStorage.getItem("reservasConfirmadas") || "[]");
    const restantes = confirmadas.filter((r) => r.id !== reservaSeleccionadaId);
    localStorage.setItem("reservasConfirmadas", JSON.stringify(restantes));

    data.reservations = leerMisReservas();
    $("#detailDialog").close();
    renderProfile();
});

renderProfile();
