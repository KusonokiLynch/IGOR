import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import { api } from '../../api'
import { Campo } from '../../componentes/Campo'
import { Formulario } from '../../componentes/Formulario'
import { SIN_CONEXION } from '../../textos'
import { correoValido } from '../../validacion'

export function RecuperarContrasena() {
  const [correo, setCorreo] = useState('')
  const [error, setError] = useState<string>()
  const [paso, setPaso] = useState<'formulario' | 'enviando' | 'sinConexion' | 'enviado'>('formulario')

  async function enviar() {
    if (!correoValido(correo)) {
      setError('Escribe un correo válido, como ana@empresa.com.')
      return
    }
    setError(undefined)
    setPaso('enviando')
    try {
      await api.pedirRecuperacion(correo.trim())
      setPaso('enviado')
    } catch {
      setPaso('sinConexion')
    }
  }

  if (paso === 'enviado') {
    return (
      <Formulario titulo="Revisa tu correo" ayuda="Si el correo existe, te enviamos un enlace. Vence en 30 minutos.">
        <Button component={RouterLink} to="/iniciar-sesion" variant="outlined" size="large">
          Volver a iniciar sesión
        </Button>
      </Formulario>
    )
  }
  return (
    <Formulario titulo="Recupera tu contraseña" ayuda="Escribe tu correo y te enviamos un enlace para cambiarla." alEnviar={enviar}>
      {paso === 'sinConexion' && <Alert severity="error">{SIN_CONEXION}</Alert>}
      <Campo etiqueta="Correo" type="email" autoComplete="username" value={correo} error={error} onChange={(e) => setCorreo(e.target.value)} />
      <Button type="submit" variant="contained" size="large" loading={paso === 'enviando'}>
        Enviar enlace
      </Button>
      <Link component={RouterLink} to="/iniciar-sesion" sx={{ alignSelf: 'flex-start' }}>
        Volver a iniciar sesión
      </Link>
    </Formulario>
  )
}
