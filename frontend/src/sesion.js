const CLAVE_SESION = 'campus360_sesion'

export function leerSesion() {
  try {
    const sesion = JSON.parse(localStorage.getItem(CLAVE_SESION))
    if (typeof sesion?.token === 'string' && sesion.token && typeof sesion.correo === 'string' && Number.isFinite(sesion.venceEn) && sesion.venceEn > Date.now()) return sesion
    localStorage.removeItem(CLAVE_SESION)
  } catch {
    try { localStorage.removeItem(CLAVE_SESION) } catch { /* almacenamiento no disponible */ }
  }
  return null
}

export function guardarSesion(sesion) {
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion))
}

export function borrarSesion() {
  try { localStorage.removeItem(CLAVE_SESION) } catch { /* almacenamiento no disponible */ }
}

export async function solicitudAutenticada(url, token, opciones = {}) {
  const headers = new Headers(opciones.headers)
  headers.set('Authorization', `Bearer ${token}`)
  return fetch(url, { ...opciones, headers })
}
