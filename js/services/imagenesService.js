/* SERVICIO DE IMÁGENES: sube archivos a Cloudinary y devuelve su URL segura */
const CLOUD_NAME = "hg1j7l69";
const UPLOAD_PRESET = "wge8rhnh";

export async function subirImagen(archivo) {
    if (!archivo) {
        throw new Error("No se seleccionó ninguna imagen.");
    }

    const formData = new FormData();
    formData.append("file", archivo);
    formData.append("upload_preset", UPLOAD_PRESET);

    let respuesta;
    try {
        respuesta = await fetch(
            `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
            {
                method: "POST",
                body: formData,
            }
        );
    } catch {
        throw new Error("No se pudo conectar con Cloudinary para subir la imagen.");
    }

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        const detalle = datos?.error?.message || "Error al subir la imagen a Cloudinary.";
        throw new Error(detalle);
    }

    return datos.secure_url;
}