import { useEffect, useState } from 'react'

export default function App() {
  const [estado, setEstado] = useState('Comprobando conexión con el backend...')

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/estado', { signal: controller.signal })
      .then((respuesta) => {
        if (respuesta.status === 401) throw new Error('La API está protegida; inicia sesión para acceder.')
        if (!respuesta.ok) throw new Error('No se pudo conectar con el backend.')
        return respuesta.json()
      })
      .then((datos) => setEstado(datos.mensaje))
      .catch((error) => {
        if (error.name !== 'AbortError') setEstado(error.message)
      })
    return () => controller.abort()
  }, [])

  return (
    <main className="contenedor">
      <span className="etiqueta">BASE DEL PROYECTO</span>
      <h1>Bienvenido a tu web inteligente</h1>
      <p>Esta es la base para construir tu aplicación con React, Spring Boot y MySQL.</p>
      <div className="estado"><strong>Estado de la conexión</strong><p aria-live="polite">{estado}</p></div>
    </main>
  )
}
