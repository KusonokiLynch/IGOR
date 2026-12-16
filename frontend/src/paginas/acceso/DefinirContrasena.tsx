import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { api, comoErrorApi, type ErrorApi, type TipoEnlace, type Usuario } from '../../api'
import { CampoContrasena } from '../../componentes/CampoContrasena'
import { Formulario } from '../../componentes/Formulario'
import { ROLES, SIN_CONEXION } from '../../textos'
import { errorDeContrasena, MINIMO_CONTRASENA } from '../../validacion'

const TEXTOS = {
  activaciones: {
    titulo: 'Activa tu cuenta',
    boton: 'Activar cuenta',
    exito: 'Tu cuenta está activa. Entra con tu contraseña nueva.',
    vencido: 'Los enlaces de activación duran 72 horas. Podemos enviarte uno nuevo al mismo correo.',
    usado: 'Tu cuenta ya está activa. Inicia sesión con tu contraseña.',
  },
  recuperaciones: {
    titulo: 'Cambia tu contraseña',
    boton: 'Cambiar contraseña',
    exito: 'Cambiaste tu contraseña. Entra con la nueva.',
    vencido: 'Los enlaces para cambiar la contraseña duran 30 minutos.',
    usado: 'Ya cambiaste tu contraseña con él. Si la olvidaste, pide otro enlace.',
  },
}

interface Props {
  tipo: TipoEnlace
}

/** Pantalla a la que llevan los enlaces del correo: activar la cuenta y cambiar la contraseña. */
export function DefinirContrasena({ tipo }: Readonly<Props>) {
  const token = useSearchParams()[0].get('token') ?? ''
  const [usuario, setUsuario] = useState<Usuario>()
  const [error, setError] = useState<ErrorApi>()

  const [intento, setIntento] = useState(0)

  useEffect(() => {
    api.consultarEnlace(tipo, token).then(setUsuario, (fallo: unknown) => setError(comoErrorApi(fallo)))
  }, [tipo, token, intento])

  function reintentar() {
    setError(undefined)
    setIntento(intento + 1)
  }

  if (error) return <EnlaceConError tipo={tipo} token={token} error={error} alReintentar={reintentar} />
  if (usuario) return <FormularioContrasena tipo={tipo} token={token} usuario={usuario} alFallarEnlace={setError} />
  return (
    <Stack spacing={2} sx={{ alignItems: 'center' }}>
      <CircularProgress aria-hidden />
      <Typography role="status">Conectando con el servidor…</Typography>
    </Stack>
  )
}

interface FormularioProps extends Props {
  token: string
  usuario: Usuario
  alFallarEnlace: (error: ErrorApi) => void
}

function FormularioContrasena({ tipo, token, usuario, alFallarEnlace }: Readonly<FormularioProps>) {
  const textos = TEXTOS[tipo]
  const navegar = useNavigate()
  const [contrasena, setContrasena] = useState('')
  const [repetida, setRepetida] = useState('')
  const [errores, setErrores] = useState<{ contrasena?: string; repetida?: string; general?: string }>({})
  const [enviando, setEnviando] = useState(false)

  async function enviar() {
    const revision = {
      contrasena: errorDeContrasena(contrasena),
      repetida: contrasena === repetida ? undefined : 'Las contraseñas no coinciden.',
    }
    setErrores(revision)
    if (revision.contrasena || revision.repetida) return

    setEnviando(true)
    try {
      await api.usarEnlace(tipo, token, contrasena)
      await navegar('/iniciar-sesion', { replace: true, state: { exito: textos.exito } })
    } catch (fallo) {
      const error = comoErrorApi(fallo)
      // El enlace pudo vencer mientras la persona escribía.
      if (error.problema.codigo) return alFallarEnlace(error)
      setErrores({ contrasena: error.problema.errores?.contrasena, general: error.estado === 0 ? SIN_CONEXION : error.message })
      setEnviando(false)
    }
  }

  const ayuda = tipo === 'activaciones' ? `${usuario.nombre} · ${usuario.correo} · ${ROLES[usuario.rol]}` : usuario.correo
  return (
    <Formulario titulo={textos.titulo} ayuda={ayuda} alEnviar={enviar}>
      {errores.general && <Alert severity="error">{errores.general}</Alert>}
      <CampoContrasena
        etiqueta="Contraseña nueva"
        autoComplete="new-password"
        value={contrasena}
        error={errores.contrasena}
        helperText={`Mínimo ${MINIMO_CONTRASENA} caracteres.`}
        onChange={(e) => setContrasena(e.target.value)}
      />
      <CampoContrasena etiqueta="Repite la contraseña" autoComplete="new-password" value={repetida} error={errores.repetida} onChange={(e) => setRepetida(e.target.value)} />
      {tipo === 'recuperaciones' && <Alert severity="info">Al guardarla se cierra tu sesión en los demás dispositivos.</Alert>}
      <Button type="submit" variant="contained" size="large" loading={enviando}>
        {textos.boton}
      </Button>
    </Formulario>
  )
}

interface ErrorProps extends Props {
  token: string
  error: ErrorApi
  alReintentar: () => void
}

function EnlaceConError({ tipo, token, error, alReintentar }: Readonly<ErrorProps>) {
  const textos = TEXTOS[tipo]
  const { codigo } = error.problema

  if (codigo === 'ENLACE_VENCIDO') {
    return (
      <Formulario titulo="Este enlace venció" ayuda={textos.vencido}>
        {tipo === 'activaciones' ? <ReenviarActivacion token={token} /> : <BotonPedirOtro />}
      </Formulario>
    )
  }
  if (codigo === 'ENLACE_USADO') {
    return (
      <Formulario titulo="Este enlace ya se usó" ayuda={textos.usado}>
        <Button component={Link} to="/iniciar-sesion" variant="contained" size="large">
          Iniciar sesión
        </Button>
        {tipo === 'recuperaciones' && <BotonPedirOtro />}
      </Formulario>
    )
  }
  if (error.estado === 0 || error.estado >= 500) {
    return (
      <Formulario titulo="No pudimos conectar con el servidor" ayuda="Revisa tu conexión e inténtalo de nuevo.">
        <Button variant="contained" size="large" onClick={alReintentar}>
          Reintentar
        </Button>
      </Formulario>
    )
  }
  return (
    <Formulario titulo="Este enlace no es válido" ayuda="Ábrelo otra vez desde el correo, sin cortar la dirección.">
      <Button component={Link} to="/iniciar-sesion" variant="outlined" size="large">
        Ir a iniciar sesión
      </Button>
    </Formulario>
  )
}

function BotonPedirOtro() {
  return (
    <Button component={Link} to="/recuperar" variant="outlined" size="large">
      Pedir un enlace nuevo
    </Button>
  )
}

function ReenviarActivacion({ token }: Readonly<{ token: string }>) {
  const [paso, setPaso] = useState<'inicio' | 'enviando' | 'error' | 'enviado'>('inicio')

  async function reenviar() {
    setPaso('enviando')
    try {
      await api.reenviarActivacion(token)
      setPaso('enviado')
    } catch {
      setPaso('error')
    }
  }

  if (paso === 'enviado') return <Alert severity="success">Revisa tu correo: te enviamos un enlace nuevo. Vence en 72 horas.</Alert>
  return (
    <>
      {paso === 'error' && <Alert severity="error">{SIN_CONEXION}</Alert>}
      <Button variant="contained" size="large" loading={paso === 'enviando'} onClick={reenviar}>
        Enviar un enlace nuevo
      </Button>
    </>
  )
}
