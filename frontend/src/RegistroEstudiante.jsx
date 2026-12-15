import { useEffect, useState } from 'react'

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
  const [estudiantes, setEstudiantes] = useState([])
  const [cargandoLista, setCargandoLista] = useState(true)
  const [errorLista, setErrorLista] = useState('')
  const [actualizacion, setActualizacion] = useState(0)
  const [editandoId, setEditandoId] = useState(null)
  const [eliminandoId, setEliminandoId] = useState(null)
  const [mensajeTabla, setMensajeTabla] = useState(null)

  function editar(estudiante) {
    setDatos(Object.fromEntries(campos.map(({ nombre }) => [nombre, estudiante[nombre] ?? ''])))
    setEditandoId(estudiante.id)
    setMensaje(null)
    setMensajeTabla(null)
    document.getElementById('titulo-datos')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function cancelarEdicion() {
    setEditandoId(null)
    setDatos(inicial)
    setMensaje(null)
  }

  async function eliminar(estudiante) {
    if (!window.confirm(`¿Deseas eliminar a ${estudiante.nombres} ${estudiante.apellidos}?`)) return
    setEliminandoId(estudiante.id)
    setMensajeTabla(null)
    try {
      const respuesta = await fetch(`/students/${estudiante.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${sesion.token}` },
      })
      if (respuesta.status === 401) throw new Error('Tu sesión ha vencido. Cierra sesión y vuelve a ingresar.')
      if (respuesta.status === 404) {
        setActualizacion((valor) => valor + 1)
        throw new Error('El estudiante ya no existe. Se actualizará la lista.')
      }
      if (!respuesta.ok) throw new Error('No fue posible eliminar al estudiante. Inténtalo de nuevo.')
      if (editandoId === estudiante.id) cancelarEdicion()
      setMensajeTabla({ tipo: 'exito', texto: 'El estudiante se eliminó correctamente.' })
      setActualizacion((valor) => valor + 1)
    } catch (error) {
      setMensajeTabla({ tipo: 'error', texto: error.message === 'Failed to fetch' ? 'No pudimos conectar con el servidor.' : error.message })
    } finally {
      setEliminandoId(null)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    async function cargarEstudiantes() {
      setCargandoLista(true)
      setErrorLista('')
      try {
        const respuesta = await fetch('/students', {
          headers: { Authorization: `Bearer ${sesion.token}` },
          signal: controller.signal,
        })
        if (respuesta.status === 401) throw new Error('Tu sesión ha vencido. Cierra sesión y vuelve a ingresar.')
        if (!respuesta.ok) throw new Error('No fue posible cargar los estudiantes.')
        const lista = await respuesta.json()
        if (!Array.isArray(lista)) throw new Error('La respuesta del servidor no es válida.')
        setEstudiantes(lista)
      } catch (error) {
        if (error.name !== 'AbortError') setErrorLista(error.message === 'Failed to fetch' ? 'No pudimos conectar con el servidor.' : error.message)
      } finally {
        if (!controller.signal.aborted) setCargandoLista(false)
      }
    }
    cargarEstudiantes()
    return () => controller.abort()
  }, [sesion.token, actualizacion])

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
      const respuesta = await fetch(editandoId === null ? '/students' : `/students/${editandoId}`, {
        method: editandoId === null ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sesion.token}` },
        body: JSON.stringify(limpio),
      })
      if (respuesta.status === 401) {
        setMensaje({ tipo: 'error', texto: 'Tu sesión ha vencido. Cierra sesión y vuelve a ingresar.' })
      } else if (respuesta.status === 409) {
        setMensaje({ tipo: 'error', texto: 'El código o el DNI ya está registrado. Verifica los datos.' })
      } else if (respuesta.status === 400) {
        setMensaje({ tipo: 'error', texto: 'Revisa los datos ingresados y vuelve a intentarlo.' })
      } else if (respuesta.status === 404 && editandoId !== null) {
        setMensaje({ tipo: 'error', texto: 'El estudiante ya no existe. Cancela la edición y actualiza la lista.' })
        setActualizacion((valor) => valor + 1)
      } else if (!respuesta.ok) {
        setMensaje({ tipo: 'error', texto: 'No fue posible guardar al estudiante. Inténtalo de nuevo.' })
      } else {
        setDatos(inicial)
        setMensaje({ tipo: 'exito', texto: editandoId === null ? 'El estudiante se registró correctamente.' : 'El estudiante se actualizó correctamente.' })
        setEditandoId(null)
        setActualizacion((valor) => valor + 1)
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
        <div className="encabezado-panel"><span className="sobretexto">ESTUDIANTES</span><h1>Gestión de estudiantes<span className="punto">.</span></h1><p>Registra y administra la información de tus estudiantes.</p></div>
        <section className="formulario-panel" aria-labelledby="titulo-datos">
          <div className="encabezado-formulario"><div><h2 id="titulo-datos">{editandoId === null ? 'Registrar estudiante' : 'Editar estudiante'}</h2><p>Todos los campos son obligatorios.</p></div><span aria-hidden="true">✳</span></div>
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
            <div className="acciones-panel">{editandoId !== null && <button className="cancelar-edicion" type="button" disabled={cargando} onClick={cancelarEdicion}>Cancelar</button>}<button className="boton-principal" type="submit" disabled={cargando}>{cargando ? 'Guardando...' : editandoId === null ? 'Registrar estudiante' : 'Guardar cambios'} <span aria-hidden="true">→</span></button></div>
          </form>
        </section>
        <section className="tabla-panel" aria-labelledby="titulo-lista">
          <div className="encabezado-lista"><div><span className="sobretexto">DIRECTORIO ACADÉMICO</span><h2 id="titulo-lista">Estudiantes registrados</h2><p>Consulta los estudiantes de la plataforma.</p></div><span className="contador">{estudiantes.length} {estudiantes.length === 1 ? 'estudiante' : 'estudiantes'}</span></div>
          {mensajeTabla && <div className="mensaje-tabla"><p className={mensajeTabla.tipo === 'error' ? 'error' : 'exito'} role={mensajeTabla.tipo === 'error' ? 'alert' : 'status'}>{mensajeTabla.texto}</p></div>}
          {cargandoLista ? <p className="estado-lista" role="status">Cargando estudiantes...</p> : errorLista ? (
            <div className="estado-lista"><p className="error" role="alert">{errorLista}</p><button className="cerrar-sesion reintentar" type="button" onClick={() => setActualizacion((valor) => valor + 1)}>Reintentar</button></div>
          ) : estudiantes.length === 0 ? <p className="estado-lista">Todavía no hay estudiantes registrados.</p> : (
            <div className="tabla-desplazable"><table><thead><tr><th scope="col">Código</th><th scope="col">DNI</th><th scope="col">Estudiante</th><th scope="col">Correo electrónico</th><th scope="col">Carrera profesional</th><th scope="col">Acciones</th></tr></thead><tbody>{estudiantes.map((estudiante) => <tr key={estudiante.id}><td className="codigo-tabla">{estudiante.codigo}</td><td>{estudiante.dni}</td><td className="nombre-tabla">{estudiante.nombres} {estudiante.apellidos}</td><td>{estudiante.correoElectronico}</td><td>{estudiante.carreraProfesional}</td><td><div className="acciones-tabla"><button type="button" disabled={cargando || eliminandoId !== null} aria-label={`Editar a ${estudiante.nombres} ${estudiante.apellidos}`} onClick={() => editar(estudiante)}>Editar</button><button type="button" className="eliminar" disabled={cargando || eliminandoId !== null} aria-label={`Eliminar a ${estudiante.nombres} ${estudiante.apellidos}`} onClick={() => eliminar(estudiante)}>{eliminandoId === estudiante.id ? 'Eliminando...' : 'Eliminar'}</button></div></td></tr>)}</tbody></table></div>
          )}
        </section>
      </div>
    </main>
  )
}
