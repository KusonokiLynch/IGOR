import Alert, { type AlertColor } from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import { useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router'
import { comoErrorApi, type ErrorApi } from '../../api'
import { Campo } from '../../componentes/Campo'
import { CampoContrasena } from '../../componentes/CampoContrasena'
import { Formulario } from '../../componentes/Formulario'
import { type Sesion, useSesion } from '../../sesion/contexto'
import { SIN_CONEXION } from '../../textos'

interface Aviso {
  tipo: AlertColor
  texto: string
}

/** Lo que otras páginas le pasan a esta al redirigir. */
interface EstadoDeRuta {
  desde?: string
  exito?: string
}

const hora = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Bogota' })

function avisoDeError({ estado, problema }: ErrorApi): Aviso {
  switch (problema.codigo) {
    case 'CREDENCIALES':
      return { tipo: 'error', texto: 'Correo o contraseña incorrectos. ¿Primera vez? Activa tu cuenta desde el correo que te enviamos.' }
    case 'CUENTA_DESACTIVADA':
      return { tipo: 'warning', texto: 'Tu cuenta está desactivada. Habla con el Director de tu agencia.' }
    case 'CUENTA_BLOQUEADA': {
      const cuando = problema.bloqueadaHasta ? `a las ${hora.format(new Date(problema.bloqueadaHasta))}` : 'en 15 minutos'
      // La hora ya termina en punto ("3:45 p. m."): se quita para no dejar dos.
      return { tipo: 'error', texto: `Fallaste 5 veces seguidas. Puedes intentarlo de nuevo ${cuando.replace(/\.$/, '')}.` }
    }
    case 'DEMASIADOS_INTENTOS':
      return { tipo: 'error', texto: 'Hay demasiados intentos desde tu red. Espera un minuto e inténtalo de nuevo.' }
    default:
      return { tipo: 'error', texto: estado === 0 ? SIN_CONEXION : 'No pudimos iniciar tu sesión. Inténtalo de nuevo.' }
  }
}

function avisoInicial(sesion: Sesion, exito?: string): Aviso | null {
  if (exito) return { tipo: 'success', texto: exito }
  if (sesion.estado !== 'fuera') return null
  if (sesion.motivo === 'vencida') return { tipo: 'warning', texto: 'Tu sesión venció por inactividad. Entra de nuevo y sigues donde ibas.' }
  return sesion.motivo === 'cerrada' ? { tipo: 'info', texto: 'Cerraste sesión.' } : null
}

export function IniciarSesion() {
  const { sesion, entrar } = useSesion()
  const navegar = useNavigate()
  const { desde, exito } = (useLocation().state ?? {}) as EstadoDeRuta
  const [aviso, setAviso] = useState(() => avisoInicial(sesion, exito))
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar() {
    if (!correo.trim() || !contrasena) {
      setAviso({ tipo: 'error', texto: 'Escribe tu correo y tu contraseña.' })
      return
    }
    setEnviando(true)
    try {
      await entrar(correo.trim(), contrasena)
      await navegar(desde ?? '/panel', { replace: true })
    } catch (error) {
      setAviso(avisoDeError(comoErrorApi(error)))
      setEnviando(false)
    }
  }

  return (
    <Formulario titulo="Inicia sesión" alEnviar={enviar}>
      {aviso && <Alert severity={aviso.tipo}>{aviso.texto}</Alert>}
      <Campo etiqueta="Correo" type="email" autoComplete="username" value={correo} onChange={(e) => setCorreo(e.target.value)} />
      <CampoContrasena etiqueta="Contraseña" autoComplete="current-password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} />
      <Button type="submit" variant="contained" size="large" loading={enviando}>
        Iniciar sesión
      </Button>
      <Link component={RouterLink} to="/recuperar" sx={{ alignSelf: 'flex-start' }}>
        Olvidé mi contraseña
      </Link>
    </Formulario>
  )
}
