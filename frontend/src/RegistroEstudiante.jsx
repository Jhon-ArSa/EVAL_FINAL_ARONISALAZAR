import { useState } from 'react'

const inicial = { codigo: '', dni: '', nombres: '', apellidos: '', correoElectronico: '', carreraProfesional: '' }
const campos = [
  { nombre: 'codigo', etiqueta: 'Código de estudiante', ejemplo: 'Ej. 2026001', max: 50 },
  { nombre: 'dni', etiqueta: 'DNI', ejemplo: 'Ej. 00123456', max: 30 },
  { nombre: 'nombres', etiqueta: 'Nombres', ejemplo: 'Ej. Ana María', max: 100 },
  { nombre: 'apellidos', etiqueta: 'Apellidos', ejemplo: 'Ej. Pérez García', max: 100 },
  { nombre: 'correoElectronico', etiqueta: 'Correo electrónico', ejemplo: 'nombre@ejemplo.com', max: 254, tipo: 'email' },
  { nombre: 'carreraProfesional', etiqueta: 'Carrera profesional', ejemplo: 'Ej. Ingeniería de sistemas', max: 150 },
]

export default function RegistroEstudiante({ sesion, cerrarSesion }) {
  const [datos, setDatos] = useState(inicial)
  const [cargando, setCargando] = useState(false)
  const [mensaje, setMensaje] = useState(null)

  async function guardar(evento) {
    evento.preventDefault()
    const limpio = Object.fromEntries(Object.entries(datos).map(([campo, valor]) => [campo, valor.trim()]))
    if (Object.values(limpio).some((valor) => !valor)) {
      setMensaje({ tipo: 'error', texto: 'Completa todos los campos antes de guardar.' })
      return
    }
    setMensaje(null)
    setCargando(true)
    try {
      const respuesta = await fetch('/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sesion.token}` },
        body: JSON.stringify(limpio),
      })
      if (respuesta.status === 401) {
        setMensaje({ tipo: 'error', texto: 'Tu sesión ha vencido. Cierra sesión y vuelve a ingresar.' })
      } else if (respuesta.status === 409) {
        setMensaje({ tipo: 'error', texto: 'El código o el DNI ya está registrado. Verifica los datos.' })
      } else if (respuesta.status === 400) {
        setMensaje({ tipo: 'error', texto: 'Revisa los datos ingresados y vuelve a intentarlo.' })
      } else if (!respuesta.ok) {
        setMensaje({ tipo: 'error', texto: 'No fue posible registrar al estudiante. Inténtalo de nuevo.' })
      } else {
        setDatos(inicial)
        setMensaje({ tipo: 'exito', texto: 'El estudiante se registró correctamente.' })
      }
    } catch {
      setMensaje({ tipo: 'error', texto: 'No pudimos conectar con el servidor. Inténtalo más tarde.' })
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="panel-estudiantes">
      <header className="barra-panel">
        <div className="marca marca-panel"><span className="marca-icono" aria-hidden="true">✦</span> Campus<span>360</span></div>
        <div className="usuario-panel"><span>{sesion.correo}</span><button type="button" className="cerrar-sesion" onClick={cerrarSesion}>Cerrar sesión</button></div>
      </header>
      <div className="contenido-panel">
        <p className="ruta-panel">Gestión académica <span>/</span> Estudiantes</p>
        <div className="encabezado-panel"><span className="sobretexto">ESTUDIANTES</span><h1>Registrar estudiante<span className="punto">.</span></h1><p>Completa los datos para agregar un nuevo estudiante.</p></div>
        <section className="formulario-panel" aria-labelledby="titulo-datos">
          <div className="encabezado-formulario"><div><h2 id="titulo-datos">Información del estudiante</h2><p>Todos los campos son obligatorios.</p></div><span aria-hidden="true">✳</span></div>
          <form onSubmit={guardar}>
            <div className="rejilla-campos">
              {campos.map((campo) => (
                <div key={campo.nombre}>
                  <label htmlFor={campo.nombre}>{campo.etiqueta}</label>
                  <div className="campo"><input id={campo.nombre} name={campo.nombre} type={campo.tipo || 'text'} placeholder={campo.ejemplo} maxLength={campo.max} value={datos[campo.nombre]} onChange={(e) => setDatos({ ...datos, [campo.nombre]: e.target.value })} required /></div>
                </div>
              ))}
            </div>
            {mensaje && <p className={mensaje.tipo === 'error' ? 'error' : 'exito'} role={mensaje.tipo === 'error' ? 'alert' : 'status'}>{mensaje.texto}</p>}
            <div className="acciones-panel"><button className="boton-principal" type="submit" disabled={cargando}>{cargando ? 'Guardando...' : 'Registrar estudiante'} <span aria-hidden="true">→</span></button></div>
          </form>
        </section>
      </div>
    </main>
  )
}
