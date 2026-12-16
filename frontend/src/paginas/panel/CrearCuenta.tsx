import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link } from 'react-router'
import { api, comoErrorApi, type Cuenta, type RolInterno, type TipoDocumento } from '../../api'
import { Campo } from '../../componentes/Campo'
import { Formulario } from '../../componentes/Formulario'
import { useSesion } from '../../sesion/contexto'
import { DOCUMENTOS, ESTADOS, ROLES, SIN_CONEXION } from '../../textos'
import { correoValido } from '../../validacion'

const VACIO = { nombre: '', correo: '', tipoDocumento: 'CC', numeroDocumento: '', rol: '' }
type Datos = typeof VACIO
type Errores = Partial<Record<keyof Datos, string>>

// El <select> del navegador: en el celular abre la lista nativa y funciona con teclado.
const LISTA = { select: { native: true } }

function revisar(datos: Datos): Errores {
  const errores: Errores = {}
  if (!datos.nombre.trim()) errores.nombre = 'Escribe el nombre completo.'
  if (!correoValido(datos.correo)) errores.correo = 'Escribe un correo válido, como ana@empresa.com.'
  if (!datos.numeroDocumento.trim()) errores.numeroDocumento = 'Escribe el número de documento.'
  if (!datos.rol) errores.rol = 'Elige un rol.'
  return errores
}

const { CLIENTE: _cliente, ...ROLES_INTERNOS } = ROLES

const resumen = (cuenta: Cuenta) => `${cuenta.nombre} · ${ROLES[cuenta.rol]} · ${ESTADOS[cuenta.estado]}`

const opciones = (textos: Record<string, string>) =>
  Object.entries(textos).map(([valor, texto]) => (
    <option key={valor} value={valor}>
      {texto}
    </option>
  ))

export function CrearCuenta() {
  const { vencer } = useSesion()
  const [datos, setDatos] = useState(VACIO)
  const [errores, setErrores] = useState<Errores>({})
  const [errorGeneral, setErrorGeneral] = useState<string>()
  const [existente, setExistente] = useState<Cuenta>()
  const [creada, setCreada] = useState<Cuenta>()
  const [enviando, setEnviando] = useState(false)

  const campo = (nombre: keyof Datos) => ({
    name: nombre,
    value: datos[nombre],
    error: errores[nombre],
    onChange: (e: { target: { value: string } }) => setDatos({ ...datos, [nombre]: e.target.value }),
  })

  async function enviar() {
    const revision = revisar(datos)
    setErrores(revision)
    setErrorGeneral(undefined)
    setExistente(undefined)
    if (Object.keys(revision).length > 0) return

    setEnviando(true)
    try {
      setCreada(
        await api.crearCuenta({
          nombre: datos.nombre.trim(),
          correo: datos.correo.trim(),
          tipoDocumento: datos.tipoDocumento as TipoDocumento,
          numeroDocumento: datos.numeroDocumento.trim(),
          rol: datos.rol as RolInterno,
        }),
      )
    } catch (fallo) {
      const { estado, problema, message } = comoErrorApi(fallo)
      if (estado === 401) return vencer()
      setErrores(problema.errores ?? {})
      if (problema.cuenta) setExistente(problema.cuenta)
      else setErrorGeneral(estado === 0 ? SIN_CONEXION : message)
    } finally {
      setEnviando(false)
    }
  }

  if (creada) {
    return (
      <Formulario titulo="Cuenta creada">
        <Alert severity="success">
          Enviamos el enlace de activación a <strong>{creada.correo}</strong>. Vence en 72 horas.
        </Alert>
        <Typography>{resumen(creada)}</Typography>
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="contained"
            onClick={() => {
              setDatos(VACIO)
              setCreada(undefined)
            }}
          >
            Crear otra cuenta
          </Button>
          <Button component={Link} to="/panel" variant="outlined">
            Ir al inicio
          </Button>
        </Stack>
      </Formulario>
    )
  }
  return (
    <Formulario titulo="Crear cuenta" ayuda="La persona recibe un correo para activarla y definir su contraseña." alEnviar={enviar}>
      {existente && (
        <Alert severity="warning">
          <AlertTitle>Ya existe una cuenta con ese correo</AlertTitle>
          {resumen(existente)}
        </Alert>
      )}
      {errorGeneral && <Alert severity="error">{errorGeneral}</Alert>}
      <Campo etiqueta="Nombre completo" autoComplete="off" {...campo('nombre')} />
      <Campo etiqueta="Correo" type="email" autoComplete="off" {...campo('correo')} />
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { sm: '1fr 1fr' } }}>
        <Campo etiqueta="Tipo de documento" select slotProps={LISTA} {...campo('tipoDocumento')}>
          {opciones(DOCUMENTOS)}
        </Campo>
        <Campo etiqueta="Número de documento" autoComplete="off" {...campo('numeroDocumento')} />
      </Box>
      <Campo etiqueta="Rol" select slotProps={LISTA} {...campo('rol')}>
        <option value="">Elige un rol</option>
        {opciones(ROLES_INTERNOS)}
      </Campo>
      <Button type="submit" variant="contained" size="large" loading={enviando}>
        Crear cuenta
      </Button>
    </Formulario>
  )
}
