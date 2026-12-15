import { useEffect, useState } from 'react'
import RegistroEstudiante from './RegistroEstudiante.jsx'
import { borrarSesion, guardarSesion, leerSesion } from './sesion.js'

export default function App() {
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [mostrar, setMostrar] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [sesion, setSesion] = useState(leerSesion)

  function cerrarSesion(vencida = false) {
    borrarSesion()
    setSesion(null)
    setCorreo('')
    setContrasena('')
    setError(vencida ? 'Tu sesión ha vencido. Inicia sesión de nuevo.' : '')
  }

  useEffect(() => {
    if (!sesion) return
    let temporizador
    const comprobarVencimiento = () => {
      const tiempo = sesion.venceEn - Date.now()
      if (tiempo <= 0) cerrarSesion(true)
      else temporizador = setTimeout(comprobarVencimiento, Math.min(tiempo, 2147483647))
    }
    comprobarVencimiento()
    return () => clearTimeout(temporizador)
  }, [sesion])

  useEffect(() => {
    const sincronizar = (evento) => {
      if (evento.key === 'campus360_sesion' || evento.key === null) setSesion(leerSesion())
    }
    window.addEventListener('storage', sincronizar)
    return () => window.removeEventListener('storage', sincronizar)
  }, [])

  async function iniciarSesion(evento) {
    evento.preventDefault()
    setError('')
    setCargando(true)
    try {
      const respuesta = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: correo.trim(), password: contrasena }),
      })
      if (respuesta.status === 401) {
        setError('El correo o la contraseña son incorrectos.')
        return
      }
      if (!respuesta.ok) {
        setError('No fue posible iniciar sesión. Revisa tus datos e inténtalo de nuevo.')
        return
      }
      const datos = await respuesta.json()
      if (!datos.token || !Number.isFinite(datos.expiraEn) || datos.expiraEn <= 0) throw new Error('Respuesta sin token válido')
      const nuevaSesion = { token: datos.token, correo: correo.trim(), venceEn: Date.now() + datos.expiraEn * 1000 }
      try {
        guardarSesion(nuevaSesion)
      } catch {
        setError('No se pudo guardar la sesión en este navegador. Comprueba que el almacenamiento esté habilitado.')
        return
      }
      setSesion(nuevaSesion)
      setContrasena('')
    } catch {
      setError('No pudimos conectar con el servidor. Inténtalo más tarde.')
    } finally {
      setCargando(false)
    }
  }

  if (sesion) {
    return <RegistroEstudiante sesion={sesion} cerrarSesion={() => cerrarSesion()} sesionVencida={() => cerrarSesion(true)} />
  }

  return (
    <main className="pagina">
      <section className="presentacion" aria-label="Bienvenida">
        <div className="marca"><span className="marca-icono" aria-hidden="true">✦</span> Campus<span>360</span></div>
        <div className="mensaje">
          <span className="insignia"><span /> TU ESPACIO ACADÉMICO</span>
          <h1>Todo empieza con un <em>gran futuro.</em></h1>
          <p>Un espacio pensado para mantener tu información académica organizada y siempre a tu alcance.</p>
          <div className="detalle"><span className="detalle-icono" aria-hidden="true">✓</span><span>Tu información, en un solo lugar</span></div>
        </div>
        <p className="pie-presentacion">HECHO PARA ACOMPAÑAR TU CAMINO <span>✳</span></p>
        <div className="circulo circulo-uno" aria-hidden="true" /><div className="circulo circulo-dos" aria-hidden="true" />
      </section>
      <section className="acceso" aria-label="Acceso a la plataforma">
        <div className="marca marca-movil"><span className="marca-icono" aria-hidden="true">✦</span> Campus<span>360</span></div>
        <div className="tarjeta">
            <>
              <div className="icono-acceso" aria-hidden="true">↗</div>
              <span className="sobretexto">QUÉ GUSTO VERTE DE NUEVO</span>
              <h2>Inicia sesión<span className="punto">.</span></h2>
              <p className="subtitulo">Ingresa tus datos para acceder a tu cuenta.</p>
              <form onSubmit={iniciarSesion}>
                <label htmlFor="correo">Correo electrónico</label>
                <div className="campo"><span aria-hidden="true">✉</span><input id="correo" type="email" autoComplete="username" placeholder="nombre@ejemplo.com" value={correo} onChange={(e) => setCorreo(e.target.value)} required /></div>
                <label htmlFor="contrasena">Contraseña</label>
                <div className="campo"><span aria-hidden="true">♙</span><input id="contrasena" type={mostrar ? 'text' : 'password'} autoComplete="current-password" placeholder="Ingresa tu contraseña" value={contrasena} onChange={(e) => setContrasena(e.target.value)} minLength={8} maxLength={72} required /><button className="mostrar" type="button" aria-label={mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setMostrar(!mostrar)}>{mostrar ? 'Ocultar' : 'Mostrar'}</button></div>
                {error && <p className="error" role="alert">{error}</p>}
                <button className="boton-principal" type="submit" disabled={cargando}>{cargando ? 'Ingresando...' : 'Ingresar a mi cuenta'} <span aria-hidden="true">→</span></button>
              </form>
              <p className="ayuda">¿Necesitas acceso? <strong>Contacta al administrador.</strong></p>
            </>
        </div>
        <footer>© {new Date().getFullYear()} Campus360 <span>·</span> Tu camino, más claro.</footer>
      </section>
    </main>
  )
}
